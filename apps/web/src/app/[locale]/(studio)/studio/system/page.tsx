import Link from 'next/link';
import { CheckCircle2, CircleAlert, TriangleAlert } from 'lucide-react';
import { countAudit, getDb, listAudit } from '@one/db';
import { ATTEMPT_TTL_MS } from '@one/practice';
import { LinkSelect } from '@/components/studio/link-select';
import { Pagination } from '@/components/studio/pagination';
import { SystemOperations } from '@/components/studio/system-panel';
import { PageHeader, Panel } from '@/components/studio/ui';
import { getT } from '@/i18n/server';
import { checkProductionEnv, getServicesStatus } from '@/lib/env-check';
import { buildPageHref, getPageInfo, pageParam, parsePageParam } from '@/lib/pagination';
import { routes } from '@/lib/routes';
import { getStudioUser } from '@/lib/studio-auth';

export const instant = false;

const EVENT_KINDS = [
  'SUBMITTED',
  'CHANGES_REQUESTED',
  'APPROVED',
  'PUBLISHED',
  'UNPUBLISHED',
] as const;
type EventKind = (typeof EVENT_KINDS)[number];

/** Entradas por página en las bitácoras de Sistema. */
const LOG_PAGE_SIZE = 10;

const SECTION = {
  ops: 'system-ops',
  editorial: 'system-editorial',
  audit: 'system-audit',
  services: 'system-services',
} as const;

/**
 * Pantalla de Sistema (solo ADMIN).
 *
 * Paso a paso (guion de video):
 * 1. «Operaciones»: revalidar caché, reindexar el grafo y limpiar datos caducados.
 * 2. «Actividad editorial»: envíos, aprobaciones y publicaciones; se filtra por tipo y se pagina.
 * 3. «Bitácora administrativa»: cada acción sensible con su autor; paginada de 10 en 10.
 * 4. «Servicios»: qué integraciones están configuradas y los avisos del entorno.
 * 5. Cada sección se contrae con su título; cada lista pagina por separado
 *    (`?eventsPage=2&auditPage=3`) y el enlace vuelve a la sección que se estaba viendo.
 */
export default async function StudioSystemPage({
  searchParams,
}: PageProps<'/[locale]/studio/system'>) {
  const { locale, t: messages } = await getT();
  const user = await getStudioUser();
  if (user?.role !== 'ADMIN')
    return <p className="text-muted">{messages.studio.apiKeys.adminOnly}</p>;

  const t = messages.studio.system;
  const activityKinds = messages.studio.activity.kinds;
  const sp = await searchParams;
  const rawKind = (Array.isArray(sp.events) ? sp.events[0] : sp.events)?.toUpperCase();
  const eventKind: EventKind | undefined = EVENT_KINDS.find((k) => k === rawKind);
  const eventsRequested = parsePageParam(sp.eventsPage);
  const auditRequested = parsePageParam(sp.auditPage);

  const db = getDb();
  const now = new Date();
  const eventWhere = eventKind ? { kind: eventKind } : {};

  const [expiredSessions, expiredVerifications, expiredAttempts, eventTotal, auditTotal] =
    await Promise.all([
      db.session.count({ where: { expiresAt: { lt: now } } }),
      db.verification.count({ where: { expiresAt: { lt: now } } }),
      db.attempt.count({
        where: { status: 'OPEN', startedAt: { lt: new Date(now.getTime() - ATTEMPT_TTL_MS) } },
      }),
      db.courseEvent.count({ where: eventWhere }),
      countAudit(db),
    ]);

  const eventsPage = getPageInfo(eventsRequested, LOG_PAGE_SIZE, eventTotal);
  const auditPage = getPageInfo(auditRequested, LOG_PAGE_SIZE, auditTotal);

  const [courseEvents, auditEntries] = await Promise.all([
    db.courseEvent.findMany({
      where: eventWhere,
      orderBy: { createdAt: 'desc' },
      skip: eventsPage.skip,
      take: eventsPage.pageSize,
      select: {
        id: true,
        kind: true,
        note: true,
        createdAt: true,
        courseId: true,
        actor: { select: { name: true, email: true } },
        course: {
          select: { key: true, translations: { select: { locale: true, title: true } } },
        },
      },
    }),
    listAudit(db, { skip: auditPage.skip, take: auditPage.pageSize }),
  ]);

  // Cada lista conserva el estado de la otra al paginar o filtrar.
  const baseHref = routes.studio(locale, 'system');
  const hrefWith = (
    next: { events?: EventKind; eventsPage?: number; auditPage?: number },
    anchor: string,
  ) =>
    buildPageHref(
      baseHref,
      {
        events: next.events?.toLowerCase(),
        eventsPage: pageParam(next.eventsPage ?? 1),
        auditPage: pageParam(next.auditPage ?? 1),
      },
      anchor,
    );
  const eventsHref = (p: number) =>
    hrefWith({ events: eventKind, eventsPage: p, auditPage: auditPage.page }, SECTION.editorial);
  const auditHref = (p: number) =>
    hrefWith(
      { events: eventKind, eventsPage: eventsPage.page, auditPage: p },
      SECTION.audit,
    );
  const filterOptions = [
    { value: 'ALL', label: t.filterAllEvents, kind: undefined },
    ...EVENT_KINDS.map((kind) => ({ value: kind, label: activityKinds[kind], kind })),
  ].map(({ value, label, kind }) => ({
    value,
    label,
    // Cambiar el filtro vuelve a la primera página de la actividad.
    href: hrefWith({ events: kind, auditPage: auditPage.page }, SECTION.editorial),
  }));

  const services = getServicesStatus(process.env);
  const envReport = checkProductionEnv(process.env);

  const serviceItems = [
    {
      name: 'Email',
      ok: Boolean(services.emailTransport),
      detail: services.emailTransport ?? t.notConfigured,
    },
    {
      name: 'OAuth',
      ok: services.socialProviders.length > 0,
      detail: services.socialProviders.length
        ? services.socialProviders.join(', ')
        : t.notConfigured,
    },
    {
      name: 'Cloudflare R2',
      ok: services.r2,
      detail: services.r2 ? t.configured : t.notConfigured,
    },
    {
      name: 'Cloudflare Stream',
      ok: services.stream,
      detail: services.stream ? t.configured : t.notConfigured,
    },
    {
      name: 'Upstash Redis',
      ok: services.redis,
      detail: services.redis ? t.configured : t.notConfigured,
    },
    { name: 'MCLog', ok: services.mclog, detail: services.mclog ? t.configured : t.notConfigured },
    {
      name: 'IndexNow',
      ok: services.indexNow,
      detail: services.indexNow ? t.configured : t.notConfigured,
    },
    {
      name: 'Stripe',
      ok: services.stripe,
      detail: services.stripe ? t.configured : t.notConfigured,
    },
    {
      name: 'Code Runner',
      ok: services.codeRunner !== 'local-unsafe',
      detail: services.codeRunner,
    },
  ];

  const fmtDate = (date: Date) => date.toLocaleString(locale);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={messages.studio.nav.adminGroup} title={t.title} lead={t.lead} />

      <Panel collapsible id={SECTION.ops} title={t.opsTitle}>
        <SystemOperations
          pendingCleanup={{
            sessions: expiredSessions,
            verifications: expiredVerifications,
            attempts: expiredAttempts,
          }}
          labels={t}
        />
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel
          collapsible
          id={SECTION.editorial}
          title={t.editorialTitle}
          actions={
            <LinkSelect
              value={eventKind ?? 'ALL'}
              options={filterOptions}
              ariaLabel={t.filterAllEvents}
            />
          }
        >
          {!courseEvents.length ? (
            <p className="text-sm text-muted">{t.emptyLog}</p>
          ) : (
            <ol className="space-y-2.5 text-sm">
              {courseEvents.map((ev) => {
                const courseTitle =
                  (
                    ev.course.translations.find((tr) => tr.locale === locale) ??
                    ev.course.translations[0]
                  )?.title ?? ev.course.key;
                const actor = ev.actor
                  ? ev.actor.name || ev.actor.email
                  : messages.studio.someone;
                return (
                  <li key={ev.id} className="rounded-xl border border-line bg-paper/50 p-3">
                    <p>
                      <span className="font-semibold">{actor}</span> {activityKinds[ev.kind]}{' '}
                      <Link
                        href={routes.studio(locale, 'courses', ev.courseId)}
                        className="font-semibold text-sky-strong hover:underline"
                      >
                        {courseTitle}
                      </Link>
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{fmtDate(ev.createdAt)}</p>
                    {ev.note ? <p className="mt-1 text-xs text-ink-soft">{ev.note}</p> : null}
                  </li>
                );
              })}
            </ol>
          )}
          <Pagination
            info={eventsPage}
            hrefFor={eventsHref}
            labels={messages.studio.pagination}
            className="mt-4 border-t border-line pt-4"
          />
        </Panel>

        <Panel collapsible id={SECTION.audit} title={t.auditTitle}>
          {!auditEntries.length ? (
            <p className="text-sm text-muted">{t.emptyLog}</p>
          ) : (
            <ol className="space-y-2.5 text-sm">
              {auditEntries.map((log) => (
                <li key={log.id} className="rounded-xl border border-line bg-paper/50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold">
                      {log.action}
                    </code>
                    <span className="text-xs text-muted">{fmtDate(log.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm">{log.summary}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {log.actor ? log.actor.name || log.actor.email : messages.studio.someone}
                  </p>
                </li>
              ))}
            </ol>
          )}
          <Pagination
            info={auditPage}
            hrefFor={auditHref}
            labels={messages.studio.pagination}
            className="mt-4 border-t border-line pt-4"
          />
        </Panel>
      </div>

      <Panel
        collapsible
        id={SECTION.services}
        title={t.servicesTitle}
        description={t.servicesDesc}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {serviceItems.map((svc) => (
            <div key={svc.name} className="rounded-xl border border-line bg-paper/60 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{svc.name}</span>
                {svc.ok ? (
                  <CheckCircle2 className="size-4 text-sprout-strong" aria-hidden />
                ) : (
                  <TriangleAlert className="size-4 text-warn" aria-hidden />
                )}
              </div>
              <p className="mt-1 font-mono text-xs text-muted">{svc.detail}</p>
            </div>
          ))}
        </div>

        {envReport.errors.length ? (
          <div className="mt-4 rounded-xl border border-danger/30 bg-danger-soft/50 p-3 text-xs text-danger">
            <p className="font-bold">{t.envErrors}</p>
            <ul className="mt-1 space-y-0.5">
              {envReport.errors.map((err, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span>{err}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {envReport.warnings.length ? (
          <div className="mt-3 rounded-xl border border-warn/30 bg-warn-soft/50 p-3 text-xs text-warn">
            <p className="font-bold">{t.envWarnings}</p>
            <ul className="mt-1 space-y-0.5">
              {envReport.warnings.map((warn, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span>{warn}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
