'use client';

import { useRouter } from 'next/navigation';
import { Languages } from 'lucide-react';
import { LOCALES, LOCALE_META, type Locale } from '@one/core';
import { translatePathname } from '@/lib/routes';

/**
 * Cambia de idioma conservando la página. Las páginas con slugs traducidos
 * publican <link rel="alternate" hreflang> (SEO); el selector los reutiliza.
 */
export function LocaleSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const router = useRouter();
  const other = LOCALES.find((l) => l !== locale)!;

  const go = () => {
    const alternate = document.querySelector<HTMLLinkElement>(
      `link[rel="alternate"][hreflang="${LOCALE_META[other].hreflang}"]`,
    );
    const target = alternate
      ? new URL(alternate.href).pathname
      : translatePathname(window.location.pathname, other);
    document.cookie = `one-locale=${other}; path=/; max-age=31536000; samesite=lax`;
    router.push(target + window.location.search);
  };

  return (
    <button
      type="button"
      onClick={go}
      aria-label={`${other.toUpperCase()} · ${label}: ${LOCALE_META[other].label}`}
      title={LOCALE_META[other].label}
      className="flex h-10 items-center gap-1 rounded-full px-2.5 text-sm font-semibold uppercase text-ink-soft hover:bg-card hover:text-ink"
    >
      <Languages className="size-4" aria-hidden />
      {other}
    </button>
  );
}
