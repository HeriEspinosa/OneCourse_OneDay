import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Clock, Layers } from 'lucide-react';
import type { Locale } from '@one/core';
import type { CourseCard as Card } from '@one/db';
import { OneCycle, cn } from '@one/ui';
import { formatMinutes, getMessages } from '@/i18n';
import { routes } from '@/lib/routes';

const KIND_ORDER = ['TECHNOLOGY', 'PROFESSION', 'SECTION', 'INDUSTRY', 'BRANCH'] as const;

export function CourseCard({
  course,
  locale,
  eyebrow,
  className,
  headingLevel: Heading = 'h3',
}: {
  course: Card;
  locale: Locale;
  eyebrow?: string;
  className?: string;
  /** `h2` cuando las tarjetas van directamente bajo el título de la página, para no saltar niveles. */
  headingLevel?: 'h2' | 'h3';
}) {
  const t = getMessages(locale);
  const tags = [...course.terms]
    .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
    .slice(0, 3);
  return (
    <article
      className={cn('card card-hover group relative flex flex-col overflow-hidden', className)}
    >
      {course.cover?.url ? (
        <div className="relative aspect-video w-full overflow-hidden border-b border-line bg-paper">
          <Image
            src={course.cover.url}
            alt={course.cover.alt ?? ''}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            unoptimized={
              course.cover.url.startsWith('/uploads/') ||
              (!course.cover.url.startsWith('/') &&
                !course.cover.url.includes('.r2.dev') &&
                !course.cover.url.includes('videodelivery.net'))
            }
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow">{eyebrow ?? t.course.level[course.level]}</span>
          <OneCycle />
        </div>
        <Heading className="mt-3 text-xl font-bold leading-snug">
          <Link
            href={routes.course(locale, course.slug)}
            className="after:absolute after:inset-0 after:rounded-[inherit]"
          >
            {course.title}
          </Link>
        </Heading>
        <p className="mt-2 line-clamp-3 text-[0.95rem] text-muted">{course.summary}</p>
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full bg-paper px-2.5 py-1 text-xs text-ink-soft"
              >
                {tag.name}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden />
              {formatMinutes(course.minutes, locale)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="size-4" aria-hidden />
              {course.conceptCount} {t.course.concepts}
            </span>
            <ArrowUpRight
              className="ml-auto size-5 text-ink transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export function CourseGrid({
  courses,
  locale,
  headingLevel,
}: {
  courses: Card[];
  locale: Locale;
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} locale={locale} headingLevel={headingLevel} />
      ))}
    </div>
  );
}
