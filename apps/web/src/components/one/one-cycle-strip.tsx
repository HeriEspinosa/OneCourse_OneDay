import type { Locale } from '@one/core';
import { getMessages } from '@/i18n';

const PHASES = [
  { letter: 'O', color: 'var(--sun)', soft: 'var(--sun-soft)' },
  { letter: 'N', color: 'var(--sky)', soft: 'var(--sky-soft)' },
  { letter: 'E', color: 'var(--sprout)', soft: 'var(--sprout-soft)' },
] as const;

/** El ciclo O·N·E explicado en tres bloques (home y Método ONE). */
export function OneCycleStrip({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {t.method.cycle.map((phase, i) => (
        <li key={phase.letter} className="card relative overflow-hidden p-6">
          <span
            className="grid size-12 place-items-center rounded-full font-display text-2xl font-extrabold"
            style={{ background: PHASES[i]!.color, color: '#0e0e10' }}
            aria-hidden
          >
            {phase.letter}
          </span>
          <h3 className="mt-4 text-xl font-bold">{phase.title}</h3>
          <p className="mt-2 text-muted">{phase.text}</p>
          <span
            className="pointer-events-none absolute -right-6 -top-6 font-display text-[7rem] font-extrabold leading-none opacity-[0.07]"
            style={{ color: PHASES[i]!.color }}
            aria-hidden
          >
            {phase.letter}
          </span>
        </li>
      ))}
    </ol>
  );
}
