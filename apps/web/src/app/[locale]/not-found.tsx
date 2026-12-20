import Link from 'next/link';
import { LogoMark } from '@one/ui';
import { HeroSearch } from '@/components/site/hero-search';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';

export default async function NotFound() {
  const { locale, t } = await getT();
  return (
    <main id="main" className="sunrise grid min-h-dvh place-items-center px-4 text-center">
      <div className="max-w-xl">
        <LogoMark className="mx-auto size-14" />
        <p className="eyebrow mt-6">404</p>
        <h1 className="mt-2 text-4xl font-extrabold">{t.errors.notFound}</h1>
        <p className="mt-3 text-muted">{t.errors.notFoundLead}</p>
        <div className="flex justify-center">
          <HeroSearch
            locale={locale}
            placeholder={t.nav.searchPlaceholder}
            action={routes.search(locale)}
            label={t.nav.search}
          />
        </div>
        <Link
          href={routes.home(locale)}
          className="mt-6 inline-block font-semibold hover:underline"
        >
          ← {t.errors.back}
        </Link>
      </div>
    </main>
  );
}
