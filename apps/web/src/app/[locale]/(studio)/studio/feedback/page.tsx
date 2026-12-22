import Link from 'next/link';
import { cn } from '@one/ui';
import { getDb, listConceptFeedback } from '@one/db';
import { FeedbackManager, type FeedbackRow } from '@/components/studio/feedback-manager';
import { Pagination } from '@/components/studio/pagination';
import { PageHeader } from '@/components/studio/ui';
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

const FILTERS = ['OPEN', 'RESOLVED', 'DISMISSED', 'ALL'] as const;
type FeedbackFilter = (typeof FILTERS)[number];

function parseFilter(value: string | string[] | undefined): FeedbackFilter {
  const raw = (Array.isArray(value) ? value[0] : value)?.toUpperCase();
  return FILTERS.find((f) => f === raw) ?? 'OPEN';
}

/**
 * Bandeja editorial de reportes de errores y valoraciones de conceptos en Studio.
 *
 * Paso a paso (guion de video):
 * 1. Las pestañas filtran por estado (Abiertos por defecto) y muestran cuántos hay en cada uno.
 * 2. El filtro y la página viven en la URL (`?status=resolved&page=2`): se pueden compartir.
 * 3. Cada página trae solo 20 reportes desde la base de datos.
 * 4. Al resolver o descartar, la lista se actualiza y el reporte pasa a su pestaña.
 */
export default async function StudioFeedbackPage({
  searchParams,
}: PageProps<'/[locale]/studio/feedback'>) {
  const { locale, t: messages } = await getT();
  const isEn = locale === 'en';
  const sp = await searchParams;
  const filter = parseFilter(sp.status);
  const status = filter === 'ALL' ? undefined : filter;
  const requestedPage = parsePageParam(sp.page);
  const pageSize = DEFAULT_ADMIN_PAGE_SIZE;

  const db = getDb();
  const fetchPage = (skip: number) =>
    listConceptFeedback(db, { status, take: pageSize, skip });
  const firstTry = await fetchPage((requestedPage - 1) * pageSize);
  const pageInfo = getPageInfo(requestedPage, pageSize, firstTry.total);
  // Página fuera de rango (por ejemplo, tras resolver el último reporte de la página): se usa la última.
  const { items, counts } =
    pageInfo.page === requestedPage ? firstTry : await fetchPage(pageInfo.skip);

  const rows: FeedbackRow[] = items.map((item) => {
    const courseTitle =
      item.concept.course.translations.find((t) => t.locale === locale)?.title ??
      item.concept.course.translations[0]?.title ??
      item.concept.course.key;
    const conceptTitle =
      item.concept.translations.find((t) => t.locale === locale)?.title ??
      item.concept.translations[0]?.title ??
      item.concept.key;
    return {
      id: item.id,
      kind: item.kind,
      status: item.status,
      rating: item.rating,
      message: item.message,
      resolutionNote: item.resolutionNote,
      locale: item.locale,
      createdAt: item.createdAt.toISOString(),
      authorLabel: item.user ? item.user.name || item.user.email : isEn ? 'Anonymous' : 'Anónimo',
      courseId: item.courseId,
      courseTitle,
      conceptId: item.conceptId,
      conceptTitle,
    };
  });

  const baseHref = routes.studio(locale, 'feedback');
  const statusParam = (f: FeedbackFilter) => (f === 'OPEN' ? undefined : f.toLowerCase());
  const pageUrl = (p: number) =>
    buildPageHref(baseHref, { status: statusParam(filter), page: pageParam(p) });

  const tabLabels: Record<FeedbackFilter, string> = isEn
    ? { OPEN: 'Open', RESOLVED: 'Resolved', DISMISSED: 'Dismissed', ALL: 'All' }
    : { OPEN: 'Abiertos', RESOLVED: 'Resueltos', DISMISSED: 'Descartados', ALL: 'Todos' };
  const tabCounts: Record<FeedbackFilter, number> = {
    ...counts,
    ALL: counts.OPEN + counts.RESOLVED + counts.DISMISSED,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={messages.studio.nav.editorialGroup}
        title={isEn ? 'Concept feedback' : 'Feedback de conceptos'}
        lead={
          isEn
            ? 'Student error reports and clarity ratings linked directly to the concept editor.'
            : 'Reportes de errores y valoraciones de estudiantes enlazados directo al editor del concepto.'
        }
      />

      <nav aria-label={isEn ? 'Filter by status' : 'Filtrar por estado'}>
        <ul className="flex flex-wrap gap-2">
          {FILTERS.map((tab) => {
            const active = tab === filter;
            return (
              <li key={tab}>
                <Link
                  href={buildPageHref(baseHref, { status: statusParam(tab) })}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
                    active
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line bg-card text-muted hover:text-ink',
                  )}
                >
                  {tabLabels[tab]}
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

      <FeedbackManager items={rows} locale={locale} />

      <Pagination info={pageInfo} hrefFor={pageUrl} labels={messages.studio.pagination} />
    </div>
  );
}
