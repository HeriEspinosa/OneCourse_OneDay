import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import { createCertificates } from './certificates';

/** Prueba de integración para la restauración de un certificado revocado por error. */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const userId = randomUUID();
const code = `ONE-R-${randomUUID().slice(0, 4).toUpperCase()}-TEST-REST`;

describe.skipIf(!hasDb)('certificados: restaurar tras revocación (integración)', () => {
  afterAll(async () => {
    await db.certificate.deleteMany({ where: { code } }).catch(() => undefined);
    await db.user.deleteMany({ where: { id: userId } }).catch(() => undefined);
  });

  it('revoke marca revokedAt y restore devuelve el certificado a vigente', async () => {
    await db.user.create({
      data: {
        id: userId,
        name: 'Test Restore',
        email: `${userId}@onecourse.test`,
        role: 'LEARNER',
      },
    });
    await db.certificate.create({
      data: {
        code,
        userId,
        kind: 'PATH',
        refKey: 'ruta-prueba',
        recipientName: 'Test Restore',
        score: 0.92,
        minutes: 120,
        rulesVersion: 1,
        snapshot: {
          rulesVersion: 1,
          titles: { es: 'Ruta prueba', en: 'Test path' },
          summaries: { es: '', en: '' },
          courses: [],
          evidence: {
            concepts: 3,
            averageScore: 0.92,
            activeDays: 1,
            firstPassAt: null,
            lastPassAt: null,
          },
        },
      },
    });

    const certs = createCertificates(db);
    const revoked = await certs.revoke(code, 'Error administrativo');
    expect(revoked?.code).toBe(code);
    expect((await certs.verify(code, 'es'))?.revokedAt).not.toBeNull();

    const restored = await certs.restore(code);
    expect(restored?.code).toBe(code);
    const verified = await certs.verify(code, 'es');
    expect(verified?.revokedAt).toBeNull();
    expect(verified?.revokedReason).toBeNull();
  });
});
