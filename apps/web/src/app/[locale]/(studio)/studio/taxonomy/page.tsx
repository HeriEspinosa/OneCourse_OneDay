import type { Locale } from '@one/core';
import { getDb } from '@one/db';
import { TaxonomyManager, type TermManagerItem } from '@/components/studio/taxonomy-manager';
import { PageHeader } from '@/components/studio/ui';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';

export const instant = false;

export default async function TaxonomyStudio({
  searchParams,
}: PageProps<'/[locale]/studio/taxonomy'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
  const st = t.studio.taxonomy;
  const query = await searchParams;
  const editingId = typeof query.edit === 'string' ? query.edit : undefined;

  const terms = await getDb().taxonomyTerm.findMany({
    orderBy: [{ kind: 'asc' }, { order: 'asc' }],
    include: { translations: true, _count: { select: { courses: true } } },
  });

  const byId = new Map(terms.map((term) => [term.id, term]));
  const nameOf = (term: (typeof terms)[number]) =>
    (term.translations.find((x) => x.locale === locale) ?? term.translations[0])?.name ?? term.key;
  const pickTr = (term: (typeof terms)[number], l: Locale) => {
    const tr = term.translations.find((x) => x.locale === l);
    return {
      name: tr?.name ?? '',
      slug: tr?.slug ?? '',
      description: tr?.description ?? '',
      seoTitle: tr?.seoTitle ?? '',
      seoDescription: tr?.seoDescription ?? '',
    };
  };

  const items: TermManagerItem[] = terms.map((term) => {
    const parent = term.parentId ? byId.get(term.parentId) : undefined;
    return {
      id: term.id,
      key: term.key,
      kind: term.kind,
      parentId: term.parentId,
      parentKey: parent?.key ?? null,
      parentName: parent ? nameOf(parent) : null,
      order: term.order,
      icon: term.icon,
      courseCount: term._count.courses,
      displayName: nameOf(term),
      translations: { es: pickTr(term, 'es'), en: pickTr(term, 'en') },
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t.studio.home.eyebrow} title={st.title} lead={st.lead} />
      <TaxonomyManager
        baseHref={routes.studio(locale, 'taxonomy')}
        terms={items}
        editingId={editingId}
        labels={st}
        termLabels={t.terms}
        common={t.studio.common}
        paginationLabels={t.studio.pagination}
      />
    </div>
  );
}
