'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, X } from 'lucide-react';
import type { QuizResult, QuizView } from '@one/practice';
import type { Messages } from '@/i18n';
import { InlineMd } from './inline-md';

type Labels = Messages['practice'];
type Value = string | string[] | boolean;

interface Props {
  view: QuizView;
  labels: Labels;
  result?: QuizResult;
  busy: boolean;
  onSubmit: (responses: Record<string, Value>) => void;
}

export function QuizPlayer({ view, labels, result, busy, onSubmit }: Props) {
  const [responses, setResponses] = useState<Record<string, Value>>(() =>
    Object.fromEntries(
      view.items.filter((i) => i.kind === 'order').map((i) => [i.ref, i.steps!.map((s) => s.id)]),
    ),
  );
  const set = (ref: string, value: Value) => setResponses((r) => ({ ...r, [ref]: value }));
  const byRef = useMemo(() => new Map(result?.items.map((i) => [i.ref, i]) ?? []), [result]);

  const answered = view.items.every((item) => {
    const v = responses[item.ref];
    if (item.kind === 'multiple') return Array.isArray(v) && v.length > 0;
    if (item.kind === 'truefalse') return typeof v === 'boolean';
    if (item.kind === 'order') return Array.isArray(v);
    return typeof v === 'string' && v.trim().length > 0;
  });

  const textOf = (item: QuizView['items'][number], id: string) =>
    (item.options ?? item.steps ?? []).find((o) => o.id === id)?.text ?? id;

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (answered && !busy && !result) onSubmit(responses);
      }}
    >
      {view.intro ? <p className="text-muted">{view.intro}</p> : null}
      <ol className="space-y-5">
        {view.items.map((item, index) => {
          const graded = byRef.get(item.ref);
          const value = responses[item.ref];
          const disabled = Boolean(result) || busy;
          return (
            <li
              key={item.ref}
              className={`rounded-2xl border p-5 ${graded ? (graded.correct ? 'border-sprout/50 bg-sprout-soft/50' : 'border-danger/40 bg-danger-soft/50') : 'border-line bg-paper'}`}
            >
              <fieldset disabled={disabled}>
                <legend className="w-full">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {labels.question
                      .replace('{n}', String(index + 1))
                      .replace('{total}', String(view.items.length))}
                  </span>
                  <span className="mt-1 block text-[1.05rem] font-semibold text-ink">
                    <InlineMd text={item.prompt} />
                  </span>
                </legend>

                <div className="mt-4">
                  {item.kind === 'single' || item.kind === 'multiple' ? (
                    <div className="grid gap-2">
                      {item.options!.map((opt) => {
                        const checked =
                          item.kind === 'single'
                            ? value === opt.id
                            : Array.isArray(value) && value.includes(opt.id);
                        return (
                          <label
                            key={opt.id}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${checked ? 'border-ink bg-card' : 'border-line bg-card hover:border-line-strong'}`}
                          >
                            <input
                              type={item.kind === 'single' ? 'radio' : 'checkbox'}
                              name={item.ref}
                              checked={checked}
                              onChange={() => {
                                if (item.kind === 'single') set(item.ref, opt.id);
                                else {
                                  const current = Array.isArray(value) ? value : [];
                                  set(
                                    item.ref,
                                    checked
                                      ? current.filter((v) => v !== opt.id)
                                      : [...current, opt.id],
                                  );
                                }
                              }}
                              className="size-4 accent-[var(--ink)]"
                            />
                            <InlineMd text={opt.text} />
                          </label>
                        );
                      })}
                    </div>
                  ) : null}

                  {item.kind === 'truefalse' ? (
                    <div className="flex gap-2" role="radiogroup">
                      {[true, false].map((v) => (
                        <button
                          key={String(v)}
                          type="button"
                          role="radio"
                          aria-checked={value === v}
                          onClick={() => set(item.ref, v)}
                          className={`btn ${value === v ? 'btn-primary' : 'btn-ghost'}`}
                        >
                          {v ? labels.true : labels.false}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {item.kind === 'order' && Array.isArray(value) ? (
                    <ol className="grid gap-2">
                      {value.map((id, pos) => (
                        <li
                          key={id}
                          className="flex items-center gap-3 rounded-xl border border-line bg-card px-3 py-2"
                        >
                          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sky-soft font-display text-sm font-bold text-sky-strong">
                            {pos + 1}
                          </span>
                          <span className="flex-1">
                            <InlineMd text={textOf(item, id)} />
                          </span>
                          <button
                            type="button"
                            aria-label={labels.moveUp}
                            disabled={pos === 0}
                            onClick={() => {
                              const next = [...value];
                              [next[pos - 1], next[pos]] = [next[pos]!, next[pos - 1]!];
                              set(item.ref, next);
                            }}
                            className="grid size-8 place-items-center rounded-lg hover:bg-paper disabled:opacity-30"
                          >
                            <ArrowUp className="size-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            aria-label={labels.moveDown}
                            disabled={pos === value.length - 1}
                            onClick={() => {
                              const next = [...value];
                              [next[pos + 1], next[pos]] = [next[pos]!, next[pos + 1]!];
                              set(item.ref, next);
                            }}
                            className="grid size-8 place-items-center rounded-lg hover:bg-paper disabled:opacity-30"
                          >
                            <ArrowDown className="size-4" aria-hidden />
                          </button>
                        </li>
                      ))}
                    </ol>
                  ) : null}

                  {item.kind === 'fill' || item.kind === 'numeric' ? (
                    <div className="flex max-w-sm items-center gap-2">
                      <label className="sr-only" htmlFor={`a-${item.ref}`}>
                        {labels.yourAnswer}
                      </label>
                      <input
                        id={`a-${item.ref}`}
                        className="input font-mono"
                        inputMode={item.kind === 'numeric' ? 'decimal' : 'text'}
                        autoComplete="off"
                        spellCheck={false}
                        placeholder={
                          item.kind === 'numeric'
                            ? labels.numericPlaceholder
                            : labels.fillPlaceholder
                        }
                        value={typeof value === 'string' ? value : ''}
                        onChange={(e) => set(item.ref, e.target.value)}
                      />
                      {item.unit ? (
                        <span className="text-sm font-semibold text-muted">{item.unit}</span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </fieldset>

              {graded ? (
                <div className="mt-4 space-y-1 text-sm">
                  <p
                    className={`inline-flex items-center gap-1.5 font-semibold ${graded.correct ? 'text-sprout-strong' : 'text-danger'}`}
                  >
                    {graded.correct ? (
                      <Check className="size-4" aria-hidden />
                    ) : (
                      <X className="size-4" aria-hidden />
                    )}
                    {graded.correct ? labels.correct : labels.incorrect}
                  </p>
                  {!graded.correct && graded.expected !== undefined ? (
                    <p className="text-ink-soft">
                      {labels.correctAnswer}:{' '}
                      <strong>
                        {typeof graded.expected === 'boolean'
                          ? graded.expected
                            ? labels.true
                            : labels.false
                          : Array.isArray(graded.expected)
                            ? graded.expected
                                .map((id) => textOf(item, id))
                                .join(item.kind === 'order' ? ' → ' : ', ')
                            : item.kind === 'single'
                              ? textOf(item, String(graded.expected))
                              : String(graded.expected)}
                      </strong>
                    </p>
                  ) : null}
                  {graded.explanation ? (
                    <p className="text-muted">
                      <InlineMd text={graded.explanation} />
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {!result ? (
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary" disabled={!answered || busy}>
            {busy ? labels.grading : labels.submit}
          </button>
          {!answered ? <span className="text-sm text-muted">{labels.answerAll}</span> : null}
        </div>
      ) : null}
    </form>
  );
}
