import type { Metadata } from 'next';
import { LOCALES } from '@one/core';
import { PageHero, PathCard } from '@/components/catalog/bits';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { listPaths } from '@/lib/data';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: t.paths.title,
    description: t.paths.lead,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.paths(l)])),
  });
}

export default async function PathsPage() {
  const locale = await getLocale();
  const t = getMessages(locale);
  const paths = await listPaths(locale);
  return (
    <>
      <PageHero eyebrow={t.one.laws[2]!.title} title={t.paths.title} lead={t.paths.lead} />
      <div className="container-one grid gap-4 py-12 md:grid-cols-2 lg:grid-cols-3">
        {paths.map((path) => (
          <PathCard key={path.id} path={path} locale={locale} />
        ))}
      </div>
    </>
  );
}
