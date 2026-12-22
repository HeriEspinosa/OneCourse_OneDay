import { Heart, RefreshCw } from 'lucide-react';
import { getDb, listDonationsAdmin } from '@one/db';
import { Pagination } from '@/components/shared/pagination';
import { PageHeader, Panel } from '@/components/studio/ui';
import { getT } from '@/i18n/server';
import {
  DEFAULT_ADMIN_PAGE_SIZE,
  buildPageHref,
  getPageInfo,
  pageParam,
  parsePageParam,
} from '@/lib/pagination';
import { routes } from '@/lib/routes';
import { getStudioUser } from '@/lib/studio-auth';

export const instant = false;

const STATUS_STYLE = {
  COMPLETED: 'bg-sprout-soft text-sprout-strong',
  REFUNDED: 'bg-warn-soft text-warn',
  CANCELED: 'bg-paper text-muted',
} as const;

const HISTORY_ID = 'donations-history';

/** Panel administrativo de donaciones voluntarias recibidas vía Stripe (solo ADMIN), paginado en el servidor. */
export default async function StudioDonationsPage({
  searchParams,
}: PageProps<'/[locale]/studio/donations'>) {
  const { locale, t: messages } = await getT();
  const t = messages.studio.donations;
  // Formato regional de montos y fechas (no es texto de interfaz).
  const intlLocale = locale === 'en' ? 'en-US' : 'es-DO';
  const user = await getStudioUser();
  if (user?.role !== 'ADMIN')
    return <p className="text-muted">{messages.studio.apiKeys.adminOnly}</p>;

  const requestedPage = parsePageParam((await searchParams).page);
  const pageSize = DEFAULT_ADMIN_PAGE_SIZE;
  const db = getDb();
  const fetchPage = (skip: number) => listDonationsAdmin(db, { take: pageSize, skip });
  const firstTry = await fetchPage((requestedPage - 1) * pageSize);
  const pageInfo = getPageInfo(requestedPage, pageSize, firstTry.total);
  // Página fuera de rango (p. ej. ?page=999): se muestra la última existente.
  const { items, summary } =
    pageInfo.page === requestedPage ? firstTry : await fetchPage(pageInfo.skip);
  const baseHref = routes.studio(locale, 'donations');
  const pageUrl = (p: number) => buildPageHref(baseHref, { page: pageParam(p) }, HISTORY_ID);
  const fmtMoney = (cents: number, currency = 'usd') =>
    new Intl.NumberFormat(intlLocale, {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(cents / 100);
  const fmtDate = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={messages.studio.nav.adminGroup} title={t.title} lead={t.lead} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.totalReceived}</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-sprout-strong">
            {fmtMoney(summary.totalCentsUsd, 'usd')}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.completed}</p>
          <p className="mt-1 font-display text-3xl font-extrabold">{summary.completedCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.oneTime}</p>
          <p className="mt-1 inline-flex items-center gap-1.5 font-display text-3xl font-extrabold text-sun-strong">
            <Heart className="size-6" aria-hidden />
            {summary.oneTimeCount}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">{t.monthly}</p>
          <p className="mt-1 inline-flex items-center gap-1.5 font-display text-3xl font-extrabold text-sky-strong">
            <RefreshCw className="size-6" aria-hidden />
            {summary.monthlyCount}
          </p>
        </div>
      </div>

      <Panel
        id={HISTORY_ID}
        className="scroll-mt-20"
        title={t.historyTitle}
        description={t.historyDesc}
      >
        {!items.length ? (
          <p className="py-6 text-center text-sm text-muted">{t.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase text-muted">
                <tr>
                  <th className="py-2.5 pr-4">{t.colDate}</th>
                  <th className="py-2.5 pr-4">{t.colDonor}</th>
                  <th className="py-2.5 pr-4">{t.colAmount}</th>
                  <th className="py-2.5 pr-4">{t.colType}</th>
                  <th className="py-2.5 pr-4">{t.colStatus}</th>
                  <th className="py-2.5">{t.colMessage}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((d) => {
                  const donorLabel =
                    d.donorName || d.user?.name || d.donorEmail || d.user?.email || t.anonymous;
                  const donorSub = d.donorEmail || d.user?.email;
                  return (
                    <tr key={d.id}>
                      <td className="whitespace-nowrap py-3 pr-4 text-xs text-muted">
                        {fmtDate.format(d.createdAt)}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-ink">{donorLabel}</p>
                        {donorSub && donorSub !== donorLabel ? (
                          <p className="text-xs text-muted">{donorSub}</p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 font-mono font-bold">
                        {fmtMoney(d.amountCents, d.currency)}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 text-xs">
                        {t.frequency[d.frequency]}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLE[d.status]}`}
                        >
                          {t.status[d.status]}
                        </span>
                      </td>
                      <td className="max-w-xs py-3 text-xs text-ink-soft">{d.message || '—'}</td>
                    </tr>
                  );
                })}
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
