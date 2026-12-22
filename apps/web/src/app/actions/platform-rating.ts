'use server';

import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import {
  LOCALES,
  PLATFORM_RATING_RULES,
  RATING_SOURCES,
  RATING_STARS,
  isRatingStars,
  type RatingStars,
} from '@one/core';
import { getDb, getUserPlatformRating, platformRatingTag, savePlatformRating } from '@one/db';
import { rateLimiter } from '@/lib/services';
import { getSessionUser } from '@/lib/session';

/** Valoración propia tal como la ve el navegador. */
export interface MyPlatformRating {
  stars: RatingStars;
  comment: string;
}

export type SavePlatformRatingResult =
  | { ok: true; rating: MyPlatformRating }
  | { ok: false; error: 'unauthorized' | 'invalid-input' | 'rate-limited' };

const saveRatingSchema = z.object({
  stars: z
    .number()
    .int()
    .refine((value) => RATING_STARS.some((stars) => stars === value)),
  comment: z.string().trim().max(PLATFORM_RATING_RULES.commentMaxLength).optional(),
  locale: z.enum(LOCALES),
  source: z.enum(RATING_SOURCES),
});

/** Lee la valoración del usuario con sesión (o `null` si no hay sesión o aún no valoró). */
export async function getMyPlatformRatingAction(): Promise<MyPlatformRating | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const rating = await getUserPlatformRating(getDb(), user.id);
  if (!rating || !isRatingStars(rating.stars)) return null;
  return { stars: rating.stars, comment: rating.comment ?? '' };
}

/**
 * Guarda (o actualiza) la valoración de la plataforma del usuario con sesión.
 *
 * Paso a paso (guion de video):
 * 1. Se exige sesión iniciada: así cada persona cuenta una sola vez.
 * 2. Zod valida estrellas (1–5), comentario (máx. 1000 caracteres), idioma y ubicación del formulario.
 * 3. Un límite anti-abuso permite 5 envíos cada 10 minutos por usuario.
 * 4. Se guarda con «upsert»: si ya había valorado, se actualiza su valoración anterior.
 * 5. Se invalida la caché del promedio público para que la home lo refleje.
 */
export async function savePlatformRatingAction(input: unknown): Promise<SavePlatformRatingResult> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };

  const parsed = saveRatingSchema.safeParse(input);
  if (!parsed.success || !isRatingStars(parsed.data.stars)) {
    return { ok: false, error: 'invalid-input' };
  }

  const limit = await rateLimiter('platform-rating', 5, 600).limit(user.id);
  if (!limit.success) return { ok: false, error: 'rate-limited' };

  const saved = await savePlatformRating(getDb(), {
    userId: user.id,
    stars: parsed.data.stars,
    comment: parsed.data.comment,
    locale: parsed.data.locale,
    source: parsed.data.source,
  });
  revalidateTag(platformRatingTag, 'max');

  return {
    ok: true,
    rating: { stars: parsed.data.stars, comment: saved.comment ?? '' },
  };
}
