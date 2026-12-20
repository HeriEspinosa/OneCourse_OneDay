'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Database, RefreshCw, Sparkles } from 'lucide-react';
import {
  reindexGraphAction,
  revalidateSiteCacheAction,
  runMaintenanceAction,
} from '@/app/actions/studio-admin';
import { fmt, type Messages } from '@/i18n';
import { useToast } from './toast';
import { Panel } from './ui';

export interface GlobalCourseEventRow {
  id: string;
  kind: 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED' | 'PUBLISHED' | 'UNPUBLISHED';
  note: string | null;
  createdAt: string;
  courseId: string;
  courseTitle: string;
  courseHref: string;
  actor: string;
}

export interface AuditRow {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  summary: string;
  actor: string;
  createdAt: string;
}

interface Props {
  locale: string;
  pendingCleanup: { sessions: number; verifications: number; attempts: number };
  events: GlobalCourseEventRow[];
  auditLogs: AuditRow[];
  labels: Messages['studio']['system'];
  activityKinds: Messages['studio']['activity']['kinds'];
}

/** Operaciones del sistema en un clic, actividad editorial global y bitácora administrativa. */
export function SystemPanel({
  locale,
  pendingCleanup,
  events,
  auditLogs,
  labels: t,
  activityKinds,
}: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [busy, setBusy] = useState<'cache' | 'reindex' | 'cleanup' | null>(null);
  const [eventFilter, setEventFilter] = useState<string>('ALL');

  const runCache = async () => {
    setBusy('cache');
    try {
      await revalidateSiteCacheAction();
      notify(t.revalidateOk, 'ok');
    } finally {
      setBusy(null);
    }
  };

  const runReindex = async () => {
    setBusy('reindex');
    try {
      await reindexGraphAction();
      notify(t.reindexOk, 'ok');
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const runCleanup = async () => {
    setBusy('cleanup');
    try {
      const res = await runMaintenanceAction();
      notify(
        fmt(t.maintenanceOk, {
          sessions: res.expiredSessions,
          verifications: res.expiredVerifications,
          attempts: res.expiredAttempts,
        }),
        'ok',
      );
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const filteredEvents =
    eventFilter === 'ALL' ? events : events.filter((ev) => ev.kind === eventFilter);

  return (
    <div className="space-y-6">
      <Panel title={t.opsTitle}>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-paper/60 p-4">
            <div>
              <p className="font-display font-bold">{t.revalidate}</p>
              <p className="mt-1 text-xs text-muted">{t.revalidateHint}</p>
            </div>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void runCache()}
              className="btn btn-ghost w-full !py-2 text-sm"
            >
              <RefreshCw className="size-4" aria-hidden /> {t.revalidate}
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-paper/60 p-4">
            <div>
              <p className="font-display font-bold">{t.reindex}</p>
              <p className="mt-1 text-xs text-muted">{t.reindexHint}</p>
            </div>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void runReindex()}
              className="btn btn-ghost w-full !py-2 text-sm"
            >
              <Database className="size-4" aria-hidden /> {t.reindex}
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-paper/60 p-4">
            <div>
              <p className="font-display font-bold">{t.maintenance}</p>
              <p className="mt-1 text-xs text-muted">{fmt(t.maintenanceHint, pendingCleanup)}</p>
            </div>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void runCleanup()}
              className="btn btn-primary w-full !py-2 text-sm"
            >
              <Sparkles className="size-4" aria-hidden /> {t.maintenance}
            </button>
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={t.editorialTitle}
          actions={
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="input !w-auto !py-1 text-xs"
            >
              <option value="ALL">{t.filterAllEvents}</option>
              {(
                ['SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'UNPUBLISHED'] as const
              ).map((k) => (
                <option key={k} value={k}>
                  {activityKinds[k]}
                </option>
              ))}
            </select>
          }
        >
          {!filteredEvents.length ? (
            <p className="text-sm text-muted">{t.emptyLog}</p>
          ) : (
            <ol className="max-h-96 space-y-2.5 overflow-y-auto pr-1 text-sm">
              {filteredEvents.map((ev) => (
                <li key={ev.id} className="rounded-xl border border-line bg-paper/50 p-3">
                  <p>
                    <span className="font-semibold">{ev.actor}</span> {activityKinds[ev.kind]}{' '}
                    <Link
                      href={ev.courseHref}
                      className="font-semibold text-sky-strong hover:underline"
                    >
                      {ev.courseTitle}
                    </Link>
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {new Date(ev.createdAt).toLocaleString(locale)}
                  </p>
                  {ev.note ? <p className="mt-1 text-xs text-ink-soft">{ev.note}</p> : null}
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel title={t.auditTitle}>
          {!auditLogs.length ? (
            <p className="text-sm text-muted">{t.emptyLog}</p>
          ) : (
            <ol className="max-h-96 space-y-2.5 overflow-y-auto pr-1 text-sm">
              {auditLogs.map((log) => (
                <li key={log.id} className="rounded-xl border border-line bg-paper/50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold">
                      {log.action}
                    </code>
                    <span className="text-xs text-muted">
                      {new Date(log.createdAt).toLocaleString(locale)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{log.summary}</p>
                  <p className="mt-0.5 text-xs text-muted">{log.actor}</p>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  );
}
