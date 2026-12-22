'use client';

import { useId, useState } from 'react';
import { Star } from 'lucide-react';
import { RATING_STARS, type RatingStars } from '@one/core';
import { cn } from '@one/ui';

/** Sustituye `{n}` en una plantilla de texto (sin cargar los diccionarios en el navegador). */
export function withCount(template: string, n: number | string): string {
  return template.replace('{n}', String(n));
}

/** Estrellas de solo lectura, anunciadas como una imagen con su texto alternativo. */
export function StarsDisplay({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  return (
    <span role="img" aria-label={label} className={cn('inline-flex gap-0.5', className)}>
      {RATING_STARS.map((n) => (
        <Star
          key={n}
          aria-hidden
          className={cn(
            'size-4',
            n <= Math.round(value) ? 'fill-sun text-sun-strong' : 'text-muted',
          )}
        />
      ))}
    </span>
  );
}

/**
 * Selector de 1 a 5 estrellas accesible (WCAG AA).
 * Son radios nativos ocultos visualmente: funcionan con flechas del teclado y lectores de pantalla,
 * y cada estrella mide 40 px para ser fácil de tocar.
 */
export function StarPicker({
  value,
  onChange,
  legend,
  optionLabel,
  disabled,
}: {
  value: RatingStars | null;
  onChange: (stars: RatingStars) => void;
  legend: string;
  /** Plantilla con `{n}`, p. ej. «{n} de 5 estrellas». */
  optionLabel: string;
  disabled?: boolean;
}) {
  const name = useId();
  const [hovered, setHovered] = useState<RatingStars | null>(null);
  const shown = hovered ?? value ?? 0;

  return (
    <fieldset disabled={disabled}>
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <div className="mt-2 flex gap-1" onMouseLeave={() => setHovered(null)}>
        {RATING_STARS.map((n) => (
          <label
            key={n}
            onMouseEnter={() => setHovered(n)}
            className="grid size-10 cursor-pointer place-items-center rounded-lg transition hover:bg-paper has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
          >
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="sr-only"
            />
            <Star
              aria-hidden
              className={cn(
                'size-7 transition',
                n <= shown ? 'fill-sun text-sun-strong' : 'text-muted',
              )}
            />
            <span className="sr-only">{withCount(optionLabel, n)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
