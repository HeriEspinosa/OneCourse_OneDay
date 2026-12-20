import type { CodeSpec, CodeView } from './code/schema';
import type { PracticeKey, PracticeSpec } from './practice';
import {
  createQuizVariant,
  renderQuizView,
  type QuizSpec,
  type QuizVariant,
  type QuizView,
} from './quiz';
import {
  renderSimulationView,
  startSimulation,
  type SimulationKey,
  type SimulationSpec,
  type SimulationState,
  type SimulationView,
} from './simulation';

/** Estado privado del intento (Attempt.variant). Nunca sale del servidor. */
export type AttemptVariant = QuizVariant | { kind: 'CODE' } | SimulationState;

/** Vista pública del intento (lo único que viaja al navegador). */
export type PracticeView = QuizView | CodeView | SimulationView;

export function beginAttempt(
  spec: PracticeSpec,
  key: PracticeKey,
  seed: string,
  locale: string,
): { variant: AttemptVariant; view: PracticeView } {
  switch (spec.kind) {
    case 'QUIZ': {
      const variant = createQuizVariant(spec as QuizSpec, seed);
      return { variant, view: renderQuizView(spec as QuizSpec, variant, locale) };
    }
    case 'CODE':
      return { variant: { kind: 'CODE' }, view: spec as CodeSpec };
    case 'SIMULATION': {
      const state = startSimulation(key as SimulationKey, seed);
      return {
        variant: state,
        view: renderSimulationView(spec as SimulationSpec, key as SimulationKey, state),
      };
    }
  }
}

/** Reconstruye la vista de un intento abierto (p. ej. tras recargar la página). */
export function resumeView(
  spec: PracticeSpec,
  key: PracticeKey,
  variant: AttemptVariant,
  locale: string,
): PracticeView {
  switch (spec.kind) {
    case 'QUIZ':
      return renderQuizView(spec as QuizSpec, variant as QuizVariant, locale);
    case 'CODE':
      return spec as CodeSpec;
    case 'SIMULATION':
      return renderSimulationView(
        spec as SimulationSpec,
        key as SimulationKey,
        variant as SimulationState,
      );
  }
}
