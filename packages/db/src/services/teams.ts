import type { Locale } from '@one/core';
import type { Db } from '../client';
import type { OrgRole } from '../generated/prisma/client';

/** Lista las organizaciones a las que pertenece un usuario (para el portal de equipos `/equipos`). */
export async function listUserOrganizations(db: Db, userId: string) {
  const memberships = await db.organizationMember.findMany({
    where: { userId },
    orderBy: { joinedAt: 'asc' },
    include: {
      organization: {
        include: {
          _count: { select: { members: true, assignments: true } },
          subscriptions: {
            where: { status: { in: ['ACTIVE', 'TRIALING'] } },
            orderBy: { updatedAt: 'desc' },
            take: 1,
          },
        },
      },
    },
  });

  return memberships.map((m) => ({
    role: m.role,
    joinedAt: m.joinedAt,
    id: m.organization.id,
    name: m.organization.name,
    slug: m.organization.slug,
    memberCount: m.organization._count.members,
    assignmentCount: m.organization._count.assignments,
    tier: m.organization.subscriptions[0]?.tier ?? 'FREE',
    seats: m.organization.subscriptions[0]?.seats ?? 1,
  }));
}

/** Comprueba la membresía y rol de un usuario dentro de una organización. */
export async function getOrganizationMembership(db: Db, organizationId: string, userId: string) {
  return db.organizationMember.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
    select: { organizationId: true, userId: true, role: true },
  });
}

/**
 * Panel completo de equipo para una organización:
 * - Rutas asignadas con total de conceptos.
 * - Miembros con progreso real por ruta asignada, certificados obtenidos y días ONE.
 */
export async function getOrganizationTeamDashboard(db: Db, organizationId: string, locale: Locale) {
  const org = await db.organization.findUnique({
    where: { id: organizationId },
    include: {
      members: {
        orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              _count: { select: { activity: true, certificates: { where: { revokedAt: null } } } },
            },
          },
        },
      },
      assignments: {
        orderBy: { createdAt: 'desc' },
        include: {
          path: {
            include: {
              translations: true,
              courses: {
                orderBy: { order: 'asc' },
                include: { course: { select: { id: true, concepts: { select: { id: true } } } } },
              },
            },
          },
        },
      },
      subscriptions: {
        where: { status: { in: ['ACTIVE', 'TRIALING', 'PAST_DUE'] } },
        orderBy: { updatedAt: 'desc' },
        take: 1,
      },
    },
  });

  if (!org) return null;

  const memberIds = org.members.map((m) => m.userId);
  const pathConceptIds = new Map<string, string[]>();
  const allConceptIds = new Set<string>();

  for (const a of org.assignments) {
    const ids = a.path.courses.flatMap((pc) => pc.course.concepts.map((c) => c.id));
    pathConceptIds.set(a.pathId, ids);
    for (const id of ids) allConceptIds.add(id);
  }

  const [passedProgress, pathCerts] = await Promise.all([
    memberIds.length && allConceptIds.size
      ? db.conceptProgress.findMany({
          where: { userId: { in: memberIds }, conceptId: { in: [...allConceptIds] }, status: 'PASSED' },
          select: { userId: true, conceptId: true },
        })
      : Promise.resolve([]),
    memberIds.length && org.assignments.length
      ? db.certificate.findMany({
          where: {
            userId: { in: memberIds },
            kind: 'PATH',
            revokedAt: null,
            pathId: { in: org.assignments.map((a) => a.pathId) },
          },
          select: { userId: true, pathId: true, code: true },
        })
      : Promise.resolve([]),
  ]);

  const passedByUser = new Map<string, Set<string>>();
  for (const p of passedProgress) {
    let set = passedByUser.get(p.userId);
    if (!set) {
      set = new Set();
      passedByUser.set(p.userId, set);
    }
    set.add(p.conceptId);
  }
  const certSet = new Set(pathCerts.map((c) => `${c.userId}:${c.pathId}`));

  const assignments = org.assignments.map((a) => {
    const tr = a.path.translations.find((t) => t.locale === locale) ?? a.path.translations[0];
    const conceptIds = pathConceptIds.get(a.pathId) ?? [];
    return {
      id: a.id,
      pathId: a.pathId,
      pathKey: a.path.key,
      title: tr?.title ?? a.path.key,
      slug: tr?.slug ?? a.path.key,
      dueDate: a.dueDate,
      note: a.note,
      totalConcepts: conceptIds.length,
    };
  });

  const members = org.members.map((m) => {
    const passed = passedByUser.get(m.userId) ?? new Set<string>();
    const pathProgress = assignments.map((a) => {
      const ids = pathConceptIds.get(a.pathId) ?? [];
      const done = ids.filter((id) => passed.has(id)).length;
      return {
        pathId: a.pathId,
        passed: done,
        total: ids.length,
        percent: ids.length ? Math.round((done / ids.length) * 100) : 0,
        certified: certSet.has(`${m.userId}:${a.pathId}`),
      };
    });
    return {
      userId: m.userId,
      name: m.user.name || m.user.email,
      email: m.user.email,
      role: m.role,
      joinedAt: m.joinedAt,
      oneDays: m.user._count.activity,
      certificatesCount: m.user._count.certificates,
      pathProgress,
    };
  });

  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    domains: org.domains,
    subscription: org.subscriptions[0] ?? null,
    assignments,
    members,
  };
}

/** Añade un usuario existente (por correo) como miembro de una organización. */
export async function addOrganizationMemberByEmail(
  db: Db,
  params: { organizationId: string; email: string; role: OrgRole },
): Promise<{ ok: true; userId: string } | { ok: false; error: 'user-not-found' }> {
  const email = params.email.trim().toLowerCase();
  const user = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) return { ok: false, error: 'user-not-found' };

  await db.organizationMember.upsert({
    where: { organizationId_userId: { organizationId: params.organizationId, userId: user.id } },
    create: { organizationId: params.organizationId, userId: user.id, role: params.role },
    update: { role: params.role },
  });
  return { ok: true, userId: user.id };
}

export async function removeOrganizationMember(db: Db, organizationId: string, userId: string) {
  await db.organizationMember.delete({
    where: { organizationId_userId: { organizationId, userId } },
  });
}

export async function assignPathToOrganization(
  db: Db,
  params: { organizationId: string; pathId: string; assignedById: string; dueDate?: Date | null; note?: string | null },
) {
  return db.organizationPathAssignment.upsert({
    where: { organizationId_pathId: { organizationId: params.organizationId, pathId: params.pathId } },
    create: {
      organizationId: params.organizationId,
      pathId: params.pathId,
      assignedById: params.assignedById,
      dueDate: params.dueDate ?? null,
      note: params.note?.trim() || null,
    },
    update: {
      dueDate: params.dueDate ?? null,
      note: params.note?.trim() || null,
      assignedById: params.assignedById,
    },
    select: { id: true, pathId: true },
  });
}

export async function unassignPathFromOrganization(db: Db, organizationId: string, pathId: string) {
  await db.organizationPathAssignment.delete({
    where: { organizationId_pathId: { organizationId, pathId } },
  });
}
