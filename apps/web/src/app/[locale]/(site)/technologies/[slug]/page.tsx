import {
  TermDetailPage,
  termDetailMetadata,
  termStaticParams,
} from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export const instant = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return termStaticParams(params.locale, 'TECHNOLOGY');
}

export async function generateMetadata({ params }: PageProps<'/[locale]/technologies/[slug]'>) {
  return termDetailMetadata(await getLocale(), 'TECHNOLOGY', (await params).slug);
}

export default async function Page({ params }: PageProps<'/[locale]/technologies/[slug]'>) {
  return <TermDetailPage locale={await getLocale()} kind="TECHNOLOGY" slug={(await params).slug} />;
}
