import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  INTERSECTION_KINDS,
  LOCALES,
  type IntersectionKind,
  type Locale,
  type TaxonomyKind,
} from '@one/core';
import { getDb, type IntersectionSummary } from '@one/db';
import { fmt, getMessages } from '@/i18n';
import { getIntersection, getTerm, listIntersections, listTerms } from '@/lib/data';
import { buildPageHref, getPageInfo, pageParam, parsePageParam } from '@/lib/pagination';
import { Pagination } from '@/components/shared/pagination';
import { routes, SEGMENTS, TERM_ROUTE } from '@/lib/routes';
import { breadcrumbLd, itemListLd, pageMetadata } from '@/lib/seo';
import { extendDescription } from '@/lib/seo-text';
import { JsonLd } from '../seo/json-ld';
import { Breadcrumbs, PageHero, PathCard, SectionTitle, TermChips } from './bits';
import { CourseGrid } from './course-card';

/** Páginas de faceta compartidas por ramas, secciones, profesiones, industrias y tecnologías. */

export function termListMetadata(locale: Locale, kind: TaxonomyKind): Metadata {
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: t.terms.plural[kind],
    description: extendDescription(t.terms.lead[kind], t.terms.metaContext),
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.terms(l, kind)])),
  });
}

/** Términos por página en los listados de faceta: 24 llenan la cuadrícula de 2 y 3 columnas. */
export const TERMS_PAGE_SIZE = 24;

const TERM_LIST_ID = 'term-list';

type SearchParamsPromise = Promise<Record<string, string | string[] | undefined>>;

/**
 * Listado paginado de una faceta (profesiones, tecnologías, industrias, ramas o secciones).
 *
 * Paso a paso (guion de video):
 * 1. La cabecera (título y descripción) se prerenderiza y aparece al instante.
 * 2. La cuadrícula lee la página de la URL (`?page=2`) dentro de `<Suspense>`, como exige Cache Components.
 * 3. Se muestran 24 términos por página, en el orden editorial definido en Studio.
 * 4. La barra inferior indica «Mostrando 25–48 de 60» y enlaza a cada página; una página
 *    inexistente (p. ej. `?page=99`) muestra la última.
 */
export async function TermListPage({
  locale,
  kind,
  searchParams,
}: {
  locale: Locale;
  kind: TaxonomyKind;
  searchParams: SearchParamsPromise;
}) {
  const t = getMessages(locale);
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: t.nav.home, href: routes.home(locale) },
          { name: t.terms.plural[kind], href: routes.terms(locale, kind) },
        ])}
      />
      <PageHero eyebrow={t.nav.explore} title={t.terms.plural[kind]} lead={t.terms.lead[kind]} />
      <div id={TERM_LIST_ID} className="container-one scroll-mt-20 py-12">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-card" aria-hidden />}>
          <TermGrid locale={locale} kind={kind} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function TermGrid({
  locale,
  kind,
  searchParams,
}: {
  locale: Locale;
  kind: TaxonomyKind;
  searchParams: SearchParamsPromise;
}) {
  const t = getMessages(locale);
  const [terms, all, sp] = await Promise.all([
    listTerms(locale, kind),
    kind === 'BRANCH' ? listTerms(locale, 'SECTION') : Promise.resolve([]),
    searchParams,
  ]);
  const info = getPageInfo(parsePageParam(sp.page), TERMS_PAGE_SIZE, terms.length);
  const visible = terms.slice(info.skip, info.skip + info.pageSize);
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((term) => (
          <li key={term.id}>
            <Link
              href={routes.term(locale, kind, term.slug)}
              className="card card-hover block h-full p-5"
            >
              <p className="eyebrow">{t.terms[kind]}</p>
              <h2 className="mt-2 text-xl font-bold">{term.name}</h2>
              {term.description ? (
                <p className="mt-2 text-sm text-muted">{term.description}</p>
              ) : null}
              <p className="mt-4 text-sm font-semibold text-ink-soft">
                {fmt(t.terms.courseCount, { n: term.courseCount })}
              </p>
              {kind === 'BRANCH' ? (
                <p className="mt-2 text-xs text-muted">
                  {all
                    .filter((s) => s.parentId === term.id)
                    .map((s) => s.name)
                    .join(' · ')}
                </p>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
      <Pagination
        info={info}
        hrefFor={(page) =>
          buildPageHref(routes.terms(locale, kind), { page: pageParam(page) }, TERM_LIST_ID)
        }
        labels={t.common.pagination}
        className="mt-8 border-t border-line pt-4"
      />
    </>
  );
}

export async function termStaticParams(locale: string, kind: TaxonomyKind) {
  const rows = await getDb().taxonomyTermTranslation.findMany({
    where: { kind, locale: locale === 'en' ? 'en' : 'es' },
    select: { slug: true },
  });
  return rows.length ? rows.map((r) => ({ slug: r.slug })) : [{ slug: '__none__' }];
}

export async function termDetailMetadata(
  locale: Locale,
  kind: TaxonomyKind,
  slug: string,
): Promise<Metadata> {
  const data = await getTerm(locale, kind, slug);
  if (!data) return {};
  const t = getMessages(locale);
  const { term } = data;
  return pageMetadata({
    locale,
    title: term.seoTitle ?? `${t.terms.courses} · ${term.name}`,
    description:
      term.seoDescription ??
      extendDescription(
        term.description || `${t.terms.lead[kind]} ${term.name}.`,
        t.terms.metaContext,
      ),
    paths: Object.fromEntries(
      LOCALES.flatMap((l) =>
        term.alternates[l] ? [[l, routes.term(l, kind, term.alternates[l]!)]] : [],
      ),
    ),
    noindex: term.courseCount === 0,
  });
}

export async function TermDetailPage({
  locale,
  kind,
  slug,
}: {
  locale: Locale;
  kind: TaxonomyKind;
  slug: string;
}) {
  const data = await getTerm(locale, kind, slug);
  if (!data) notFound();
  const t = getMessages(locale);
  const { term, parent, children, courses, related, paths } = data;
  const combos =
    kind === 'PROFESSION' || (INTERSECTION_KINDS as readonly string[]).includes(kind)
      ? await listIntersections(locale, term.id)
      : [];
  const crumbs = [
    { name: t.nav.home, href: routes.home(locale) },
    { name: t.terms.plural[kind], href: routes.terms(locale, kind) },
    ...(parent ? [{ name: parent.name, href: routes.term(locale, parent.kind, parent.slug) }] : []),
    { name: term.name, href: routes.term(locale, kind, term.slug) },
  ];

  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), itemListLd(locale, courses, term.name)]} />
      <PageHero eyebrow={t.terms[kind]} title={term.name} lead={term.description}>
        <div className="mt-6">
          <Breadcrumbs items={crumbs} />
        </div>
        {children.length ? (
          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold text-muted">{t.terms.children}</p>
            <TermChips terms={children} locale={locale} />
          </div>
        ) : null}
      </PageHero>

      <div className="container-one py-12">
        <SectionTitle
          title={`${t.terms.courses} · ${term.name}`}
          lead={fmt(t.terms.courseCount, { n: courses.length })}
        />
        {courses.length ? (
          <CourseGrid courses={courses} locale={locale} />
        ) : (
          <p className="text-muted">{t.terms.noCourses}</p>
        )}

        {paths.length ? (
          <section className="mt-16">
            <SectionTitle title={t.nav.paths} />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {paths.map((path) => (
                <PathCard key={path.id} path={path} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        <IntersectionLinks locale={locale} items={combos} from={kind} />

        {related.length ? (
          <section className="mt-16">
            <SectionTitle title={t.terms.related} />
            <TermChips terms={related} locale={locale} showKind />
          </section>
        ) : null}
      </div>
    </>
  );
}

// ─── Intersecciones profesión × faceta (páginas programáticas) ───────────────

const lowerFirst = (s: string) => s.charAt(0).toLocaleLowerCase() + s.slice(1);

/** Resuelve el segmento localizado (`tecnologias`, `industries`…) a la faceta que se combina. */
export function intersectionKind(locale: Locale, segment: string): IntersectionKind | null {
  return INTERSECTION_KINDS.find((kind) => SEGMENTS[TERM_ROUTE[kind]][locale] === segment) ?? null;
}

/** En español las secciones e industrias van en minúscula dentro de la frase; las tecnologías son nombres propios. */
const termInSentence = (locale: Locale, data: IntersectionSummary) =>
  locale === 'es' && data.term.kind !== 'TECHNOLOGY' ? lowerFirst(data.term.name) : data.term.name;

function intersectionTitle(locale: Locale, data: IntersectionSummary) {
  return fmt(getMessages(locale).terms.intersection[data.term.kind], {
    profession: data.profession.name,
    term: termInSentence(locale, data),
  });
}

const intersectionLead = (locale: Locale, data: IntersectionSummary) =>
  fmt(getMessages(locale).terms.intersectionLead, {
    n: data.courseCount,
    profession: lowerFirst(data.profession.name),
    term: termInSentence(locale, data),
  });

export async function intersectionStaticParams(locale: string) {
  const l: Locale = locale === 'en' ? 'en' : 'es';
  const list = await listIntersections(l);
  return list.length
    ? list.map((i) => ({
        slug: i.profession.slug,
        kind: SEGMENTS[TERM_ROUTE[i.term.kind]][l],
        term: i.term.slug,
      }))
    : [{ slug: '__none__', kind: '__none__', term: '__none__' }];
}

export async function intersectionMetadata(
  locale: Locale,
  slug: string,
  segment: string,
  termSlug: string,
): Promise<Metadata> {
  const kind = intersectionKind(locale, segment);
  const data = kind ? await getIntersection(locale, slug, kind, termSlug) : null;
  if (!data) return {};
  return pageMetadata({
    locale,
    title: intersectionTitle(locale, data),
    description: intersectionLead(locale, data),
    paths: Object.fromEntries(
      Object.entries(data.alternates).map(([l, a]) => [
        l,
        routes.intersection(l as Locale, a.profession, data.term.kind, a.term),
      ]),
    ),
  });
}

export async function IntersectionPage({
  locale,
  slug,
  segment,
  termSlug,
}: {
  locale: Locale;
  slug: string;
  segment: string;
  termSlug: string;
}) {
  const kind = intersectionKind(locale, segment);
  const data = kind ? await getIntersection(locale, slug, kind, termSlug) : null;
  if (!data) notFound();
  const t = getMessages(locale);
  const { profession, term } = data;
  const title = intersectionTitle(locale, data);
  const crumbs = [
    { name: t.nav.home, href: routes.home(locale) },
    { name: t.terms.plural.PROFESSION, href: routes.terms(locale, 'PROFESSION') },
    { name: profession.name, href: routes.term(locale, 'PROFESSION', profession.slug) },
    { name: term.name, href: routes.intersection(locale, profession.slug, term.kind, term.slug) },
  ];

  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), itemListLd(locale, data.courses, title)]} />
      <PageHero
        eyebrow={`${t.terms.PROFESSION} × ${t.terms[term.kind]}`}
        title={title}
        lead={intersectionLead(locale, data)}
      >
        <div className="mt-6">
          <Breadcrumbs items={crumbs} />
        </div>
      </PageHero>

      <div className="container-one py-12">
        <CourseGrid courses={data.courses} locale={locale} headingLevel="h2" />

        <section className="mt-16 grid gap-8 md:grid-cols-2">
          <div>
            <SectionTitle title={fmt(t.terms.moreFor, { profession: profession.name })} />
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link
                  href={routes.term(locale, 'PROFESSION', profession.slug)}
                  className="chip hover:border-ink"
                >
                  {fmt(t.terms.allFor, { profession: profession.name })} →
                </Link>
              </li>
              {data.siblings.map((s) => (
                <li key={s.term.id}>
                  <Link
                    href={routes.intersection(locale, profession.slug, s.term.kind, s.term.slug)}
                    className="chip hover:border-ink"
                  >
                    {s.term.name} · {fmt(t.terms.courseCount, { n: s.courseCount })}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionTitle title={fmt(t.terms.allAbout, { term: term.name })} />
            <Link
              href={routes.term(locale, term.kind, term.slug)}
              className="chip hover:border-ink"
            >
              {t.terms[term.kind]} · {term.name} ·{' '}
              {fmt(t.terms.courseCount, { n: term.courseCount })} →
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

/** Enlaces a las intersecciones donde participa un término (desde su página de faceta). */
function IntersectionLinks({
  locale,
  items,
  from,
}: {
  locale: Locale;
  items: IntersectionSummary[];
  from: TaxonomyKind;
}) {
  if (!items.length) return null;
  const t = getMessages(locale);
  return (
    <section className="mt-16">
      <SectionTitle title={t.terms.combos} />
      <ul className="flex flex-wrap gap-2">
        {items.map((i) => (
          <li key={`${i.profession.id}:${i.term.id}`}>
            <Link
              href={routes.intersection(locale, i.profession.slug, i.term.kind, i.term.slug)}
              className="chip hover:border-ink"
            >
              {from === 'PROFESSION' ? i.term.name : i.profession.name} ·{' '}
              {fmt(t.terms.courseCount, { n: i.courseCount })}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
