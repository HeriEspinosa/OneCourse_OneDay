/**
 * Valoración de la plataforma OneCourse OneDay (dominio puro, sin framework).
 *
 * Paso a paso (guion de video):
 * 1. Cada persona con sesión valora la plataforma con 1 a 5 estrellas y, si quiere, un comentario.
 * 2. Solo existe una valoración por persona: volver a valorar la actualiza, no la duplica.
 * 3. El resumen calcula el promedio (con un decimal) y cuántas valoraciones hay de cada estrella.
 * 4. El promedio solo se muestra en público cuando hay suficientes valoraciones
 *    (`PLATFORM_RATING_RULES.publicMinCount`): así una o dos opiniones no definen la imagen del sitio.
 */

/** Estrellas válidas de una valoración. */
export const RATING_STARS = [1, 2, 3, 4, 5] as const;
export type RatingStars = (typeof RATING_STARS)[number];

/** Desde dónde se pidió la valoración: mide qué ubicación funciona mejor. */
export const RATING_SOURCES = ['FLOATING', 'FOOTER', 'COURSE_COMPLETED'] as const;
export type RatingSource = (typeof RATING_SOURCES)[number];

export const PLATFORM_RATING_RULES = {
  /** Valoraciones mínimas para publicar el promedio en el sitio. */
  publicMinCount: 5,
  /** Longitud máxima del comentario opcional. */
  commentMaxLength: 1000,
} as const;

export interface RatingSummary {
  /** Total de valoraciones. */
  count: number;
  /** Promedio redondeado a un decimal (0 si no hay valoraciones). */
  average: number;
  /** Cantidad de valoraciones por número de estrellas. */
  distribution: Record<RatingStars, number>;
}

/** Type guard: el valor es un número entero de estrellas entre 1 y 5. */
export function isRatingStars(value: unknown): value is RatingStars {
  return typeof value === 'number' && RATING_STARS.some((stars) => stars === value);
}

/**
 * Construye el resumen a partir de conteos agrupados por estrellas (p. ej. un `GROUP BY rating`).
 * Ignora filas con estrellas fuera de rango o conteos no positivos, por si llegan datos corruptos.
 */
export function summarizeRatings(
  rows: ReadonlyArray<{ stars: number; count: number }>,
): RatingSummary {
  const distribution: Record<RatingStars, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let count = 0;
  let total = 0;
  for (const row of rows) {
    if (!isRatingStars(row.stars) || !Number.isInteger(row.count) || row.count <= 0) continue;
    distribution[row.stars] += row.count;
    count += row.count;
    total += row.stars * row.count;
  }
  const average = count ? Math.round((total / count) * 10) / 10 : 0;
  return { count, average, distribution };
}

/** Indica si el promedio tiene suficientes valoraciones para mostrarse en público. */
export function isRatingSummaryPublic(summary: Pick<RatingSummary, 'count'>): boolean {
  return summary.count >= PLATFORM_RATING_RULES.publicMinCount;
}
