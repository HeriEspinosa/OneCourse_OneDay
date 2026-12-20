'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { slugify } from '@one/core';
import {
  addOrganizationMemberByEmail,
  assignPathToOrganization,
  getDb,
  getOrganizationMembership,
  recordAudit,
  removeOrganizationMember,
  unassignPathFromOrganization,
} from '@one/db';
import { getSessionUser } from '@/lib/session';

async function requireOrgManager(organizationId: string) {
  const user = await getSessionUser({ fresh: true });
  if (!user) return null;
  if (user.role === 'ADMIN') return { user, role: 'OWNER' as const };
  const membership = await getOrganizationMembership(getDb(), organizationId, user.id);
  if (!membership || (membership.role !== 'OWNER' && membership.role !== 'MANAGER')) return null;
  return { user, role: membership.role };
}

const createTeamSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(60).optional(),
});

/** Crea una nueva organización B2B y asigna al creador como OWNER. */
export async function createTeamAction(
  input: z.infer<typeof createTeamSchema>,
): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };

  const parsed = createTeamSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug || slug.length < 2) return { ok: false, error: 'invalid-slug' };

  const db = getDb();
  const exists = await db.organization.findUnique({ where: { slug }, select: { id: true } });
  if (exists) return { ok: false, error: 'slug-taken' };

  const org = await db.organization.create({
    data: {
      name: parsed.data.name,
      slug,
      domains: [],
      members: { create: { userId: user.id, role: 'OWNER' } },
    },
    select: { id: true, slug: true },
  });

  await recordAudit(db, {
    actorId: user.id,
    action: 'team.create',
    targetType: 'Organization',
    targetId: org.id,
    summary: `Equipo B2B creado: ${parsed.data.name} (${org.slug})`,
  });

  revalidatePath('/es/equipos');
  revalidatePath('/en/teams');
  return { ok: true, slug: org.slug };
}

const addMemberSchema = z.object({
  organizationId: z.string().min(1).max(128),
  email: z.string().trim().email().max(254),
  role: z.enum(['OWNER', 'MANAGER', 'MEMBER']).default('MEMBER'),
});

/** Añade un miembro existente por correo electrónico a una organización. */
export async function addTeamMemberAction(
  input: z.infer<typeof addMemberSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = addMemberSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const auth = await requireOrgManager(parsed.data.organizationId);
  if (!auth) return { ok: false, error: 'forbidden' };
  if (parsed.data.role === 'OWNER' && auth.role !== 'OWNER')
    return { ok: false, error: 'forbidden' };

  const db = getDb();
  const res = await addOrganizationMemberByEmail(db, {
    organizationId: parsed.data.organizationId,
    email: parsed.data.email,
    role: parsed.data.role,
  });
  if (!res.ok) return res;

  await recordAudit(db, {
    actorId: auth.user.id,
    action: 'team.member.add',
    targetType: 'Organization',
    targetId: parsed.data.organizationId,
    summary: `Miembro añadido (${parsed.data.role}): ${parsed.data.email}`,
  });

  revalidatePath('/es/equipos', 'layout');
  revalidatePath('/en/teams', 'layout');
  return { ok: true };
}

const removeMemberSchema = z.object({
  organizationId: z.string().min(1).max(128),
  userId: z.string().min(1).max(128),
});

/** Elimina a un miembro del equipo (impide dejar la organización sin OWNER). */
export async function removeTeamMemberAction(
  input: z.infer<typeof removeMemberSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = removeMemberSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const auth = await requireOrgManager(parsed.data.organizationId);
  if (!auth) return { ok: false, error: 'forbidden' };

  const db = getDb();
  const target = await getOrganizationMembership(
    db,
    parsed.data.organizationId,
    parsed.data.userId,
  );
  if (!target) return { ok: false, error: 'not-found' };
  if (target.role === 'OWNER') {
    const owners = await db.organizationMember.count({
      where: { organizationId: parsed.data.organizationId, role: 'OWNER' },
    });
    if (owners <= 1) return { ok: false, error: 'last-owner' };
  }

  await removeOrganizationMember(db, parsed.data.organizationId, parsed.data.userId);
  revalidatePath('/es/equipos', 'layout');
  revalidatePath('/en/teams', 'layout');
  return { ok: true };
}

const assignPathSchema = z.object({
  organizationId: z.string().min(1).max(128),
  pathId: z.string().min(1).max(128),
  dueDate: z.string().trim().optional(),
  note: z.string().trim().max(300).optional(),
});

/** Asigna una ruta ONE al equipo con fecha objetivo opcional. */
export async function assignTeamPathAction(
  input: z.infer<typeof assignPathSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = assignPathSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const auth = await requireOrgManager(parsed.data.organizationId);
  if (!auth) return { ok: false, error: 'forbidden' };

  let dueDate: Date | null = null;
  if (parsed.data.dueDate) {
    const d = new Date(parsed.data.dueDate);
    if (!Number.isNaN(d.getTime())) dueDate = d;
  }

  await assignPathToOrganization(getDb(), {
    organizationId: parsed.data.organizationId,
    pathId: parsed.data.pathId,
    assignedById: auth.user.id,
    dueDate,
    note: parsed.data.note,
  });

  revalidatePath('/es/equipos', 'layout');
  revalidatePath('/en/teams', 'layout');
  return { ok: true };
}

const unassignPathSchema = z.object({
  organizationId: z.string().min(1).max(128),
  pathId: z.string().min(1).max(128),
});

/** Quita una ruta asignada del panel del equipo. */
export async function unassignTeamPathAction(
  input: z.infer<typeof unassignPathSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = unassignPathSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const auth = await requireOrgManager(parsed.data.organizationId);
  if (!auth) return { ok: false, error: 'forbidden' };

  await unassignPathFromOrganization(getDb(), parsed.data.organizationId, parsed.data.pathId);
  revalidatePath('/es/equipos', 'layout');
  revalidatePath('/en/teams', 'layout');
  return { ok: true };
}
