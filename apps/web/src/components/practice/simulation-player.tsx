'use client';

import { useState } from 'react';
import { Flag, MessageSquareQuote } from 'lucide-react';
import type { SimulationResult, SimulationView } from '@one/practice';
import type { Messages } from '@/i18n';
import { InlineMd } from './inline-md';

interface Props {
  initial: SimulationView;
  labels: Messages['practice'];
  onChoose: (
    choiceId: string,
  ) => Promise<{ view: SimulationView; finished: boolean; result?: SimulationResult } | null>;
}

interface Step {
  text: string;
  choice: string;
  consequence?: string;
}

/** Escenario ramificado: el servidor entrega un nodo cada vez y valida cada decisión. */
export function SimulationPlayer({ initial, labels, onChoose }: Props) {
  const [view, setView] = useState(initial);
  const [history, setHistory] = useState<Step[]>([]);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [busy, setBusy] = useState(false);

  const choose = async (id: string, text: string) => {
    setBusy(true);
    const next = await onChoose(id);
    setBusy(false);
    if (!next) return;
    setHistory((h) => [
      ...h,
      { text: view.node.text, choice: text, consequence: next.view.consequence },
    ]);
    setView(next.view);
    if (next.finished && next.result) setResult(next.result);
  };

  return (
    <div className="space-y-4">
      {initial.intro ? <p className="text-muted">{initial.intro}</p> : null}

      {history.map((step, i) => (
        <div key={i} className="space-y-2 rounded-2xl border border-line bg-paper p-4 text-sm">
          <p className="text-muted">
            <InlineMd text={step.text} />
          </p>
          <p className="font-semibold text-ink">→ {step.choice}</p>
          {step.consequence ? (
            <p className="flex gap-2 text-sky-strong">
              <MessageSquareQuote className="mt-0.5 size-4 shrink-0" aria-hidden />{' '}
              <InlineMd text={step.consequence} />
            </p>
          ) : null}
        </div>
      ))}

      {view.ending ? (
        <div
          className={`rounded-2xl border p-5 ${result && result.score >= 0.999 ? 'border-sprout/50 bg-sprout-soft' : 'border-line bg-card'}`}
        >
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
            <Flag className="size-4" aria-hidden /> {labels.endingReached}
          </p>
          <h4 className="mt-2 text-xl font-bold">{view.ending.title}</h4>
          {view.ending.text ? <p className="mt-2 text-ink-soft">{view.ending.text}</p> : null}
          {result?.competencies.length ? (
            <div className="mt-4">
              <p className="text-sm font-semibold">{labels.competencies}</p>
              <ul className="mt-2 space-y-2">
                {result.competencies.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 text-sm">
                    <span className="w-44 shrink-0 text-ink-soft">{c.label}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                      <span
                        className={`block h-full rounded-full ${c.value >= 0 ? 'bg-sprout' : 'bg-danger'}`}
                        style={{ width: `${Math.min(100, Math.abs(c.value) * 20)}%` }}
                      />
                    </span>
                    <span className="w-8 text-right font-mono">
                      {c.value > 0 ? `+${c.value}` : c.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="rounded-2xl border border-line-strong bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {labels.simulationStep.replace('{n}', String(view.step + 1))}
          </p>
          <p className="mt-2 text-[1.05rem] font-semibold text-ink">
            <InlineMd text={view.node.text} />
          </p>
          <div className="mt-4 grid gap-2">
            {view.node.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                disabled={busy}
                onClick={() => choose(choice.id, choice.text)}
                className="rounded-xl border border-line bg-paper px-4 py-3 text-left transition hover:border-ink disabled:opacity-60"
              >
                <InlineMd text={choice.text} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
