import Link from 'next/link';
import { BRAND, TAXONOMY_KINDS } from '@one/core';
import { Logo } from '@one/ui';
import { PlatformRatingForm } from '@/components/rating/platform-rating-form';
import { RatingAverage } from '@/components/rating/rating-average';
import { getT } from '@/i18n/server';
import { getPublicPlatformRating } from '@/lib/data';
import { routes } from '@/lib/routes';

export async function Footer() {
  const { locale, t } = await getT();
  // Si la lectura falla, el pie se muestra igual (sin el promedio).
  const publicRating = await getPublicPlatformRating().catch(() => null);
  const columns = [
    {
      title: t.nav.explore,
      links: [
        { href: routes.courses(locale), label: t.nav.courses },
        { href: routes.paths(locale), label: t.nav.paths },
        { href: routes.specializations(locale), label: t.nav.specializations },
      ],
    },
    {
      title: t.home.exploreBy,
      links: TAXONOMY_KINDS.map((kind) => ({
        href: routes.terms(locale, kind),
        label: t.terms.plural[kind],
      })),
    },
    {
      title: BRAND.method,
      links: [
        { href: routes.method(locale), label: t.nav.method },
        { href: routes.teams(locale), label: locale === 'en' ? 'Teams' : 'Equipos' },
        {
          href: routes.donate(locale),
          label: locale === 'en' ? 'Support / Donate' : 'Apoyar el proyecto',
        },
        { href: routes.developers(locale), label: t.nav.developers },
        { href: routes.search(locale), label: t.nav.search },
      ],
    },
  ];

  return (
    <footer className="defer-render mt-24 border-t border-line print:hidden">
      {/* Valoración de la plataforma: promedio público + formulario (con sesión). */}
      <section aria-labelledby="platform-rating-title" className="border-b border-line bg-card">
        <div className="container-one grid gap-6 py-10 md:grid-cols-[1fr_1.2fr] md:items-start">
          <div>
            <h2 id="platform-rating-title" className="font-display text-2xl font-bold">
              {t.rating.title}
            </h2>
            <p className="mt-2 text-sm text-muted">{t.rating.lead}</p>
            {publicRating ? (
              <div className="mt-4">
                <RatingAverage
                  average={publicRating.average}
                  count={publicRating.count}
                  locale={locale}
                  labels={t.rating}
                />
              </div>
            ) : null}
          </div>
          <PlatformRatingForm locale={locale} source="FOOTER" labels={t.rating} />
        </div>
      </section>
      <div className="container-one grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo name={BRAND.name} />
          <p className="mt-4 font-display text-lg font-semibold">{t.one.tagline}</p>
          <p className="mt-2 text-sm text-muted">{BRAND.description[locale]}</p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-muted">
              {col.title}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ink-soft hover:text-ink hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="container-one flex flex-wrap items-center gap-x-6 gap-y-2 py-6 text-xs text-muted">
          <p>
            © {BRAND.legalName} · {BRAND.founder}. {t.footer.rights} {t.footer.madeWith}
          </p>
          <nav aria-label={t.footer.legal} className="flex gap-4 sm:ml-auto">
            <Link href={routes.privacy(locale)} className="hover:text-ink hover:underline">
              {t.footer.privacy}
            </Link>
            <Link href={routes.termsOfUse(locale)} className="hover:text-ink hover:underline">
              {t.footer.terms}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
