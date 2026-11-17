import type { Metadata } from 'next';
import { LOCALES } from '@one/core';
import { privacyPolicy } from '@/components/legal/legal-content';
import { LegalPage } from '@/components/legal/legal-page';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const doc = privacyPolicy(locale);
  return pageMetadata({ locale, title: doc.title, description: doc.lead, paths: Object.fromEntries(LOCALES.map((l) => [l, routes.privacy(l)])) });
}

export default async function Page() {
  const locale = await getLocale();
  return <LegalPage doc={privacyPolicy(locale)} locale={locale} />;
}
