import { CheckCircle2, CircleAlert, TriangleAlert } from 'lucide-react';
import { getDb, listAudit } from '@one/db';
import { ATTEMPT_TTL_MS } from '@one/practice';
import {
  SystemPanel,
  type AuditRow,
  type GlobalCourseEventRow,
} from '@/components/studio/system-panel';
import { PageHeader, Panel } from '@/components/studio/ui';
import { getT } from '@/i18n/server';
import { checkProductionEnv, getServicesStatus } from '@/lib/env-check';
import { routes } from '@/lib/routes';
import { getStudioUser } from '@/lib/studio-auth';

export const instant = false;

export default async function StudioSystemPage() {
  const { locale, t: messages } = await getT();
  const user = await getStudioUser();
  if (user?.role !== 'ADMIN')
    return <p className="text-muted">{messages.studio.apiKeys.adminOnly}</p>;

  const t = messages.studio.system;
  const db = getDb();
  const now = new Date();

  const [expiredSessions, expiredVerifications, expiredAttempts, courseEvents, auditEntries] =
    await Promise.all([
      db.session.count({ where: { expiresAt: { lt: now } } }),
      db.verification.count({ where: { expiresAt: { lt: now } } }),
      db.attempt.count({
        where: { status: 'OPEN', startedAt: { lt: new Date(now.getTime() - ATTEMPT_TTL_MS) } },
      }),
      db.courseEvent.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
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
      listAudit(db, { take: 50 }),
    ]);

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

  const eventRows: GlobalCourseEventRow[] = courseEvents.map((ev) => ({
    id: ev.id,
    kind: ev.kind,
    note: ev.note,
    createdAt: ev.createdAt.toISOString(),
    courseId: ev.courseId,
    courseTitle:
      (ev.course.translations.find((tr) => tr.locale === locale) ?? ev.course.translations[0])
        ?.title ?? ev.course.key,
    courseHref: routes.studio(locale, 'courses', ev.courseId),
    actor: ev.actor ? ev.actor.name || ev.actor.email : messages.studio.someone,
  }));

  const auditRows: AuditRow[] = auditEntries.map((entry) => ({
    id: entry.id,
    action: entry.action,
    targetType: entry.targetType,
    targetId: entry.targetId,
    summary: entry.summary,
    actor: entry.actor ? entry.actor.name || entry.actor.email : messages.studio.someone,
    createdAt: entry.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={messages.studio.nav.adminGroup} title={t.title} lead={t.lead} />

      <SystemPanel
        locale={locale}
        pendingCleanup={{
          sessions: expiredSessions,
          verifications: expiredVerifications,
          attempts: expiredAttempts,
        }}
        events={eventRows}
        auditLogs={auditRows}
        labels={t}
        activityKinds={messages.studio.activity.kinds}
      />

      <Panel title={t.servicesTitle} description={t.servicesDesc}>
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
