'use client';

import { useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';
import {
  advanceSimulation,
  createQuizVariant,
  gradeQuiz,
  gradeSimulation,
  redactQuizResult,
  renderQuizView,
  renderSimulationView,
  startSimulation,
  type QuizKey,
  type QuizResult,
  type QuizSpec,
  type SimulationKey,
  type SimulationSpec,
  type SimulationState,
} from '@one/practice';
import { QuizPlayer } from '@/components/practice/quiz-player';
import { SimulationPlayer } from '@/components/practice/simulation-player';
import { getMessages } from '@/i18n';
import type { Locale } from './model';

/**
 * Vista previa del autor: la práctica tal como la verá el estudiante, con una variante aleatoria.
 * Califica en el navegador porque son los datos del propio autor (el estudiante nunca recibe la key).
 */
export function PracticePreview({
  entry,
  locale,
  title,
  anotherVariant,
}: {
  entry: { spec: unknown; key: unknown };
  locale: Locale;
  title: string;
  anotherVariant: string;
}) {
  const [seed, setSeed] = useState(() => Math.random().toString(36).slice(2));
  const spec = entry.spec as QuizSpec | SimulationSpec;
  const labels = getMessages(locale).practice;

  return (
    <div className="rounded-2xl border border-dashed border-sprout bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-sprout-strong">
          {title}
        </span>
        <button
          type="button"
          className="chip ml-auto hover:border-ink"
          onClick={() => setSeed(Math.random().toString(36).slice(2))}
        >
          <Shuffle className="size-3.5" /> {anotherVariant}
        </button>
      </div>
      {spec.kind === 'QUIZ' ? (
        <QuizPreview
          key={seed}
          spec={spec}
          answerKey={entry.key as QuizKey}
          seed={seed}
          locale={locale}
          labels={labels}
        />
      ) : (
        <SimulationPreview
          key={seed}
          spec={spec as SimulationSpec}
          answerKey={entry.key as SimulationKey}
          seed={seed}
          labels={labels}
        />
      )}
    </div>
  );
}

function QuizPreview({
  spec,
  answerKey,
  seed,
  locale,
  labels,
}: {
  spec: QuizSpec;
  answerKey: QuizKey;
  seed: string;
  locale: Locale;
  labels: ReturnType<typeof getMessages>['practice'];
}) {
  const [variant] = useState(() => createQuizVariant(spec, seed));
  const [result, setResult] = useState<QuizResult | undefined>();
  const view = renderQuizView(spec, variant, locale);
  return (
    <>
      <QuizPlayer
        view={view}
        labels={labels}
        busy={false}
        result={result}
        onSubmit={(responses) =>
          setResult(redactQuizResult(gradeQuiz(answerKey, variant, responses), true))
        }
      />
      {result ? (
        <p className="mt-3 font-semibold">
          {labels.score}: {Math.round(result.score * 100)} % ({result.correct}/{result.total})
        </p>
      ) : null}
    </>
  );
}

function SimulationPreview({
  spec,
  answerKey,
  seed,
  labels,
}: {
  spec: SimulationSpec;
  answerKey: SimulationKey;
  seed: string;
  labels: ReturnType<typeof getMessages>['practice'];
}) {
  const state = useRef<SimulationState>(startSimulation(answerKey, seed));
  return (
    <SimulationPlayer
      initial={renderSimulationView(spec, answerKey, state.current)}
      labels={labels}
      onChoose={async (choiceId) => {
        const next = advanceSimulation(answerKey, state.current, choiceId);
        state.current = next.state;
        const view = renderSimulationView(spec, answerKey, next.state, next.consequence);
        return next.state.finished
          ? { view, finished: true, result: gradeSimulation(spec, answerKey, next.state) }
          : { view, finished: false };
      }}
    />
  );
}
