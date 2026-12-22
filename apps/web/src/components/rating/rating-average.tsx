import { Star } from 'lucide-react';
import type { Locale } from '@one/core';
import { fmt, type Messages } from '@/i18n';

/** Formatea el promedio con un decimal según el idioma (4,8 en español; 4.8 en inglés). */
export function formatRatingAverage(average: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-DO', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(average);
}

/**
 * Promedio público de valoraciones («4,8 ★ · 23 valoraciones»).
 * Se renderiza en el servidor; quien lo usa decide si mostrarlo (solo con suficientes valoraciones).
 */
export function RatingAverage({
  average,
  count,
  locale,
  labels,
}: {
  average: number;
  count: number;
  locale: Locale;
  labels: Messages['rating'];
}) {
  const value = formatRatingAverage(average, locale);
  return (
    <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span className="sr-only">
        {labels.averageLabel}: {fmt(labels.average, { avg: value })}
      </span>
      <span
        aria-hidden
        className="inline-flex items-center gap-1 font-display text-2xl font-extrabold text-ink"
      >
        {value}
        <Star className="size-5 fill-sun text-sun-strong" />
      </span>
      <span className="text-muted">· {fmt(labels.basedOn, { n: count })}</span>
    </p>
  );
}
