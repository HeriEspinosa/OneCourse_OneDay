import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import {
  deleteUserAccount,
  ensureSuperAdmin,
  exportUserData,
  isSuperAdminEmail,
  SUPER_ADMIN_EMAIL,
} from './account';
import { runMaintenance } from './maintenance';

/** Derechos sobre los datos y limpieza periódica, contra la base local. */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const users: string[] = [];

async function userWithActivity() {
  const id = randomUUID();
  users.push(id);
  const practice = await db.practice.findFirstOrThrow({ select: { id: true, conceptId: true } });
  const hourAgo = new Date(Date.now() - 4 * 3_600_000);
  await db.user.create({
    data: {
      id,
      name: 'Datos',
      email: `${id}@onecourse.test`,
      sessions: {
        create: [
          {
            id: randomUUID(),
            token: `secreto-${id}`,
            expiresAt: new Date(Date.now() + 86_400_000),
            ipAddress: '1.2.3.4',
          },
          { id: randomUUID(), token: `caducado-${id}`, expiresAt: new Date(Date.now() - 1000) },
        ],
      },
      attempts: {
        create: {
          practiceId: practice.id,
          conceptId: practice.conceptId,
          locale: 'es',
          seed: 'semilla-secreta',
          variant: { respuesta: 'secreta' },
          startedAt: hourAgo,
        },
      },
    },
  });
  return id;
}

describe('super administrador', () => {
  it('reconoce el correo canónico sin distinguir mayúsculas ni espacios', () => {
    expect(SUPER_ADMIN_EMAIL).toBe('ing.espinosareyes@gmail.com');
    expect(isSuperAdminEmail('ing.espinosareyes@gmail.com')).toBe(true);
    expect(isSuperAdminEmail('  ING.ESPINOSAREYES@GMAIL.COM  ')).toBe(true);
    expect(isSuperAdminEmail('otro@gmail.com')).toBe(false);
    expect(isSuperAdminEmail(null)).toBe(false);
    expect(isSuperAdminEmail(undefined)).toBe(false);
  });
});

describe.skipIf(!hasDb)('datos personales y mantenimiento (integración)', () => {
  afterAll(async () => {
    await db.user.deleteMany({ where: { id: { in: users } } });
  });

  it('ensureSuperAdmin siembra y mantiene al super administrador como ADMIN de forma idempotente', async () => {
    const first = await ensureSuperAdmin(db);
    expect(first.email).toBe(SUPER_ADMIN_EMAIL);
    expect(first.role).toBe('ADMIN');
    expect(first.emailVerified).toBe(true);

    await db.user.update({
      where: { id: first.id },
      data: { role: 'LEARNER', emailVerified: false },
    });
    const restored = await ensureSuperAdmin(db);
    expect(restored.id).toBe(first.id);
    expect(restored.role).toBe('ADMIN');
    expect(restored.emailVerified).toBe(true);
  });

  it('la exportación incluye lo personal pero ningún secreto', async () => {
    const id = await userWithActivity();
    const data = await exportUserData(db, id);
    expect(data.user.email).toBe(`${id}@onecourse.test`);
    expect(data.sessions).toHaveLength(2);
    expect(data.attempts).toHaveLength(1);
    const json = JSON.stringify(data);
    // Ni tokens de sesión ni semilla/variante del intento (revelarían respuestas).
    expect(json).not.toMatch(/secreto-|caducado-|semilla-secreta|respuesta/);
  });

  it('la limpieza borra sesiones caducadas y cierra intentos abandonados', async () => {
    const id = await userWithActivity();
    const result = await runMaintenance(db);
    expect(result.expiredSessions).toBeGreaterThanOrEqual(1);
    expect(await db.session.count({ where: { userId: id } })).toBe(1);
    expect(await db.attempt.findFirstOrThrow({ where: { userId: id } })).toMatchObject({
      status: 'EXPIRED',
    });
  });

  it('borrar la cuenta elimina en cascada sesiones e intentos', async () => {
    const id = await userWithActivity();
    await deleteUserAccount(db, id);
    expect(await db.user.count({ where: { id } })).toBe(0);
    expect(await db.session.count({ where: { userId: id } })).toBe(0);
    expect(await db.attempt.count({ where: { userId: id } })).toBe(0);
  });
});
