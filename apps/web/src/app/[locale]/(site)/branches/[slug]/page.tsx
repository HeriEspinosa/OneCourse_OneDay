import {
  TermDetailPage,
  termDetailMetadata,
  termStaticParams,
} from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export const instant = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return termStaticParams(params.locale, 'BRANCH');
}

export async function generateMetadata({ params }: PageProps<'/[locale]/branches/[slug]'>) {
  return termDetailMetadata(await getLocale(), 'BRANCH', (await params).slug);
}

export default async function Page({ params }: PageProps<'/[locale]/branches/[slug]'>) {
  return <TermDetailPage locale={await getLocale()} kind="BRANCH" slug={(await params).slug} />;
}
