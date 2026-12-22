import { TermListPage, termListMetadata } from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export async function generateMetadata() {
  return termListMetadata(await getLocale(), 'INDUSTRY');
}

export default async function Page({ searchParams }: PageProps<'/[locale]/industries'>) {
  return <TermListPage locale={await getLocale()} kind="INDUSTRY" searchParams={searchParams} />;
}
