import { TermListPage, termListMetadata } from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export async function generateMetadata() {
  return termListMetadata(await getLocale(), 'PROFESSION');
}

export default async function Page() {
  return <TermListPage locale={await getLocale()} kind="PROFESSION" />;
}
