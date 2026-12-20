import {
  TermDetailPage,
  termDetailMetadata,
  termStaticParams,
} from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export const instant = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return termStaticParams(params.locale, 'INDUSTRY');
}

export async function generateMetadata({ params }: PageProps<'/[locale]/industries/[slug]'>) {
  return termDetailMetadata(await getLocale(), 'INDUSTRY', (await params).slug);
}

export default async function Page({ params }: PageProps<'/[locale]/industries/[slug]'>) {
  return <TermDetailPage locale={await getLocale()} kind="INDUSTRY" slug={(await params).slug} />;
}
