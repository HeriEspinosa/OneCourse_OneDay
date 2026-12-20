import { ONE_LAWS } from '@one/core';
import { fmt, type Messages } from '@/i18n';
import { ProgressMeter } from './ui';

interface Props {
  conceptCount: number;
  totalMinutes: number;
  termCount: number;
  bilingualCount: number;
  practiceCount: number;
  labels: Messages['studio']['course']['health'];
}

/**
 * Resumen visual de preparación del curso frente a las Leyes ONE.
 * Utiliza redacción propia con métricas claras para no duplicar los mensajes del ONE Check.
 */
export function CourseHealth({
  conceptCount,
  totalMinutes,
  termCount,
  bilingualCount,
  practiceCount,
  labels: t,
}: Props) {
  const conceptsOk = conceptCount >= ONE_LAWS.minConcepts && conceptCount <= ONE_LAWS.maxConcepts;
  const minutesOk = totalMinutes > 0 && totalMinutes <= ONE_LAWS.maxCourseMinutes;
  const termsOk = termCount >= 1;
  const bilingualOk = conceptCount > 0 && bilingualCount === conceptCount;
  const practicesOk = conceptCount > 0 && practiceCount === conceptCount;

  const items = [
    {
      label: fmt(t.concepts, { n: conceptCount }),
      value: Math.min(conceptCount, ONE_LAWS.maxConcepts),
      max: ONE_LAWS.minConcepts,
      tone:
        conceptCount > ONE_LAWS.maxConcepts
          ? ('danger' as const)
          : conceptsOk
            ? undefined
            : ('sun' as const),
      ok: conceptsOk,
    },
    {
      label: fmt(t.minutes, { n: totalMinutes }),
      value: Math.min(totalMinutes, ONE_LAWS.maxCourseMinutes),
      max: ONE_LAWS.maxCourseMinutes,
      tone:
        totalMinutes > ONE_LAWS.maxCourseMinutes
          ? ('danger' as const)
          : minutesOk
            ? ('sky' as const)
            : ('sun' as const),
      ok: minutesOk,
    },
    {
      label: fmt(t.terms, { n: termCount }),
      value: Math.min(termCount, 1),
      max: 1,
      tone: termsOk ? undefined : ('sun' as const),
      ok: termsOk,
    },
    {
      label: fmt(t.bilingual, { done: bilingualCount, total: conceptCount }),
      value: bilingualCount,
      max: Math.max(conceptCount, 1),
      tone: bilingualOk ? undefined : ('sky' as const),
      ok: bilingualOk,
    },
    {
      label: fmt(t.practices, { done: practiceCount, total: conceptCount }),
      value: practiceCount,
      max: Math.max(conceptCount, 1),
      tone: practicesOk ? undefined : ('sun' as const),
      ok: practicesOk,
    },
  ];

  return (
    <section aria-label={t.title} className="card p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((item) => (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={
                  item.ok ? 'font-semibold text-sprout-strong' : 'font-medium text-ink-soft'
                }
              >
                {item.label}
              </span>
            </div>
            <ProgressMeter value={item.value} max={item.max} label={item.label} tone={item.tone} />
          </div>
        ))}
      </div>
    </section>
  );
}
