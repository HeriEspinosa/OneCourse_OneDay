import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LOCALES, type Locale, type TaxonomyKind } from '@one/core';
import { getDb } from '@one/db';
import { fmt, getMessages } from '@/i18n';
import { getTerm, listTerms } from '@/lib/data';
import { routes } from '@/lib/routes';
import { breadcrumbLd, itemListLd, pageMetadata } from '@/lib/seo';
import { JsonLd } from '../seo/json-ld';
import { Breadcrumbs, PageHero, PathCard, SectionTitle, TermChips } from './bits';
import { CourseGrid } from './course-card';

/** Páginas de faceta compartidas por ramas, secciones, profesiones, industrias y tecnologías. */

export function termListMetadata(locale: Locale, kind: TaxonomyKind): Metadata {
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: t.terms.plural[kind],
    description: t.terms.lead[kind],
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.terms(l, kind)])),
  });
}

export async function TermListPage({ locale, kind }: { locale: Locale; kind: TaxonomyKind }) {
  const t = getMessages(locale);
  const terms = await listTerms(locale, kind);
  const all = kind === 'BRANCH' ? await listTerms(locale, 'SECTION') : [];
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: t.nav.home, href: routes.home(locale) }, { name: t.terms.plural[kind], href: routes.terms(locale, kind) }])} />
      <PageHero eyebrow={t.nav.explore} title={t.terms.plural[kind]} lead={t.terms.lead[kind]} />
      <div className="container-one py-12">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {terms.map((term) => (
            <li key={term.id}>
              <Link href={routes.term(locale, kind, term.slug)} className="card card-hover block h-full p-5">
                <p className="eyebrow">{t.terms[kind]}</p>
                <h2 className="mt-2 text-xl font-bold">{term.name}</h2>
                {term.description ? <p className="mt-2 text-sm text-muted">{term.description}</p> : null}
                <p className="mt-4 text-sm font-semibold text-ink-soft">{fmt(t.terms.courseCount, { n: term.courseCount })}</p>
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
      </div>
    </>
  );
}

export async function termStaticParams(locale: string, kind: TaxonomyKind) {
  const rows = await getDb().taxonomyTermTranslation.findMany({ where: { kind, locale: locale === 'en' ? 'en' : 'es' }, select: { slug: true } });
  return rows.length ? rows.map((r) => ({ slug: r.slug })) : [{ slug: '__none__' }];
}

export async function termDetailMetadata(locale: Locale, kind: TaxonomyKind, slug: string): Promise<Metadata> {
  const data = await getTerm(locale, kind, slug);
  if (!data) return {};
  const t = getMessages(locale);
  const { term } = data;
  return pageMetadata({
    locale,
    title: term.seoTitle ?? `${t.terms.courses} · ${term.name}`,
    description: term.seoDescription ?? (term.description || `${t.terms.lead[kind]} ${term.name}.`),
    paths: Object.fromEntries(LOCALES.flatMap((l) => (term.alternates[l] ? [[l, routes.term(l, kind, term.alternates[l]!)]] : []))),
    noindex: term.courseCount === 0,
  });
}

export async function TermDetailPage({ locale, kind, slug }: { locale: Locale; kind: TaxonomyKind; slug: string }) {
  const data = await getTerm(locale, kind, slug);
  if (!data) notFound();
  const t = getMessages(locale);
  const { term, parent, children, courses, related, paths } = data;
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
        <SectionTitle title={`${t.terms.courses} · ${term.name}`} lead={fmt(t.terms.courseCount, { n: courses.length })} />
        {courses.length ? <CourseGrid courses={courses} locale={locale} /> : <p className="text-muted">{t.terms.noCourses}</p>}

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
