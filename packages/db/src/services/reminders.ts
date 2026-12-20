import { CERTIFICATION_RULES, type Locale } from '@one/core';
import type { Db } from '../client';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface DueConsolidationReminder {
  userId: string;
  email: string;
  name: string;
  locale: Locale;
  refKey: string;
  specializationKey: string;
  specializationTitle: string;
  specializationSlug: string;
  pathKey: string;
  pathTitle: string;
  pathSlug: string;
  certifiedAt: Date;
}

/**
 * Detecta estudiantes elegibles para recibir el recordatorio de repaso espaciado (7 días)
 * necesario para obtener un Certificado de Especialización (`ONE-E-…`).
 * Idempotente: omite cualquier combinación ya registrada en `ReminderLog`.
 */
export async function findDueConsolidationReminders(
  db: Db,
  now = new Date(),
): Promise<DueConsolidationReminder[]> {
  const cutoff = new Date(
    now.getTime() - CERTIFICATION_RULES.specialization.consolidationDelayDays * DAY_MS,
  );

  // Certificados de ruta vigentes emitidos hace al menos 7 días, de usuarios que aceptan recordatorios.
  const certs = await db.certificate.findMany({
    where: {
      kind: 'PATH',
      revokedAt: null,
      issuedAt: { lte: cutoff },
      pathId: { not: null },
      user: { emailReminders: true },
    },
    include: {
      user: { select: { id: true, email: true, name: true, locale: true } },
      path: {
        include: {
          translations: true,
          courses: { select: { courseId: true } },
          specializations: {
            include: {
              specialization: {
                include: { translations: true },
              },
            },
          },
        },
      },
    },
    take: 200,
  });

  if (!certs.length) return [];

  const userIds = [...new Set(certs.map((c) => c.userId))];
  const [sentLogs, existingSpecCerts] = await Promise.all([
    db.reminderLog.findMany({
      where: { userId: { in: userIds }, kind: 'CONSOLIDATION_7D' },
      select: { userId: true, refKey: true },
    }),
    db.certificate.findMany({
      where: { userId: { in: userIds }, kind: 'SPECIALIZATION', revokedAt: null },
      select: { userId: true, refKey: true },
    }),
  ]);

  const sentSet = new Set(sentLogs.map((l) => `${l.userId}:${l.refKey}`));
  const specDoneSet = new Set(existingSpecCerts.map((c) => `${c.userId}:${c.refKey}`));

  const due: DueConsolidationReminder[] = [];

  for (const cert of certs) {
    const path = cert.path;
    if (!path || !path.specializations.length) continue;

    const courseIds = path.courses.map((pc) => pc.courseId);
    const consolidationAfter = new Date(
      cert.issuedAt.getTime() + CERTIFICATION_RULES.specialization.consolidationDelayDays * DAY_MS,
    );

    // Si ya aprobó una práctica de esta ruta tras los 7 días, ya consolidó esta ruta.
    const alreadyConsolidated = await db.attempt.findFirst({
      where: {
        userId: cert.userId,
        passed: true,
        submittedAt: { gte: consolidationAfter },
        practice: { concept: { courseId: { in: courseIds } } },
      },
      select: { id: true },
    });
    if (alreadyConsolidated) continue;

    const locale = (cert.user.locale === 'en' ? 'en' : 'es') as Locale;
    const pathTr = path.translations.find((t) => t.locale === locale) ?? path.translations[0];
    if (!pathTr) continue;

    for (const sp of path.specializations) {
      const spec = sp.specialization;
      if (specDoneSet.has(`${cert.userId}:${spec.key}`)) continue;
      const refKey = `spec:${spec.key}:path:${path.key}`;
      if (sentSet.has(`${cert.userId}:${refKey}`)) continue;

      const specTr = spec.translations.find((t) => t.locale === locale) ?? spec.translations[0];
      if (!specTr) continue;

      sentSet.add(`${cert.userId}:${refKey}`);
      due.push({
        userId: cert.userId,
        email: cert.user.email,
        name: cert.user.name,
        locale,
        refKey,
        specializationKey: spec.key,
        specializationTitle: specTr.title,
        specializationSlug: specTr.slug,
        pathKey: path.key,
        pathTitle: pathTr.title,
        pathSlug: pathTr.slug,
        certifiedAt: cert.issuedAt,
      });
    }
  }

  return due;
}

/** Registra un recordatorio enviado de forma idempotente. */
export async function recordReminderSent(
  db: Db,
  params: { userId: string; kind: 'CONSOLIDATION_7D' | 'STREAK_NUDGE'; refKey: string },
) {
  await db.reminderLog.upsert({
    where: {
      userId_kind_refKey: { userId: params.userId, kind: params.kind, refKey: params.refKey },
    },
    create: { userId: params.userId, kind: params.kind, refKey: params.refKey },
    update: {},
  });
}

const HANDLE_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/;

export async function updateLearnerPreferences(
  db: Db,
  userId: string,
  prefs: { emailReminders?: boolean; publicProfile?: boolean; handle?: string | null },
): Promise<
  { ok: true; handle: string | null } | { ok: false; error: 'invalid-handle' | 'handle-taken' }
> {
  let cleanHandle: string | null | undefined = prefs.handle;
  if (typeof prefs.handle === 'string') {
    const trimmed = prefs.handle.trim().toLowerCase();
    if (!trimmed) {
      cleanHandle = null;
    } else {
      if (!HANDLE_REGEX.test(trimmed)) return { ok: false, error: 'invalid-handle' };
      const existing = await db.user.findUnique({
        where: { handle: trimmed },
        select: { id: true },
      });
      if (existing && existing.id !== userId) return { ok: false, error: 'handle-taken' };
      cleanHandle = trimmed;
    }
  }

  const updated = await db.user.update({
    where: { id: userId },
    data: {
      ...(typeof prefs.emailReminders === 'boolean'
        ? { emailReminders: prefs.emailReminders }
        : {}),
      ...(typeof prefs.publicProfile === 'boolean' ? { publicProfile: prefs.publicProfile } : {}),
      ...(cleanHandle !== undefined ? { handle: cleanHandle } : {}),
    },
    select: { handle: true },
  });
  return { ok: true, handle: updated.handle };
}

export async function getLearnerPreferences(db: Db, userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: { emailReminders: true, publicProfile: true, handle: true, name: true },
  });
}

/**
 * Portafolio público de un estudiante (solo si activó `publicProfile` y tiene `handle`).
 * Nunca expone correo electrónico, intentos ni señales de integridad.
 */
export async function getPublicPortfolio(db: Db, rawHandle: string) {
  const handle = rawHandle.trim().toLowerCase();
  if (!HANDLE_REGEX.test(handle)) return null;

  const user = await db.user.findFirst({
    where: { handle, publicProfile: true },
    select: {
      id: true,
      name: true,
      handle: true,
      createdAt: true,
      certificates: {
        where: { revokedAt: null },
        orderBy: { issuedAt: 'desc' },
        select: {
          code: true,
          kind: true,
          refKey: true,
          recipientName: true,
          score: true,
          minutes: true,
          issuedAt: true,
          snapshot: true,
        },
      },
      _count: {
        select: {
          activity: true,
          enrollments: { where: { completedAt: { not: null } } },
        },
      },
    },
  });

  if (!user) return null;
  return {
    name: user.name || user.handle!,
    handle: user.handle!,
    memberSince: user.createdAt,
    oneDays: user._count.activity,
    completedCourses: user._count.enrollments,
    certificates: user.certificates,
  };
}
