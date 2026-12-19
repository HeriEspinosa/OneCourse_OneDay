import type { Metadata } from 'next';
import { LOCALES } from '@one/core';
import { LegalPage } from '@/components/legal/legal-page';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { getLegalDocument } from '@/lib/site-content';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const content = await getLegalDocument('PRIVACY', locale);
  const title = content.kind === 'html' ? content.title : content.doc.title;
  const description = content.kind === 'html' ? content.lead : content.doc.lead;
  return pageMetadata({
    locale,
    title,
    description,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.privacy(l)])),
  });
}

export default async function Page() {
  const locale = await getLocale();
  const content = await getLegalDocument('PRIVACY', locale);
  return <LegalPage content={content} locale={locale} />;
}
