import { TermListPage, termListMetadata } from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export async function generateMetadata() {
  return termListMetadata(await getLocale(), 'TECHNOLOGY');
}

export default async function Page({ searchParams }: PageProps<'/[locale]/technologies'>) {
  return <TermListPage locale={await getLocale()} kind="TECHNOLOGY" searchParams={searchParams} />;
}
