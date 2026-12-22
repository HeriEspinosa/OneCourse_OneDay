import { TermListPage, termListMetadata } from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export async function generateMetadata() {
  return termListMetadata(await getLocale(), 'SECTION');
}

export default async function Page({ searchParams }: PageProps<'/[locale]/sections'>) {
  return <TermListPage locale={await getLocale()} kind="SECTION" searchParams={searchParams} />;
}
