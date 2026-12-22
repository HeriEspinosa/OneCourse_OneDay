import Link from 'next/link';
import { Star } from 'lucide-react';
import { PLATFORM_RATING_RULES, RATING_STARS, isRatingSummaryPublic } from '@one/core';
import { getDb, listPlatformRatings } from '@one/db';
import { cn } from '@one/ui';
import { formatRatingAverage } from '@/components/rating/rating-average';
import { Pagination } from '@/components/shared/pagination';
import { PageHeader, Panel, ProgressMeter } from '@/components/studio/ui';
import { fmt } from '@/i18n';
import { getT } from '@/i18n/server';
import {
  DEFAULT_ADMIN_PAGE_SIZE,
  buildPageHref,
  getPageInfo,
  pageParam,
  parsePageParam,
} from '@/lib/pagination';
import { routes } from '@/lib/routes';

export const instant = false;

const FILTERS = ['ALL', 'COMMENTS'] as const;
type RatingFilter = (typeof FILTERS)[number];

function parseFilter(value: string | string[] | undefined): RatingFilter {
  const raw = (Array.isArray(value) ? value[0] : value)?.toUpperCase();
  return FILTERS.find((f) => f === raw) ?? 'ALL';
}

const LIST_ID = 'ratings-list';

/**
 * Valoraciones de la plataforma en Studio (EDITOR / ADMIN).
 *
 * Paso a paso (guion de video):
 * 1. Las tarjetas muestran el promedio, el total, cuántas traen comentario y si el promedio ya es visible en la web.
 * 2. La distribución indica cuántas personas dieron cada número de estrellas.
 * 3. La pestaña «Con comentario» filtra las valoraciones que dejaron texto (lo más útil para mejorar).
 * 4. El filtro y la página viven en la URL (`?filter=comments&page=2`) y cada página trae 20 valoraciones.
 */
export default async function StudioRatingsPage({
  searchParams,
}: PageProps<'/[locale]/studio/ratings'>) {
  const { locale, t: messages } = await getT();
  const t = messages.studio.ratings;
  const intlLocale = locale === 'en' ? 'en-US' : 'es-DO';
  const sp = await searchParams;
  const filter = parseFilter(sp.filter);
  const requestedPage = parsePageParam(sp.page);
  const pageSize = DEFAULT_ADMIN_PAGE_SIZE;

  const db = getDb();
  const fetchPage = (skip: number) =>
    listPlatformRatings(db, { take: pageSize, skip, withComment: filter === 'COMMENTS' });
  const firstTry = await fetchPage((requestedPage - 1) * pageSize);
  const pageInfo = getPageInfo(requestedPage, pageSize, firstTry.total);
  // Página fuera de rango (p. ej. ?page=999): se muestra la última existente.
  const { items, summary, withCommentCount } =
    pageInfo.page === requestedPage ? firstTry : await fetchPage(pageInfo.skip);

  const isPublic = isRatingSummaryPublic(summary);
  const maxBucket = Math.max(1, ...RATING_STARS.map((n) => summary.distribution[n]));
  const fmtDate = new Intl.DateTimeFormat(intlLocale, { dateStyle: 'medium', timeStyle: 'short' });

  const baseHref = routes.studio(locale, 'ratings');
  const filterParam = (f: RatingFilter) => (f === 'ALL' ? undefined : f.toLowerCase());
  const pageUrl = (p: number) =>
    buildPageHref(baseHref, { filter: filterParam(filter), page: pageParam(p) }, LIST_ID);
  const tabCounts: Record<RatingFilter, number> = {
    ALL: summary.count,
    COMMENTS: withCommentCount,
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={messages.studio.nav.editorialGroup} title={t.title} lead={t.lead} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.average}</p>
          <p className="mt-1 inline-flex items-center gap-1.5 font-display text-3xl font-extrabold">
            {summary.count ? formatRatingAverage(summary.average, locale) : '—'}
            <Star className="size-6 fill-sun text-sun-strong" aria-hidden />
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.total}</p>
          <p className="mt-1 font-display text-3xl font-extrabold">{summary.count}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.withComment}</p>
          <p className="mt-1 font-display text-3xl font-extrabold">{withCommentCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.publicStatus}</p>
          <p
            className={cn(
              'mt-1 font-display text-3xl font-extrabold',
              isPublic ? 'text-sprout-strong' : 'text-muted',
            )}
          >
            {isPublic ? t.publicOn : t.publicOff}
          </p>
          <p className="mt-1 text-xs text-muted">
            {fmt(t.publicHint, { n: PLATFORM_RATING_RULES.publicMinCount })}
          </p>
        </div>
      </div>

      <Panel title={t.distributionTitle}>
        <ul className="space-y-2">
          {[...RATING_STARS].reverse().map((n) => {
            const value = summary.distribution[n];
            return (
              <li key={n} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm">
                <span className="font-semibold">{fmt(t.distributionRow, { n })}</span>
                <ProgressMeter
                  value={value}
                  max={maxBucket}
                  tone="sun"
                  label={`${fmt(t.distributionRow, { n })}: ${value}`}
                />
                <span className="text-right font-mono tabular-nums">{value}</span>
              </li>
            );
          })}
        </ul>
      </Panel>

      <nav aria-label={t.filterLabel}>
        <ul className="flex flex-wrap gap-2">
          {FILTERS.map((tab) => {
            const active = tab === filter;
            return (
              <li key={tab}>
                <Link
                  href={buildPageHref(baseHref, { filter: filterParam(tab) })}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
                    active
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line bg-card text-muted hover:text-ink',
                  )}
                >
                  {t.tabs[tab]}
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs tabular-nums',
                      active ? 'bg-paper/20' : 'bg-paper',
                    )}
                  >
                    {tabCounts[tab]}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Panel id={LIST_ID} className="scroll-mt-20" title={t.tabs[filter]}>
        {!items.length ? (
          <p className="py-6 text-center text-sm text-muted">{t.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase text-muted">
                <tr>
                  <th className="py-2.5 pr-4">{t.colDate}</th>
                  <th className="py-2.5 pr-4">{t.colUser}</th>
                  <th className="py-2.5 pr-4">{t.colStars}</th>
                  <th className="py-2.5 pr-4">{t.colSource}</th>
                  <th className="py-2.5">{t.colComment}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap py-3 pr-4 text-xs text-muted">
                      {fmtDate.format(item.updatedAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-ink">{item.user.name || item.user.email}</p>
                      {item.user.name ? (
                        <p className="text-xs text-muted">{item.user.email}</p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4">
                      <span className="inline-flex items-center gap-1 font-bold">
                        <Star className="size-4 fill-sun text-sun-strong" aria-hidden />
                        {fmt(t.starsValue, { n: item.stars })}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-xs">{t.source[item.source]}</td>
                    <td className="max-w-md whitespace-pre-line py-3 text-ink-soft">
                      {item.comment || '—'}
                      <span className="ml-2 text-xs uppercase text-muted">{item.locale}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          info={pageInfo}
          hrefFor={pageUrl}
          labels={messages.common.pagination}
          className="mt-4 border-t border-line pt-4"
        />
      </Panel>
    </div>
  );
}
