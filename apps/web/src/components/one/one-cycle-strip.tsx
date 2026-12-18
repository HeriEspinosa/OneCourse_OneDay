import type { Locale } from '@one/core';
import { getMessages } from '@/i18n';

const PHASE_CLASSES = ['one-phase-o', 'one-phase-n', 'one-phase-e'] as const;

/** El ciclo O·N·E explicado en tres bloques (home y Método ONE), sin estilos inline y con contraste AA. */
export function OneCycleStrip({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {t.method.cycle.map((phase, i) => {
        const phaseClass = PHASE_CLASSES[i] ?? 'one-phase-o';
        return (
          <li key={phase.letter} className={`card relative overflow-hidden p-6 ${phaseClass}`}>
            <span
              className="one-phase-badge grid size-12 place-items-center rounded-full font-display text-2xl font-extrabold"
              aria-hidden
            >
              {phase.letter}
            </span>
            <h3 className="mt-4 text-xl font-bold">{phase.title}</h3>
            <p className="mt-2 text-muted">{phase.text}</p>
            <span
              className="one-phase-watermark pointer-events-none absolute -right-6 -top-6 font-display text-[7rem] font-extrabold leading-none opacity-[0.07]"
              aria-hidden
            >
              {phase.letter}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
