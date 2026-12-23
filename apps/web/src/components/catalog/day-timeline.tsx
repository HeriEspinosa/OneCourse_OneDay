import Link from 'next/link';
import { Clock } from 'lucide-react';
import type { Locale } from '@one/core';
import type { CourseCard } from '@one/db';
import { fmt, formatMinutes, getMessages } from '@/i18n';
import { routes } from '@/lib/routes';

/** "Un día, un curso": la ruta como una línea de tiempo de días. */
export function DayTimeline({
  courses,
  locale,
  startDay = 1,
  headingLevel: Heading = 'h3',
}: {
  courses: CourseCard[];
  locale: Locale;
  startDay?: number;
  /** `h2` cuando la línea de tiempo va directamente bajo el título de la página. */
  headingLevel?: 'h2' | 'h3';
}) {
  const t = getMessages(locale);
  return (
    <ol className="relative space-y-4 before:absolute before:bottom-6 before:left-[1.4rem] before:top-6 before:w-px before:bg-line-strong">
      {courses.map((course, i) => (
        <li key={course.id} className="relative flex gap-5">
          <span className="z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 border-sun bg-paper font-display text-sm font-extrabold text-sun-strong">
            {startDay + i}
          </span>
          <Link href={routes.course(locale, course.slug)} className="card card-hover flex-1 p-5">
            <p className="eyebrow">{fmt(t.paths.day, { n: startDay + i })}</p>
            <Heading className="mt-1 text-xl font-bold">{course.title}</Heading>
            <p className="mt-1 text-sm text-muted">{course.summary}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-ink-soft">
              <Clock className="size-4" aria-hidden /> {formatMinutes(course.minutes, locale)} ·{' '}
              {course.conceptCount} {t.course.concepts}
            </p>
          </Link>
        </li>
      ))}
    </ol>
  );
}
