import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { LOCALES, type Locale } from '@one/core';
import { PageHero } from '@/components/catalog/bits';
import { HeroSearch } from '@/components/site/hero-search';
import { fmt, getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { search } from '@/lib/data';
import { hitHref } from '@/lib/links';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  // Las páginas de resultados no se indexan (contenido variable); el resto del sitio sí.
  return pageMetadata({
    locale,
    title: t.search.title,
    description: t.search.placeholder,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.search(l)])),
    noindex: true,
  });
}

async function Results({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: PageProps<'/[locale]/search'>['searchParams'];
}) {
  const t = getMessages(locale);
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? '';
  if (q.length < 2) return <p className="text-muted">{t.search.hint}</p>;
  const hits = await search(locale, q, 30);
  if (!hits.length) return <p className="text-muted">{fmt(t.search.empty, { q })}</p>;
  return (
    <>
      <h2 className="mb-4 text-xl font-bold">{fmt(t.search.results, { q })}</h2>
      <ul className="grid gap-3">
        {hits.map((hit) => (
          <li key={`${hit.type}-${hit.refId}`}>
            <Link
              href={hitHref(locale, hit)}
              className="card card-hover flex items-start gap-4 p-4"
            >
              <span className="mt-0.5 shrink-0 rounded-full bg-sun-soft px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-sun-strong">
                {t.search.types[hit.type]}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{hit.title}</span>
                {hit.summary ? (
                  <span className="mt-0.5 block text-sm text-muted">{hit.summary}</span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default async function SearchPage({ searchParams }: PageProps<'/[locale]/search'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
  return (
    <>
      <PageHero title={t.search.title}>
        <HeroSearch
          locale={locale}
          placeholder={t.search.placeholder}
          action={routes.search(locale)}
          label={t.nav.search}
        />
      </PageHero>
      <div className="container-one py-10">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-card" />}>
          <Results locale={locale} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
