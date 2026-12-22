import { randomUUID } from 'node:crypto';
import { BRAND } from '@one/core';
import type { Db } from '../client';

/** Correo del super administrador de la plataforma (siempre mantiene el rol ADMIN). */
export const SUPER_ADMIN_EMAIL = 'ing.espinosareyes@gmail.com';

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  return Boolean(email && email.trim().toLowerCase() === SUPER_ADMIN_EMAIL);
}

/**
 * Garantiza que el super administrador exista con rol ADMIN y correo verificado.
 * `emailVerified: true` permite que Better Auth enlace Google OAuth y magic links al primer acceso.
 */
export async function ensureSuperAdmin(db: Db) {
  return db.user.upsert({
    where: { email: SUPER_ADMIN_EMAIL },
    create: {
      id: randomUUID(),
      email: SUPER_ADMIN_EMAIL,
      name: BRAND.founder,
      emailVerified: true,
      role: 'ADMIN',
      locale: 'es',
    },
    update: {
      role: 'ADMIN',
      emailVerified: true,
    },
  });
}

/**
 * Derechos sobre los datos personales (RGPD art. 15, 17 y 20; LFPDPPP derechos ARCO):
 * descargar todo lo que guardamos de una persona y borrar su cuenta.
 */

/** Todo lo personal, en un formato legible y portable. Nunca incluye secretos ni datos anti-trampa. */
export async function exportUserData(db: Db, userId: string) {
  const [
    user,
    sessions,
    accounts,
    enrollments,
    progress,
    attempts,
    activity,
    certificates,
    notes,
    memberships,
    donations,
    platformRating,
  ] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        role: true,
        locale: true,
        emailReminders: true,
        publicProfile: true,
        handle: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    // Sin el token de sesión: es una credencial.
    db.session.findMany({
      where: { userId },
      select: { createdAt: true, expiresAt: true, ipAddress: true, userAgent: true },
    }),
    // Sin tokens de OAuth ni contraseña.
    db.account.findMany({ where: { userId }, select: { providerId: true, createdAt: true } }),
    db.enrollment.findMany({
      where: { userId },
      select: { courseId: true, startedAt: true, completedAt: true },
    }),
    db.conceptProgress.findMany({
      where: { userId },
      select: {
        courseId: true,
        conceptId: true,
        status: true,
        bestScore: true,
        attempts: true,
        passedAt: true,
      },
    }),
    // Sin semilla ni variante: revelarían las respuestas de prácticas aún abiertas.
    db.attempt.findMany({
      where: { userId },
      orderBy: { startedAt: 'asc' },
      select: {
        id: true,
        conceptId: true,
        locale: true,
        status: true,
        startedAt: true,
        submittedAt: true,
        score: true,
        passed: true,
        integrity: true,
      },
    }),
    db.activityDay.findMany({
      where: { userId },
      orderBy: { day: 'asc' },
      select: { day: true, practicesPassed: true },
    }),
    db.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'asc' },
      select: {
        code: true,
        kind: true,
        refKey: true,
        recipientName: true,
        score: true,
        minutes: true,
        rulesVersion: true,
        snapshot: true,
        issuedAt: true,
        revokedAt: true,
        revokedReason: true,
      },
    }),
    db.conceptNote.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { courseId: true, conceptId: true, bookmarked: true, content: true, updatedAt: true },
    }),
    db.organizationMember.findMany({
      where: { userId },
      select: { role: true, joinedAt: true, organization: { select: { name: true, slug: true } } },
    }),
    db.donation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        amountCents: true,
        currency: true,
        frequency: true,
        status: true,
        message: true,
        createdAt: true,
      },
    }),
    db.platformRating.findUnique({
      where: { userId },
      select: {
        stars: true,
        comment: true,
        locale: true,
        source: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    user,
    sessions,
    accounts,
    enrollments,
    progress,
    attempts,
    activity,
    certificates,
    notes,
    memberships,
    donations,
    platformRating,
  };
}

/** Borra la cuenta y, en cascada, sesiones, progreso, intentos, actividad y certificados (dejan de verificarse). Lo publicado en Studio se conserva sin autor. */
export async function deleteUserAccount(db: Db, userId: string) {
  await db.user.delete({ where: { id: userId } });
}
