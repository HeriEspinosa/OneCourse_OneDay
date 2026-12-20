import {
  IntersectionPage,
  intersectionMetadata,
  intersectionStaticParams,
} from '@/components/catalog/term-pages';
import { getLocale } from '@/i18n/server';

export const instant = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return intersectionStaticParams(params.locale);
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/professions/[slug]/[kind]/[term]'>) {
  const { slug, kind, term } = await params;
  return intersectionMetadata(await getLocale(), slug, kind, term);
}

export default async function Page({
  params,
}: PageProps<'/[locale]/professions/[slug]/[kind]/[term]'>) {
  const { slug, kind, term } = await params;
  return <IntersectionPage locale={await getLocale()} slug={slug} segment={kind} termSlug={term} />;
}
