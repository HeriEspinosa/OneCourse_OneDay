'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { cn } from '@one/ui';

export interface LinkSelectOption {
  value: string;
  label: string;
  /** URL a la que navega la opción (calculada en el servidor con los filtros actuales). */
  href: string;
}

/**
 * Selector cuyo cambio navega a otra URL: permite filtros en la URL dentro de páginas de servidor.
 * La navegación no desplaza la vista para no perder la sección que se está filtrando.
 */
export function LinkSelect({
  value,
  options,
  ariaLabel,
  className,
}: {
  value: string;
  options: LinkSelectOption[];
  ariaLabel: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={value}
      aria-label={ariaLabel}
      aria-busy={pending || undefined}
      onChange={(e) => {
        const target = options.find((option) => option.value === e.target.value);
        if (target) startTransition(() => router.push(target.href, { scroll: false }));
      }}
      className={cn('input !w-auto !py-1 text-xs', pending && 'opacity-60', className)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
