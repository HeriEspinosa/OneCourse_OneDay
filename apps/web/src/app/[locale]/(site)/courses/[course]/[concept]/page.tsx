import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock, Target } from 'lucide-react';
import { LOCALES } from '@one/core';
import { Breadcrumbs } from '@/components/catalog/bits';
import { ConceptTools } from '@/components/catalog/concept-tools';
import { NextSteps } from '@/components/catalog/recommendations';
import { Notion } from '@/components/notion/notion';
import { PracticePanel } from '@/components/practice/practice-panel';
import { JsonLd } from '@/components/seo/json-ld';
import { fmt, formatMinutes, getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { getConcept, getCourse, publishedSlugs } from '@/lib/data';
import { routes } from '@/lib/routes';
import { breadcrumbLd, conceptLd, pageMetadata } from '@/lib/seo';

// Las páginas con slug se prerenderizan con generateStaticParams; un slug nuevo se renderiza una vez (ISR) y queda en caché.
export const instant = false;
// La primera visita a un slug no generado espera la página completa en lugar de recibir antes el shell con
// estado 200: así un concepto inexistente responde 404 de verdad (con el shell sería un «soft 404»).
export const ensureStatic = 'navigation';

/**
 * Devuelve curso y concepto juntos: `course` lo genera la página del curso, no un layout, así que Next.js no
 * lo entrega aquí como parámetro y hay que incluirlo en cada resultado.
 */
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const { courses, concepts } = await publishedSlugs(params.locale === 'en' ? 'en' : 'es');
  const courseSlugs = new Map(courses.map((c) => [c.courseId, c.slug]));
  const list = concepts.flatMap((c) => {
    const course = courseSlugs.get(c.courseId);
    return course ? [{ course, concept: c.slug }] : [];
  });
  return list.length ? list : [{ course: '__none__', concept: '__none__' }];
}

async function load(params: PageProps<'/[locale]/courses/[course]/[concept]'>['params']) {
  const locale = await getLocale();
  const { course: courseSlug, concept: conceptSlug } = await params;
  const course = await getCourse(locale, courseSlug);
  const concept = course ? await getConcept(locale, course.id, conceptSlug) : null;
  return { locale, course, concept };
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/courses/[course]/[concept]'>): Promise<Metadata> {
  const { locale, course, concept } = await load(params);
  if (!course || !concept) return {};
  return pageMetadata({
    locale,
    title: concept.title,
    titleContext: [course.title],
    description: `${concept.objective} ${concept.notion.excerpt}`,
    type: 'article',
    paths: Object.fromEntries(
      LOCALES.flatMap((l) =>
        course.alternates[l] && concept.alternates[l]
          ? [[l, routes.concept(l, course.alternates[l]!, concept.alternates[l]!)]]
          : [],
      ),
    ),
  });
}

export default async function ConceptPage({
  params,
}: PageProps<'/[locale]/courses/[course]/[concept]'>) {
  const { locale, course, concept } = await load(params);
  if (!course || !concept) notFound();
  const t = getMessages(locale);
  const index = course.concepts.findIndex((c) => c.id === concept.id);
  const prev = course.concepts[index - 1];
  const next = course.concepts[index + 1];
  const crumbs = [
    { name: t.nav.home, href: routes.home(locale) },
    { name: course.title, href: routes.course(locale, course.slug) },
    { name: concept.title, href: routes.concept(locale, course.slug, concept.slug) },
  ];

  return (
    <>
      <JsonLd data={[...conceptLd(course, concept, locale), breadcrumbLd(crumbs)]} />
      <div className="container-one grid gap-10 py-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-12">
        {/* Riel del curso: cada concepto es un ciclo O·N·E */}
        <aside className="order-2 lg:order-1">
          <div className="lg:sticky lg:top-24">
            <Link
              href={routes.course(locale, course.slug)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden /> {t.concept.backToCourse}
            </Link>
            <p className="mt-4 font-display font-bold">{course.title}</p>
            <ol className="mt-3 space-y-1 border-l border-line">
              {course.concepts.map((c, i) => (
                <li key={c.id}>
                  <Link
                    href={routes.concept(locale, course.slug, c.slug)}
                    aria-current={c.id === concept.id ? 'page' : undefined}
                    className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-muted hover:text-ink aria-[current=page]:border-sun aria-[current=page]:font-semibold aria-[current=page]:text-ink"
                  >
                    {i + 1}. {c.title}
                  </Link>
                </li>
              ))}
            </ol>
            {concept.notion.headings.length > 1 ? (
              <nav aria-label={t.concept.onThisPage} className="mt-8 hidden lg:block">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  {t.concept.onThisPage}
                </p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {concept.notion.headings
                    .filter((h) => h.depth === 2)
                    .map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="text-muted hover:text-ink">
                          {h.text}
                        </a>
                      </li>
                    ))}
                </ul>
              </nav>
            ) : null}
          </div>
        </aside>

        <article className="order-1 min-w-0 lg:order-2">
          <Breadcrumbs items={crumbs} />
          <p className="mt-6 text-sm font-semibold text-muted">
            {fmt(t.concept.of, { n: index + 1, total: course.concepts.length })} ·{' '}
            <Clock className="inline size-3.5" aria-hidden />{' '}
            {formatMinutes(concept.minutes, locale)}
          </p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight sm:text-5xl">
            {concept.title}
          </h1>

          {/* O — Objetivo */}
          <section
            aria-label={t.concept.objective}
            className="mt-6 flex gap-4 rounded-2xl border border-sun/40 bg-sun-soft p-5"
          >
            <span
              className="grid size-9 shrink-0 place-items-center rounded-full bg-sun font-display text-lg font-extrabold text-[#0e0e10]"
              aria-hidden
            >
              O
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sun-strong">
                <Target className="size-3.5" aria-hidden /> {t.concept.objective} · {t.one.oHint}
              </p>
              <p className="mt-1 text-lg font-semibold text-ink">{concept.objective}</p>
            </div>
          </section>

          {/* N — Noción */}
          <section aria-label={t.concept.notion} className="mt-10">
            <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-strong">
              <span
                className="grid size-6 place-items-center rounded-full bg-sky text-[0.7rem] text-[#0e0e10]"
                aria-hidden
              >
                N
              </span>
              {t.concept.notion} · {fmt(t.concept.reading, { min: concept.notion.readingMinutes })}
            </p>
            <Notion hast={concept.notion.hast} />
          </section>

          {/* E — Ejecución */}
          <div className="defer-render mt-12">
            <PracticePanel
              conceptId={concept.id}
              locale={locale}
              meta={concept.practice}
              labels={t.practice}
              ratingLabels={t.rating}
              typeLabel={t.course.practiceTypes[concept.practice.type]}
              signInHref={routes.signIn(locale, routes.concept(locale, course.slug, concept.slug))}
              next={
                next
                  ? { href: routes.concept(locale, course.slug, next.slug), label: t.concept.next }
                  : undefined
              }
            />
          </div>

          <ConceptTools
            conceptId={concept.id}
            courseId={course.id}
            locale={locale}
            signInHref={routes.signIn(locale, routes.concept(locale, course.slug, concept.slug))}
          />

          <nav className="mt-10 grid gap-3 sm:grid-cols-2" aria-label={t.concept.next}>
            {prev ? (
              <Link
                href={routes.concept(locale, course.slug, prev.slug)}
                className="card card-hover p-4"
              >
                <span className="text-xs text-muted">← {t.concept.previous}</span>
                <span className="mt-1 block font-semibold">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={routes.concept(locale, course.slug, next.slug)}
                className="card card-hover p-4 text-right"
              >
                <span className="text-xs text-muted">{t.concept.next} →</span>
                <span className="mt-1 block font-semibold">{next.title}</span>
              </Link>
            ) : (
              <Link
                href={routes.course(locale, course.slug)}
                className="card card-hover p-4 text-right"
              >
                <span className="text-xs text-muted">{t.concept.finish}</span>
                <span className="mt-1 inline-flex items-center gap-1 font-semibold">
                  {course.title} <ArrowRight className="size-4" aria-hidden />
                </span>
              </Link>
            )}
          </nav>

          {!next ? <NextSteps locale={locale} courseId={course.id} /> : null}
        </article>
      </div>
    </>
  );
}
