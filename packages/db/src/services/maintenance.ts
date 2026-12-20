import { ATTEMPT_TTL_MS } from '@one/practice';
import type { Db } from '../client';

/**
 * Limpieza periódica (cron diario). Sin ella, sesiones caducadas, tokens de verificación
 * e intentos abandonados se acumulan para siempre.
 */
export async function runMaintenance(db: Db, now = new Date()) {
  const [sessions, verifications, attempts] = await Promise.all([
    db.session.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.verification.deleteMany({ where: { expiresAt: { lt: now } } }),
    // Intentos abiertos y caducados: se cierran (no se borran; cuentan para el historial del estudiante).
    db.attempt.updateMany({
      where: { status: 'OPEN', startedAt: { lt: new Date(now.getTime() - ATTEMPT_TTL_MS) } },
      data: { status: 'EXPIRED' },
    }),
  ]);
  return {
    expiredSessions: sessions.count,
    expiredVerifications: verifications.count,
    expiredAttempts: attempts.count,
  };
}
