import {
  TermDetailPage,
  termDetailMetadata,
  termStaticParams,
} from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export const instant = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return termStaticParams(params.locale, 'SECTION');
}

export async function generateMetadata({ params }: PageProps<'/[locale]/sections/[slug]'>) {
  return termDetailMetadata(await getLocale(), 'SECTION', (await params).slug);
}

export default async function Page({ params }: PageProps<'/[locale]/sections/[slug]'>) {
  return <TermDetailPage locale={await getLocale()} kind="SECTION" slug={(await params).slug} />;
}
