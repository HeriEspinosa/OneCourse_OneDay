import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import {
  getPlatformRatingSummary,
  getUserPlatformRating,
  listPlatformRatings,
  savePlatformRating,
} from './platform-rating';

/** Valoración de la plataforma (una por usuario), contra la base local. */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const users: string[] = [];

async function newUser() {
  const id = randomUUID();
  users.push(id);
  await db.user.create({ data: { id, name: 'Valoración', email: `${id}@onecourse.test` } });
  return id;
}

afterAll(async () => {
  if (hasDb && users.length) await db.user.deleteMany({ where: { id: { in: users } } });
});

describe.skipIf(!hasDb)('valoración de la plataforma', () => {
  it('guarda una sola valoración por usuario: volver a valorar la actualiza', async () => {
    const userId = await newUser();
    await savePlatformRating(db, {
      userId,
      stars: 3,
      comment: '  Bien, pero mejorable  ',
      locale: 'es',
      source: 'FOOTER',
    });
    await savePlatformRating(db, {
      userId,
      stars: 5,
      comment: '',
      locale: 'en',
      source: 'COURSE_COMPLETED',
    });

    expect(await db.platformRating.count({ where: { userId } })).toBe(1);
    const mine = await getUserPlatformRating(db, userId);
    // El comentario vacío se guarda como null (no como cadena vacía).
    expect(mine).toMatchObject({ stars: 5, comment: null });
    const row = await db.platformRating.findUniqueOrThrow({ where: { userId } });
    expect(row).toMatchObject({ locale: 'en', source: 'COURSE_COMPLETED' });
  });

  it('recorta espacios del comentario', async () => {
    const userId = await newUser();
    const saved = await savePlatformRating(db, {
      userId,
      stars: 4,
      comment: '  Me encanta el Método ONE  ',
      locale: 'es',
      source: 'FLOATING',
    });
    expect(saved.comment).toBe('Me encanta el Método ONE');
  });

  it('el resumen suma la nueva valoración en su número de estrellas', async () => {
    const before = await getPlatformRatingSummary(db);
    const userId = await newUser();
    await savePlatformRating(db, { userId, stars: 2, locale: 'es', source: 'FOOTER' });
    const after = await getPlatformRatingSummary(db);
    expect(after.count).toBe(before.count + 1);
    expect(after.distribution[2]).toBe(before.distribution[2] + 1);
  });

  it('la lista de Studio filtra las valoraciones con comentario', async () => {
    const userId = await newUser();
    await savePlatformRating(db, {
      userId,
      stars: 5,
      comment: 'Comentario para Studio',
      locale: 'es',
      source: 'FOOTER',
    });
    const withComment = await listPlatformRatings(db, { withComment: true, take: 500 });
    expect(withComment.items.every((item) => item.comment !== null)).toBe(true);
    expect(withComment.total).toBe(withComment.withCommentCount);
    expect(withComment.items.some((item) => item.comment === 'Comentario para Studio')).toBe(true);
  });

  it('la base de datos rechaza estrellas fuera de 1–5 aunque se salte la validación', async () => {
    const userId = await newUser();
    await expect(
      db.platformRating.create({ data: { userId, stars: 6, locale: 'es', source: 'FOOTER' } }),
    ).rejects.toThrow();
  });

  it('borrar la cuenta borra su valoración', async () => {
    const userId = await newUser();
    await savePlatformRating(db, { userId, stars: 4, locale: 'es', source: 'FOOTER' });
    await db.user.delete({ where: { id: userId } });
    expect(await getUserPlatformRating(db, userId)).toBeNull();
  });
});
