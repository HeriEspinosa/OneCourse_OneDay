import { summarizeRatings, type Locale, type RatingSource, type RatingStars } from '@one/core';
import type { Db } from '../client';

/** Etiqueta de caché del promedio público: se invalida cada vez que alguien valora. */
export const platformRatingTag = 'platform-rating';

export interface SavePlatformRatingInput {
  userId: string;
  stars: RatingStars;
  comment?: string | null;
  locale: Locale;
  source: RatingSource;
}

/**
 * Guarda la valoración de la plataforma de un usuario.
 * Una sola por persona (`userId` único): si ya valoró, se actualiza en lugar de duplicarse.
 */
export async function savePlatformRating(db: Db, input: SavePlatformRatingInput) {
  const data = {
    stars: input.stars,
    comment: input.comment?.trim() || null,
    locale: input.locale,
    source: input.source,
  };
  return db.platformRating.upsert({
    where: { userId: input.userId },
    create: { userId: input.userId, ...data },
    update: data,
    select: { stars: true, comment: true, updatedAt: true },
  });
}

/** Valoración actual del usuario (o `null` si todavía no ha valorado). */
export async function getUserPlatformRating(db: Db, userId: string) {
  return db.platformRating.findUnique({
    where: { userId },
    select: { stars: true, comment: true, updatedAt: true },
  });
}

/** Promedio, total y distribución por estrellas de todas las valoraciones. */
export async function getPlatformRatingSummary(db: Db) {
  const rows = await db.platformRating.groupBy({ by: ['stars'], _count: { _all: true } });
  return summarizeRatings(rows.map((row) => ({ stars: row.stars, count: row._count._all })));
}

/**
 * Lista paginada para Studio (más recientes primero), con el resumen global.
 * `withComment` limita la lista a las valoraciones que dejaron comentario.
 */
export async function listPlatformRatings(
  db: Db,
  options?: { take?: number; skip?: number; withComment?: boolean },
) {
  const commentWhere = { comment: { not: null } };
  const where = options?.withComment ? commentWhere : {};
  const [items, total, withCommentCount, summary] = await Promise.all([
    db.platformRating.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip: Math.max(options?.skip ?? 0, 0),
      take: options?.take ?? 100,
      select: {
        id: true,
        stars: true,
        comment: true,
        locale: true,
        source: true,
        updatedAt: true,
        user: { select: { name: true, email: true } },
      },
    }),
    db.platformRating.count({ where }),
    db.platformRating.count({ where: commentWhere }),
    getPlatformRatingSummary(db),
  ]);
  return { items, total, withCommentCount, summary };
}
