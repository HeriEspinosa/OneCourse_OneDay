import {
  TermDetailPage,
  termDetailMetadata,
  termStaticParams,
} from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export const instant = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return termStaticParams(params.locale, 'PROFESSION');
}

export async function generateMetadata({ params }: PageProps<'/[locale]/professions/[slug]'>) {
  return termDetailMetadata(await getLocale(), 'PROFESSION', (await params).slug);
}

export default async function Page({ params }: PageProps<'/[locale]/professions/[slug]'>) {
  return <TermDetailPage locale={await getLocale()} kind="PROFESSION" slug={(await params).slug} />;
}
