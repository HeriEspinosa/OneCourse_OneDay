import type { Metadata } from 'next';
import Link from 'next/link';
import { Award } from 'lucide-react';
import { LOCALES } from '@one/core';
import { PageHero } from '@/components/catalog/bits';
import { JsonLd } from '@/components/seo/json-ld';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { listSpecializations } from '@/lib/data';
import { routes } from '@/lib/routes';
import { breadcrumbLd, linkListLd, pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: t.specializations.title,
    description: t.specializations.metaDescription,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.specializations(l)])),
  });
}

export default async function SpecializationsPage() {
  const locale = await getLocale();
  const t = getMessages(locale);
  const specs = await listSpecializations(locale);
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: t.nav.home, href: routes.home(locale) },
            { name: t.specializations.title, href: routes.specializations(locale) },
          ]),
          linkListLd(
            specs.map((spec) => ({
              name: spec.title,
              href: routes.specialization(locale, spec.slug),
            })),
            t.specializations.title,
          ),
        ]}
      />
      <PageHero
        eyebrow={t.nav.explore}
        title={t.specializations.title}
        lead={t.specializations.lead}
      />
      <ul className="container-one grid gap-4 py-12 md:grid-cols-2">
        {specs.map((spec) => (
          <li key={spec.id}>
            <Link
              href={routes.specialization(locale, spec.slug)}
              className="card card-hover block h-full p-6"
            >
              <Award className="size-6 text-sun-strong" aria-hidden />
              <h2 className="mt-3 text-2xl font-bold">{spec.title}</h2>
              <p className="mt-2 text-muted">{spec.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
