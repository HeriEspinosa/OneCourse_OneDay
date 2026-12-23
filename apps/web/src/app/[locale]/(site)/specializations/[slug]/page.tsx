import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { LOCALES } from '@one/core';
import { getDb } from '@one/db';
import { Breadcrumbs, PageHero } from '@/components/catalog/bits';
import { DayTimeline } from '@/components/catalog/day-timeline';
import { CertificateCard } from '@/components/certification/certificate-card';
import { JsonLd } from '@/components/seo/json-ld';
import { fmt, formatMinutes, getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { getSpecialization } from '@/lib/data';
import { routes } from '@/lib/routes';
import { breadcrumbLd, pageMetadata } from '@/lib/seo';

export const instant = false;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const rows = await getDb().specializationTranslation.findMany({
    where: { locale: params.locale === 'en' ? 'en' : 'es' },
    select: { slug: true },
  });
  return rows.length ? rows.map((r) => ({ slug: r.slug })) : [{ slug: '__none__' }];
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/specializations/[slug]'>): Promise<Metadata> {
  const locale = await getLocale();
  const spec = await getSpecialization(locale, (await params).slug);
  if (!spec) return {};
  return pageMetadata({
    locale,
    // Algunas rutas y especializaciones comparten nombre: el tipo evita títulos duplicados.
    title:
      spec.seoTitle ?? fmt(getMessages(locale).specializations.metaTitle, { title: spec.title }),
    description: spec.seoDescription ?? spec.summary,
    paths: Object.fromEntries(
      LOCALES.flatMap((l) =>
        spec.alternates[l] ? [[l, routes.specialization(l, spec.alternates[l]!)]] : [],
      ),
    ),
  });
}

export default async function SpecializationPage({
  params,
}: PageProps<'/[locale]/specializations/[slug]'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
  const spec = await getSpecialization(locale, (await params).slug);
  if (!spec) notFound();
  const crumbs = [
    { name: t.nav.home, href: routes.home(locale) },
    { name: t.specializations.title, href: routes.specializations(locale) },
    { name: spec.title, href: routes.specialization(locale, spec.slug) },
  ];
  let day = 1;

  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero
        eyebrow={`${fmt(t.paths.days, { n: spec.courseCount })} · ${formatMinutes(spec.minutes, locale)}`}
        title={spec.title}
        lead={spec.summary}
      >
        <div className="mt-6">
          <Breadcrumbs items={crumbs} />
        </div>
      </PageHero>
      <div className="container-one grid gap-12 py-12 lg:grid-cols-[1fr_1.6fr]">
        <section>
          <h2 className="text-2xl font-bold">{t.specializations.outcomes}</h2>
          <ul className="mt-4 space-y-3">
            {spec.outcomes.map((o) => (
              <li key={o} className="flex gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-sprout" aria-hidden /> {o}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <CertificateCard kind="SPECIALIZATION" locale={locale} />
          </div>
        </section>
        <section className="space-y-10">
          <h2 className="text-2xl font-bold">{t.specializations.paths}</h2>
          {spec.paths.map((path) => {
            const startDay = day;
            day += path.courses.length;
            return (
              <div key={path.id}>
                <Link
                  href={routes.path(locale, path.slug)}
                  className="font-display text-xl font-bold hover:underline"
                >
                  {path.title} →
                </Link>
                <p className="mb-5 mt-1 text-muted">{path.summary}</p>
                <DayTimeline courses={path.courses} locale={locale} startDay={startDay} />
              </div>
            );
          })}
        </section>
      </div>
    </>
  );
}
