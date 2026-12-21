import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarCheck, CheckCircle2, Clock, Code2, Layers, ListChecks, Split } from 'lucide-react';
import { LOCALES } from '@one/core';
import { OneCycle } from '@one/ui';
import { Breadcrumbs, PathCard, SectionTitle, TermChips } from '@/components/catalog/bits';
import { CourseProgress } from '@/components/catalog/course-progress';
import { NextSteps } from '@/components/catalog/recommendations';
import { JsonLd } from '@/components/seo/json-ld';
import { formatMinutes, getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { getCourse, pathsForCourse, publishedSlugs } from '@/lib/data';
import { routes } from '@/lib/routes';
import { breadcrumbLd, courseLd, pageMetadata } from '@/lib/seo';
import { absolute } from '@/lib/site';

const PRACTICE_ICON = { QUIZ: ListChecks, CODE: Code2, SIMULATION: Split } as const;

// Las páginas con slug se prerenderizan con generateStaticParams; un slug nuevo se renderiza una vez (ISR) y queda en caché.
export const instant = false;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const { courses } = await publishedSlugs(params.locale === 'en' ? 'en' : 'es');
  return courses.length ? courses.map((c) => ({ course: c.slug })) : [{ course: '__none__' }];
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/courses/[course]'>): Promise<Metadata> {
  const locale = await getLocale();
  const course = await getCourse(locale, (await params).course);
  if (!course) return {};
  const meta = pageMetadata({
    locale,
    title: course.seoTitle ?? course.title,
    description: course.seoDescription ?? course.summary,
    useSegmentOgImage: true,
    paths: Object.fromEntries(
      LOCALES.flatMap((l) =>
        course.alternates[l] ? [[l, routes.course(l, course.alternates[l]!)]] : [],
      ),
    ),
  });
  // Descubrimiento oEmbed: pegar la URL en un CMS genera el reproductor embebido.
  const oembed = `/api/oembed?url=${encodeURIComponent(absolute(routes.course(locale, course.slug)))}`;
  return {
    ...meta,
    alternates: { ...meta.alternates, types: { 'application/json+oembed': oembed } },
  };
}

export default async function CoursePage({ params }: PageProps<'/[locale]/courses/[course]'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
  const course = await getCourse(locale, (await params).course);
  if (!course) notFound();
  const paths = await pathsForCourse(locale, course.id);
  const branch = course.terms.find((term) => term.kind === 'BRANCH');
  const crumbs = [
    { name: t.nav.home, href: routes.home(locale) },
    ...(branch
      ? [{ name: branch.name, href: routes.term(locale, 'BRANCH', branch.slug) }]
      : [{ name: t.nav.courses, href: routes.courses(locale) }]),
    { name: course.title, href: routes.course(locale, course.slug) },
  ];

  return (
    <>
      <JsonLd data={[courseLd(course, locale), breadcrumbLd(crumbs)]} />
      <section className="sunrise border-b border-line">
        <div className="container-one py-10 sm:py-14">
          <Breadcrumbs items={crumbs} />
          <div
            className={
              course.cover?.url
                ? 'mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center'
                : 'mt-6'
            }
          >
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-wider text-paper">
                  <OneCycle className="[&>span]:size-4 [&>span]:text-[0.6rem]" /> {t.one.badge}
                </span>
                <span className="eyebrow">{t.course.level[course.level]}</span>
              </div>
              <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight sm:text-6xl">
                {course.title}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-muted sm:text-xl">{course.summary}</p>
              <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
                <div className="inline-flex items-center gap-1.5">
                  <dt className="sr-only">{t.course.duration}</dt>
                  <Clock className="size-4" aria-hidden />
                  <dd>{formatMinutes(course.minutes, locale)}</dd>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <dt className="sr-only">{t.course.concepts}</dt>
                  <Layers className="size-4" aria-hidden />
                  <dd>
                    {course.concepts.length} {t.course.concepts}
                  </dd>
                </div>
                <div className="inline-flex items-center gap-1.5 font-semibold text-sun-strong">
                  <CalendarCheck className="size-4" aria-hidden />
                  <dd>{t.course.oneDay}</dd>
                </div>
              </dl>
              <div className="mt-8">
                <CourseProgress
                  courseId={course.id}
                  concepts={course.concepts.map((c) => ({
                    id: c.id,
                    href: routes.concept(locale, course.slug, c.slug),
                  }))}
                  labels={{
                    start: t.course.start,
                    continue: t.course.continue,
                    review: t.course.review,
                    progress: t.course.progress,
                    completed: t.course.completed,
                  }}
                />
              </div>
              <div className="mt-8">
                <TermChips terms={course.terms} locale={locale} />
              </div>
            </div>
            {course.cover?.url ? (
              <figure className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-card shadow-one">
                <Image
                  src={course.cover.url}
                  alt={course.cover.alt || course.title}
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  unoptimized={
                    course.cover.url.startsWith('/uploads/') ||
                    (!course.cover.url.startsWith('/') &&
                      !course.cover.url.includes('.r2.dev') &&
                      !course.cover.url.includes('videodelivery.net'))
                  }
                  className="object-cover"
                />
              </figure>
            ) : null}
          </div>
        </div>
      </section>

      <div className="container-one">
        <div className="grid gap-10 py-12 lg:grid-cols-[1fr_1.4fr]">
          <section>
            <h2 className="text-2xl font-bold">{t.course.outcomes}</h2>
            <ul className="mt-5 space-y-3">
              {course.outcomes.map((outcome) => (
                <li key={outcome} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-sprout" aria-hidden />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
            <div className="card mt-8 p-5 text-sm">
              <p className="font-display font-bold">{t.method.title}</p>
              <p className="mt-1 text-muted">{t.one.tagline}</p>
              <Link
                href={routes.method(locale)}
                className="mt-3 inline-block font-semibold text-sun-strong hover:underline"
              >
                {t.home.ctaSecondary} →
              </Link>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold">{t.course.syllabus}</h2>
            <ol className="mt-5 space-y-3">
              {course.concepts.map((concept, i) => {
                const Icon = PRACTICE_ICON[concept.practiceType];
                return (
                  <li
                    key={concept.id}
                    data-concept={concept.id}
                    className="group card card-hover relative p-5 data-[passed=true]:border-sprout/50"
                  >
                    <div className="flex items-start gap-4">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong font-display font-extrabold group-data-[passed=true]:border-sprout group-data-[passed=true]:bg-sprout group-data-[passed=true]:text-[#0e0e10]">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold">
                          <Link
                            href={routes.concept(locale, course.slug, concept.slug)}
                            className="after:absolute after:inset-0"
                          >
                            {concept.title}
                          </Link>
                        </h3>
                        <p className="mt-1 text-sm text-muted">
                          <span className="font-semibold text-sun-strong">O · </span>
                          {concept.objective}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5" aria-hidden />{' '}
                            {formatMinutes(concept.minutes, locale)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-sprout-strong">
                            <Icon className="size-3.5" aria-hidden /> E ·{' '}
                            {t.course.practiceTypes[concept.practiceType]}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {paths.length ? (
          <section className="py-6">
            <SectionTitle title={t.course.inPaths} />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {paths.map((path) => (
                <PathCard key={path.id} path={path} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        <NextSteps locale={locale} courseId={course.id} />
      </div>
    </>
  );
}
