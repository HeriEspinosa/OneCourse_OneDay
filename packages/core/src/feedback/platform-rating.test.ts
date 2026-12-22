import { describe, expect, it } from 'vitest';
import {
  PLATFORM_RATING_RULES,
  isRatingStars,
  isRatingSummaryPublic,
  summarizeRatings,
} from './platform-rating';

describe('isRatingStars', () => {
  it('acepta solo enteros de 1 a 5', () => {
    expect([1, 2, 3, 4, 5].every(isRatingStars)).toBe(true);
    expect([0, 6, 4.5, -1, Number.NaN, '5', null, undefined].some(isRatingStars)).toBe(false);
  });
});

describe('summarizeRatings', () => {
  it('sin valoraciones devuelve promedio 0 y distribución vacía', () => {
    expect(summarizeRatings([])).toEqual({
      count: 0,
      average: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });
  });

  it('calcula el promedio ponderado con un decimal', () => {
    const summary = summarizeRatings([
      { stars: 5, count: 3 },
      { stars: 4, count: 1 },
      { stars: 2, count: 1 },
    ]);
    // (15 + 4 + 2) / 5 = 4.2
    expect(summary).toEqual({
      count: 5,
      average: 4.2,
      distribution: { 1: 0, 2: 1, 3: 0, 4: 1, 5: 3 },
    });
  });

  it('redondea a un decimal (4.666… → 4.7)', () => {
    expect(
      summarizeRatings([
        { stars: 5, count: 2 },
        { stars: 4, count: 1 },
      ]).average,
    ).toBe(4.7);
  });

  it('ignora estrellas fuera de rango y conteos inválidos', () => {
    const summary = summarizeRatings([
      { stars: 5, count: 2 },
      { stars: 7, count: 10 },
      { stars: 3, count: 0 },
      { stars: 1, count: -4 },
      { stars: 4, count: 1.5 },
    ]);
    expect(summary.count).toBe(2);
    expect(summary.average).toBe(5);
  });
});

describe('isRatingSummaryPublic', () => {
  it('solo publica el promedio desde el mínimo de valoraciones', () => {
    const min = PLATFORM_RATING_RULES.publicMinCount;
    expect(isRatingSummaryPublic({ count: min - 1 })).toBe(false);
    expect(isRatingSummaryPublic({ count: min })).toBe(true);
  });
});
