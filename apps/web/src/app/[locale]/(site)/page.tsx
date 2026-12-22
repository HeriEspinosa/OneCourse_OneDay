import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, Layers, Star, Sunrise } from 'lucide-react';
import { LOCALES, type TaxonomyKind } from '@one/core';
import { OneCycle } from '@one/ui';
import { CourseGrid } from '@/components/catalog/course-card';
import { PathCard, SectionTitle, TermChips } from '@/components/catalog/bits';
import { OneCycleStrip } from '@/components/one/one-cycle-strip';
import { formatRatingAverage } from '@/components/rating/rating-average';
import { JsonLd } from '@/components/seo/json-ld';
import { HeroSearch } from '@/components/site/hero-search';
import { fmt, formatMinutes, getMessages } from '@/i18n';
import { getLocale, getT } from '@/i18n/server';
import {
  courseOfTheDay,
  getPublicPlatformRating,
  getStats,
  listCourses,
  listPaths,
  listTerms,
} from '@/lib/data';
import { routes } from '@/lib/routes';
import { organizationLd, pageMetadata, websiteLd } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: t.meta.homeTitle,
    absoluteTitle: true,
    description: t.meta.homeDescription,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.home(l)])),
  });
}

const EXPLORE_KINDS: TaxonomyKind[] = ['PROFESSION', 'TECHNOLOGY', 'INDUSTRY'];

/**
 * Términos por columna en «Explora por»: los primeros según el orden editorial de Studio
 * (`TaxonomyTerm.order`). El listado completo y paginado está en «Ver todo».
 */
const HOME_TERMS_LIMIT = 20;

/**
 * Rutas visibles en la portada: las primeras según el orden editorial de Studio (`Path.order`).
 * 18 llenan la cuadrícula sin huecos en 2 y 3 columnas; el resto está en «Ver todo» (/rutas).
 */
const HOME_PATHS_LIMIT = 18;

export default async function HomePage() {
  const { locale, t } = await getT();
  const [daily, stats, latest, paths, terms, publicRating] = await Promise.all([
    courseOfTheDay(locale),
    getStats(locale),
    listCourses(locale),
    listPaths(locale),
    listTerms(locale),
    // El promedio es un extra: si falla la lectura, la home se muestra sin él.
    getPublicPlatformRating().catch(() => null),
  ]);

  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd(locale)]} />

      {/* Héroe */}
      <section className="sunrise relative overflow-hidden border-b border-line">
        <div className="container-one grid gap-10 py-16 sm:py-24 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">{t.home.eyebrow}</p>
            <h1 className="mt-3 text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
              {t.home.title}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted sm:text-xl">{t.home.lead}</p>
            <HeroSearch
              locale={locale}
              placeholder={t.nav.searchPlaceholder}
              action={routes.search(locale)}
              label={t.nav.search}
            />
            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {(
                [
                  ['courses', stats.courses],
                  ['concepts', stats.concepts],
                  ['practices', stats.practices],
                  ['paths', stats.paths],
                ] as const
              ).map(([key, value]) => (
                <div key={key}>
                  <dt className="sr-only">{t.home.stats[key]}</dt>
                  <dd className="font-display text-3xl font-extrabold">
                    {value}{' '}
                    <span className="text-base font-medium text-muted">{t.home.stats[key]}</span>
                  </dd>
                </div>
              ))}
              {publicRating ? (
                <div>
                  <dt className="sr-only">{t.rating.averageLabel}</dt>
                  <dd className="font-display text-3xl font-extrabold">
                    <span className="sr-only">
                      {fmt(t.rating.average, {
                        avg: formatRatingAverage(publicRating.average, locale),
                      })}
                      ,{' '}
                    </span>
                    <span aria-hidden className="inline-flex items-center gap-1">
                      {formatRatingAverage(publicRating.average, locale)}
                      <Star className="size-6 fill-sun text-sun-strong" />
                    </span>{' '}
                    <span className="text-base font-medium text-muted">
                      {fmt(t.rating.basedOn, { n: publicRating.count })}
                    </span>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          {daily ? (
            <article className="card relative overflow-hidden p-6 shadow-one sm:p-8">
              <div
                className="absolute -right-10 -top-10 size-40 rounded-full bg-sun opacity-90 blur-[2px]"
                aria-hidden
              />
              <div className="relative">
                <p className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-wider text-paper">
                  <Sunrise className="size-3.5" aria-hidden /> {t.home.courseOfTheDay}
                </p>
                <h2 className="mt-5 text-3xl font-extrabold leading-tight">{daily.title}</h2>
                <p className="mt-3 text-muted">{daily.summary}</p>
                <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-4" aria-hidden /> {formatMinutes(daily.minutes, locale)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="size-4" aria-hidden /> {daily.conceptCount}{' '}
                    {t.course.concepts}
                  </span>
                  <OneCycle />
                </div>
                <Link
                  href={routes.course(locale, daily.slug)}
                  className="btn btn-sun mt-6 w-full sm:w-auto"
                >
                  {t.home.ctaPrimary} <ArrowRight className="size-4" aria-hidden />
                </Link>
                <p className="mt-3 text-xs text-muted">{t.home.courseOfTheDayHint}</p>
              </div>
            </article>
          ) : null}
        </div>
      </section>

      {/* El ciclo O·N·E */}
      <section className="defer-render container-one py-16">
        <SectionTitle
          title={t.home.methodTitle}
          lead={t.one.tagline}
          action={{ href: routes.method(locale), label: t.home.ctaSecondary }}
        />
        <OneCycleStrip locale={locale} />
      </section>

      {/* Explorar por el grafo */}
      <section className="defer-render container-one py-6">
        <h2 className="text-2xl font-bold sm:text-3xl">{t.home.exploreBy}</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-3">
          {EXPLORE_KINDS.map((kind) => (
            <div key={kind} className="min-w-0">
              <h3 className="mb-3 flex items-baseline justify-between font-display text-lg font-bold">
                {t.terms.plural[kind]}
                <Link
                  href={routes.terms(locale, kind)}
                  className="text-sm font-semibold text-muted hover:text-ink"
                >
                  {t.common.seeAll} →
                </Link>
              </h3>
              <TermChips
                terms={terms.filter((term) => term.kind === kind).slice(0, HOME_TERMS_LIMIT)}
                locale={locale}
                scrollOnMobile
              />
            </div>
          ))}
        </div>
      </section>

      {/* Rutas */}
      {paths.length ? (
        <section className="defer-render container-one py-16">
          <SectionTitle
            title={t.home.pathsTitle}
            lead={t.home.pathsLead}
            action={{ href: routes.paths(locale), label: t.common.seeAll }}
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {paths.slice(0, HOME_PATHS_LIMIT).map((path) => (
              <PathCard key={path.id} path={path} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Recientes */}
      <section className="defer-render container-one py-6">
        <SectionTitle
          title={t.home.latest}
          action={{ href: routes.courses(locale), label: t.home.allCourses }}
        />
        <CourseGrid courses={latest.slice(0, 6)} locale={locale} />
      </section>
    </>
  );
}
