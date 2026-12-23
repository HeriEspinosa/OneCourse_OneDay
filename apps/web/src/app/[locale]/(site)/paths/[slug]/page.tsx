import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LOCALES } from '@one/core';
import { getDb } from '@one/db';
import { Breadcrumbs, PageHero } from '@/components/catalog/bits';
import { DayTimeline } from '@/components/catalog/day-timeline';
import { CertificateCard } from '@/components/certification/certificate-card';
import { JsonLd } from '@/components/seo/json-ld';
import { fmt, formatMinutes, getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { getPath } from '@/lib/data';
import { routes } from '@/lib/routes';
import { breadcrumbLd, itemListLd, pageMetadata } from '@/lib/seo';

export const instant = false;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const rows = await getDb().pathTranslation.findMany({
    where: { locale: params.locale === 'en' ? 'en' : 'es' },
    select: { slug: true },
  });
  return rows.length ? rows.map((r) => ({ slug: r.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/paths/[slug]'>): Promise<Metadata> {
  const locale = await getLocale();
  const path = await getPath(locale, (await params).slug);
  if (!path) return {};
  return pageMetadata({
    locale,
    title: path.seoTitle ?? path.title,
    description: path.seoDescription ?? path.summary,
    paths: Object.fromEntries(
      LOCALES.flatMap((l) =>
        path.alternates[l] ? [[l, routes.path(l, path.alternates[l]!)]] : [],
      ),
    ),
  });
}

export default async function PathPage({ params }: PageProps<'/[locale]/paths/[slug]'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
  const path = await getPath(locale, (await params).slug);
  if (!path) notFound();
  const crumbs = [
    { name: t.nav.home, href: routes.home(locale) },
    { name: t.paths.title, href: routes.paths(locale) },
    { name: path.title, href: routes.path(locale, path.slug) },
  ];
  const first = path.courses[0];

  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), itemListLd(locale, path.courses, path.title)]} />
      <PageHero
        eyebrow={`${fmt(t.paths.days, { n: path.courseCount })} · ${formatMinutes(path.minutes, locale)}`}
        title={path.title}
        lead={path.summary}
      >
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Breadcrumbs items={crumbs} />
        </div>
        {first ? (
          <Link href={routes.course(locale, first.slug)} className="btn btn-sun mt-6">
            {t.paths.startPath} →
          </Link>
        ) : null}
      </PageHero>
      <div className="container-one grid gap-12 py-12 lg:grid-cols-[1.6fr_1fr]">
        <DayTimeline courses={path.courses} locale={locale} headingLevel="h2" />
        <aside className="space-y-8">
          <CertificateCard kind="PATH" locale={locale} />
          {path.specializations.length ? (
            <div>
              <h2 className="font-display text-lg font-bold">{t.paths.inSpecializations}</h2>
              <ul className="mt-3 space-y-2">
                {path.specializations.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={routes.specialization(locale, s.slug)}
                      className="card card-hover block p-4 font-semibold"
                    >
                      {s.title} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </>
  );
}
