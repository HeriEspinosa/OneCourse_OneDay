'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock, PartyPopper, ShieldCheck, Sprout } from 'lucide-react';
import type {
  CodeResult,
  CodeView,
  PracticeView,
  QuizResult,
  QuizView,
  SimulationResult,
  SimulationView,
} from '@one/practice';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@one/core';
import type { PracticePublicMeta } from '@one/db';
import {
  chooseOption,
  practiceStatus,
  startPractice,
  runCode,
  submitCode,
  submitQuiz,
} from '@/app/actions/practice';
import type { Messages } from '@/i18n';
import { routes } from '@/lib/routes';
import { useSession } from '@/lib/use-session';
import dynamic from 'next/dynamic';
import { Countdown } from './countdown';

// El formulario de valoración solo se descarga al terminar un curso.
const PlatformRatingForm = dynamic(() =>
  import('@/components/rating/platform-rating-form').then((m) => m.PlatformRatingForm),
);

// Cada reproductor se descarga solo cuando el estudiante empieza esa práctica.
const QuizPlayer = dynamic(() => import('./quiz-player').then((m) => m.QuizPlayer));
const CodePlayer = dynamic(() => import('./code-player').then((m) => m.CodePlayer));
const SimulationPlayer = dynamic(() =>
  import('./simulation-player').then((m) => m.SimulationPlayer),
);
import { useIntegrity } from './use-integrity';

type Labels = Messages['practice'];

interface Outcome {
  passed: boolean;
  score: number;
  remainingToday: number;
  firstPass: boolean;
  courseCompleted: boolean;
  /** Certificados ONE emitidos con esta aprobación. */
  certificates?: Array<{ code: string; kind: 'PATH' | 'SPECIALIZATION' }>;
  result: QuizResult | CodeResult | SimulationResult;
}

type State =
  | { kind: 'loading' }
  | { kind: 'anon' }
  | { kind: 'ready'; passed: boolean; bestScore: number; resume: boolean; remaining?: number }
  | { kind: 'blocked'; reason: string; retryAt: string; passed: boolean }
  | { kind: 'active'; attemptId: string; view: PracticeView }
  | { kind: 'done'; attemptId: string; view: PracticeView; outcome: Outcome }
  | { kind: 'error'; message: string; retryAt?: string };

interface Props {
  conceptId: string;
  locale: string;
  meta: PracticePublicMeta;
  labels: Labels;
  /** Textos de la valoración de la plataforma que se pide al terminar el curso. */
  ratingLabels: Messages['rating'];
  typeLabel: string;
  signInHref: string;
  next?: { href: string; label: string };
}

export function PracticePanel({
  conceptId,
  locale,
  meta,
  labels,
  ratingLabels,
  typeLabel,
  signInHref,
  next,
}: Props) {
  const session = useSession();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  const integrity = useIntegrity();

  const errorMessage = useCallback(
    (error: string) =>
      ({
        'daily-limit': labels.dailyLimit,
        cooldown: labels.cooldown,
        'too-fast': labels.tooFast,
        expired: labels.expired,
        'rate-limited': labels.rateLimited,
      })[error] ?? labels.error,
    [labels],
  );

  const refresh = useCallback(async () => {
    const res = await practiceStatus(conceptId, locale);
    if (!res.ok) {
      setState(
        res.error === 'unauthorized'
          ? { kind: 'anon' }
          : { kind: 'error', message: errorMessage(res.error) },
      );
      return;
    }
    const passed = res.progress?.status === 'PASSED';
    if (res.openAttemptId)
      setState({ kind: 'ready', passed, bestScore: res.progress?.bestScore ?? 0, resume: true });
    else if (!res.canStart.ok)
      setState({
        kind: 'blocked',
        reason: res.canStart.reason,
        retryAt: res.canStart.retryAt,
        passed,
      });
    else
      setState({
        kind: 'ready',
        passed,
        bestScore: res.progress?.bestScore ?? 0,
        resume: false,
        remaining: res.canStart.remainingToday + 1,
      });
  }, [conceptId, locale, errorMessage]);

  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) setState({ kind: 'anon' });
    else void refresh();
  }, [session.isPending, session.data, refresh]);

  const start = async () => {
    setBusy(true);
    const res = await startPractice(conceptId, locale);
    setBusy(false);
    if (!res.ok) {
      if (res.retryAt && (res.error === 'cooldown' || res.error === 'daily-limit'))
        setState({ kind: 'blocked', reason: res.error, retryAt: res.retryAt, passed: false });
      else setState({ kind: 'error', message: errorMessage(res.error), retryAt: res.retryAt });
      return;
    }
    setState({ kind: 'active', attemptId: res.attemptId, view: res.view });
  };

  const finish = (attemptId: string, view: PracticeView, outcome: Outcome) =>
    setState({ kind: 'done', attemptId, view, outcome });

  const pct = Math.round(meta.passThreshold * 100);

  return (
    <section aria-labelledby="execution" className="card overflow-hidden border-sprout/40">
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-sprout-soft/60 px-5 py-4">
        <span
          className="grid size-9 place-items-center rounded-full bg-sprout font-display text-lg font-extrabold text-[#0e0e10]"
          aria-hidden
        >
          E
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="execution" className="text-lg font-bold">
            {labels.title} · {meta.title ?? typeLabel}
          </h2>
          <p className="text-sm text-muted">{labels.lead}</p>
        </div>
        <span className="chip">{typeLabel}</span>
      </header>

      <div className="p-5">
        {state.kind === 'loading' ? (
          <div className="h-24 animate-pulse rounded-xl bg-paper" />
        ) : null}

        {state.kind === 'anon' ? (
          <div className="flex flex-col items-start gap-3">
            <p className="flex items-center gap-2 font-semibold">
              <Lock className="size-4" aria-hidden /> {labels.signInToPractice}
            </p>
            <p className="text-sm text-muted">
              {labels.threshold.replace('{pct}', String(pct))} · {labels.integrityNote}
            </p>
            <Link href={signInHref} className="btn btn-primary">
              {labels.signInCta}
            </Link>
          </div>
        ) : null}

        {state.kind === 'ready' ? (
          <div className="flex flex-col items-start gap-3">
            {state.passed ? (
              <p className="flex items-center gap-2 font-semibold text-sprout-strong">
                <CheckCircle2 className="size-5" aria-hidden /> {labels.conceptPassed} ·{' '}
                {labels.bestScore}: {Math.round(state.bestScore * 100)} %
              </p>
            ) : null}
            <p className="flex items-center gap-2 text-sm text-muted">
              <ShieldCheck className="size-4" aria-hidden />{' '}
              {labels.threshold.replace('{pct}', String(pct))} · {labels.integrityNote}
            </p>
            {state.remaining !== undefined ? (
              <p className="text-sm text-muted">
                {labels.attemptsLeft.replace('{n}', String(state.remaining))}
              </p>
            ) : null}
            <button type="button" className="btn btn-sun" onClick={start} disabled={busy}>
              <Sprout className="size-4" aria-hidden />{' '}
              {state.resume ? labels.resume : state.passed ? labels.retry : labels.start}
            </button>
          </div>
        ) : null}

        {state.kind === 'blocked' ? (
          <div className="space-y-2">
            {state.passed ? (
              <p className="font-semibold text-sprout-strong">{labels.conceptPassed}</p>
            ) : null}
            <p className="text-ink-soft">
              {state.reason === 'daily-limit' ? (
                labels.dailyLimit
              ) : (
                <Countdown until={state.retryAt} template={labels.cooldown} onDone={refresh} />
              )}
            </p>
          </div>
        ) : null}

        {state.kind === 'error' ? (
          <div className="space-y-3">
            <p className="text-danger">
              {state.retryAt ? (
                <Countdown until={state.retryAt} template={state.message} onDone={refresh} />
              ) : (
                state.message
              )}
            </p>
            <button type="button" className="btn btn-ghost" onClick={refresh}>
              {labels.retry}
            </button>
          </div>
        ) : null}

        {(state.kind === 'active' || state.kind === 'done') && (
          <ActivePractice
            key={state.attemptId}
            state={state}
            meta={meta}
            labels={labels}
            busy={busy}
            setBusy={setBusy}
            integrity={integrity}
            conceptId={conceptId}
            onError={(error, retryAt) =>
              setState({ kind: 'error', message: errorMessage(error), retryAt })
            }
            onFinish={finish}
          />
        )}

        {state.kind === 'done' ? (
          <div
            className={`mt-6 flex flex-wrap items-center gap-3 rounded-2xl p-4 ${state.outcome.passed ? 'bg-sprout-soft' : 'bg-paper'}`}
            aria-live="polite"
          >
            {state.outcome.courseCompleted ? (
              <PartyPopper className="size-6 text-sun-strong" aria-hidden />
            ) : null}
            <div className="flex-1">
              <p
                className={`font-display text-xl font-extrabold ${state.outcome.passed ? 'text-sprout-strong' : 'text-ink'}`}
              >
                {state.outcome.courseCompleted
                  ? labels.courseCompleted
                  : state.outcome.passed
                    ? labels.passed
                    : labels.failed}
              </p>
              <p className="text-sm text-muted">
                {labels.score}: {Math.round(state.outcome.score * 100)} % ·{' '}
                {labels.threshold.replace('{pct}', String(pct))} ·{' '}
                {labels.attemptsLeft.replace('{n}', String(state.outcome.remainingToday))}
              </p>
            </div>
            {state.outcome.passed && next ? (
              <Link href={next.href} className="btn btn-primary">
                {next.label} →
              </Link>
            ) : null}
            {!state.outcome.passed ? (
              <button type="button" className="btn btn-ghost" onClick={refresh}>
                {labels.retry}
              </button>
            ) : null}
            {state.outcome.certificates?.length ? (
              <div className="flex basis-full flex-wrap items-center gap-3 border-t border-sprout/30 pt-3">
                <Award className="size-6 text-sun-strong" aria-hidden />
                <p className="flex-1 font-display text-lg font-extrabold">
                  {labels.certificateEarned}
                </p>
                {state.outcome.certificates.map((c) => (
                  <Link
                    key={c.code}
                    href={routes.certificate(locale as Locale, c.code)}
                    className="btn btn-sun"
                  >
                    {labels.viewCertificate} · <span className="font-mono text-xs">{c.code}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Momento de mayor satisfacción: se pide valorar la plataforma al completar el curso. */}
        {state.kind === 'done' && state.outcome.courseCompleted ? (
          <section
            aria-labelledby={`rating-${conceptId}`}
            className="mt-4 rounded-2xl border border-line bg-card p-4"
          >
            <h3 id={`rating-${conceptId}`} className="mb-3 font-display text-lg font-bold">
              {ratingLabels.courseCompletedTitle}
            </h3>
            <PlatformRatingForm
              locale={isLocale(locale) ? locale : DEFAULT_LOCALE}
              source="COURSE_COMPLETED"
              labels={ratingLabels}
            />
          </section>
        ) : null}
      </div>
    </section>
  );
}

function ActivePractice({
  state,
  meta,
  labels,
  busy,
  setBusy,
  integrity,
  conceptId,
  onError,
  onFinish,
}: {
  state: Extract<State, { kind: 'active' | 'done' }>;
  meta: PracticePublicMeta;
  labels: Labels;
  busy: boolean;
  setBusy: (b: boolean) => void;
  integrity: ReturnType<typeof useIntegrity>;
  conceptId: string;
  onError: (error: string, retryAt?: string) => void;
  onFinish: (attemptId: string, view: PracticeView, outcome: Outcome) => void;
}) {
  const { attemptId, view } = state;
  const outcome = state.kind === 'done' ? state.outcome : undefined;

  if (view.kind === 'QUIZ') {
    return (
      <QuizPlayer
        view={view as QuizView}
        labels={labels}
        busy={busy}
        result={outcome?.result as QuizResult | undefined}
        onSubmit={async (responses) => {
          setBusy(true);
          const res = await submitQuiz(attemptId, responses, integrity.snapshot());
          setBusy(false);
          if (!res.ok) return onError(res.error, res.retryAt);
          onFinish(attemptId, view, res.outcome as Outcome);
        }}
      />
    );
  }

  if (view.kind === 'CODE') {
    return (
      <CodePlayer
        view={view as CodeView}
        storageKey={`one-code-${conceptId}`}
        strict={meta.strictMode}
        labels={labels}
        busy={busy}
        result={outcome?.result as CodeResult | undefined}
        integrity={integrity}
        onRunServer={async (code) => {
          const res = await runCode(attemptId, code);
          if (!res.ok) {
            onError(res.error, res.retryAt);
            return null;
          }
          return res.run;
        }}
        onSubmit={async (code) => {
          setBusy(true);
          const res = await submitCode(attemptId, code, integrity.snapshot());
          setBusy(false);
          if (!res.ok) return onError(res.error, res.retryAt);
          onFinish(attemptId, view, res.outcome as Outcome);
        }}
      />
    );
  }

  return (
    <SimulationPlayer
      initial={view as SimulationView}
      labels={labels}
      onChoose={async (choiceId) => {
        const res = await chooseOption(attemptId, choiceId, integrity.snapshot());
        if (!res.ok) {
          onError(res.error, res.retryAt);
          return null;
        }
        if (res.finished) {
          const done = res.outcome as Outcome;
          // Mostramos el final dentro del reproductor y el resumen en el panel.
          setTimeout(() => onFinish(attemptId, res.view, done), 0);
          return { view: res.view, finished: true, result: done.result as SimulationResult };
        }
        return { view: res.view, finished: false };
      }}
    />
  );
}
