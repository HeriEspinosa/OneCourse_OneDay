import type { Metadata } from 'next';
import { BRAND } from '@one/core';
import { LogoMark } from '@one/ui';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = { robots: { index: false, follow: true } };

/** Reproductor embebible: sin cabecera ni pie, con atribución discreta. */
export default async function EmbedLayout({ children }: LayoutProps<'/[locale]'>) {
  const { locale, t } = await getT();
  return (
    <div className="min-h-dvh bg-paper">
      <main id="main" className="mx-auto max-w-3xl px-4 py-6">
        {children}
      </main>
      <footer className="mx-auto max-w-3xl px-4 pb-6">
        <a
          href={`${SITE_URL}${routes.home(locale)}`}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-2 text-xs text-muted hover:text-ink"
        >
          <LogoMark className="size-4" /> {BRAND.name} · {t.one.tagline}
        </a>
      </footer>
    </div>
  );
}
