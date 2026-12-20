'use client';

import { useState } from 'react';
import {
  BadgeCheck,
  CircleAlert,
  MessageSquareWarning,
  Rocket,
  Send,
  TriangleAlert,
} from 'lucide-react';
import {
  checkCourse,
  publish,
  requestCourseChanges,
  submitReview,
  unpublish,
  type DescribedReport,
} from '@/app/actions/studio';
import { fmt, type Messages } from '@/i18n';

interface Props {
  courseId: string;
  locale: string;
  status: string;
  /** Hay una versión publicada en línea. */
  live: boolean;
  /** El borrador cambió desde la última publicación. */
  hasChanges: boolean;
  publicUrl?: string;
  /** Textos del panel en el idioma de la interfaz. */
  labels: Messages['studio']['publish'];
}

type Busy = 'check' | 'submit' | 'publish' | 'changes' | 'unpublish' | null;

/**
 * Publicación del equipo: editores y administradores publican directamente.
 * La revisión es opcional: «Enviar a revisión» pide una segunda mirada y cualquier miembro del equipo
 * puede aprobarla o pedir cambios. El ONE Check se ejecuta en cada paso: lo que incumple ONE no avanza.
 */
export function PublishPanel({
  courseId,
  locale,
  status,
  live,
  hasChanges,
  publicUrl,
  labels: t,
}: Props) {
  const category = (key: string) =>
    key in t.categories ? t.categories[key as keyof typeof t.categories] : key;
  const [report, setReport] = useState<DescribedReport | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState(false);
  const inReview = status === 'REVIEW';

  const run = async (kind: Exclude<Busy, null>, action: () => Promise<void>) => {
    setBusy(kind);
    setMessage(null);
    try {
      await action();
    } finally {
      setBusy(null);
    }
  };

  const check = () => run('check', async () => setReport(await checkCourse(courseId, locale)));

  const submit = () =>
    run('submit', async () => {
      const res = await submitReview(courseId, note, locale);
      if (!res.ok) return setMessage({ tone: 'error', text: t.alreadyInReview });
      setReport(res.report);
      if (res.submitted) {
        setNote('');
        setAsking(false);
      }
      setMessage(
        res.submitted
          ? { tone: 'ok', text: t.submitted }
          : { tone: 'error', text: t.submitBlocked },
      );
    });

  const publishNow = () =>
    run('publish', async () => {
      const res = await publish(courseId, locale, note);
      setReport(res.report);
      if (res.published) setNote('');
      setMessage(
        res.published
          ? { tone: 'ok', text: t.published }
          : { tone: 'error', text: t.publishBlocked },
      );
    });

  const askChanges = () =>
    run('changes', async () => {
      if (!note.trim()) return setMessage({ tone: 'error', text: t.noteRequired });
      const res = await requestCourseChanges(courseId, note);
      if (!res.ok) return setMessage({ tone: 'error', text: t.notInReview });
      setNote('');
      setMessage({ tone: 'ok', text: t.changesRequested });
    });

  const takeDown = () =>
    run('unpublish', async () => {
      if (!confirm(t.confirmUnpublish)) return;
      await unpublish(courseId);
    });

  const canSubmit = !inReview && (hasChanges || !live);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {live ? (
          <span className="chip border-sprout/50 bg-sprout-soft text-sprout-strong">{t.live}</span>
        ) : (
          <span className="chip">{t.notLive}</span>
        )}
        {live && hasChanges ? (
          <span className="chip border-sun/60 bg-sun-soft">{t.unpublishedChanges}</span>
        ) : null}
        {inReview ? <span className="text-muted">{t.pendingReview}</span> : null}
        {publicUrl ? (
          <a
            href={publicUrl}
            className="ml-auto font-semibold hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            {t.viewPublished}
          </a>
        ) : null}
      </div>

      {inReview || asking ? (
        <label className="block">
          <span className="text-sm font-semibold">
            {inReview ? t.noteForAuthor : t.noteForReviewer}
          </span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={2000}
            className="input mt-1"
            placeholder={inReview ? t.noteForAuthorPlaceholder : t.noteForReviewerPlaceholder}
          />
        </label>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ghost" onClick={check} disabled={busy !== null}>
          <BadgeCheck className="size-4" aria-hidden /> {busy === 'check' ? t.checking : t.runCheck}
        </button>

        {inReview ? (
          <>
            <button
              type="button"
              className="btn btn-sun"
              onClick={publishNow}
              disabled={busy !== null}
            >
              <Rocket className="size-4" aria-hidden />{' '}
              {busy === 'publish' ? t.publishing : t.approve}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={askChanges}
              disabled={busy !== null}
            >
              <MessageSquareWarning className="size-4" aria-hidden />{' '}
              {busy === 'changes' ? t.sending : t.requestChanges}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-sun"
              onClick={publishNow}
              disabled={busy !== null}
            >
              <Rocket className="size-4" aria-hidden />{' '}
              {busy === 'publish'
                ? t.publishing
                : !live
                  ? t.publish
                  : hasChanges
                    ? t.publishChanges
                    : t.republish}
            </button>
            {asking ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={submit}
                disabled={busy !== null}
              >
                <Send className="size-4" aria-hidden /> {busy === 'submit' ? t.sending : t.send}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setAsking(true)}
                disabled={busy !== null || !canSubmit}
                title={canSubmit ? t.submitHint : t.noChangesHint}
              >
                <Send className="size-4" aria-hidden /> {t.submitForReview}
              </button>
            )}
          </>
        )}

        {live ? (
          <button
            type="button"
            className="btn text-sm text-danger hover:bg-danger-soft"
            disabled={busy !== null}
            onClick={takeDown}
          >
            {t.unpublish}
          </button>
        ) : null}
      </div>

      {message ? (
        <p
          role="status"
          className={`text-sm font-semibold ${message.tone === 'ok' ? 'text-sprout-strong' : 'text-danger'}`}
        >
          {message.text}
        </p>
      ) : null}

      {report ? (
        <div
          className={`rounded-2xl border p-4 ${report.ok ? 'border-sprout/40 bg-sprout-soft/60' : 'border-danger/30 bg-danger-soft/50'}`}
        >
          <p className="font-display font-bold">
            {report.ok ? t.reportOk : fmt(t.reportErrors, { n: report.errors })} ·{' '}
            {fmt(t.reportTotals, { warnings: report.warnings, minutes: report.totalMinutes })}
          </p>
          {report.issues.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {report.issues.map((issue, i) => (
                <li key={i} className="flex gap-2">
                  {issue.severity === 'error' ? (
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
                  ) : (
                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                  )}
                  <span>
                    <span className="font-semibold">{category(issue.category)}</span>
                    {issue.concept || issue.locale ? (
                      <span className="text-muted">
                        {' '}
                        [{[issue.locale, issue.concept].filter(Boolean).join(' · ')}]
                      </span>
                    ) : null}
                    : {issue.message}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
