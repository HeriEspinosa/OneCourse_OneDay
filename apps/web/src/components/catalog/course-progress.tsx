'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { courseProgress } from '@/app/actions/practice';
import { useSession } from '@/lib/use-session';

interface Props {
  courseId: string;
  concepts: Array<{ id: string; href: string }>;
  labels: { start: string; continue: string; review: string; progress: string; completed: string };
}

/** Progreso personal sobre una página estática: se hidrata solo si hay sesión. */
export function CourseProgress({ courseId, concepts, labels }: Props) {
  const { data: session } = useSession();
  const [passed, setPassed] = useState<Set<string> | null>(null);

  useEffect(() => {
    if (!session) return;
    courseProgress(courseId).then((res) => {
      if (res.ok)
        setPassed(
          new Set(
            Object.entries(res.concepts)
              .filter(([, v]) => v.status === 'PASSED')
              .map(([id]) => id),
          ),
        );
    });
  }, [session, courseId]);

  // Marca en el temario los conceptos aprobados.
  useEffect(() => {
    if (!passed) return;
    for (const id of passed)
      document.querySelector(`[data-concept="${id}"]`)?.setAttribute('data-passed', 'true');
  }, [passed]);

  const next = concepts.find((c) => !passed?.has(c.id)) ?? concepts[0];
  const done = passed ? concepts.filter((c) => passed.has(c.id)).length : 0;
  const complete = passed !== null && done === concepts.length;
  const label = !passed || done === 0 ? labels.start : complete ? labels.review : labels.continue;

  return (
    <div className="flex flex-wrap items-center gap-4">
      {next ? (
        <Link href={next.href} className="btn btn-sun">
          {label} →
        </Link>
      ) : null}
      {passed ? (
        <div className="min-w-48 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            {complete ? <CheckCircle2 className="size-4 text-sprout-strong" aria-hidden /> : null}
            {complete
              ? labels.completed
              : labels.progress
                  .replace('{done}', String(done))
                  .replace('{total}', String(concepts.length))}
          </p>
          <div className="mt-1.5 flex gap-1" aria-hidden>
            {concepts.map((c) => (
              <span
                key={c.id}
                className={`h-1.5 flex-1 rounded-full ${passed.has(c.id) ? 'bg-sprout' : 'bg-line'}`}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
