import type { Locale } from '@one/core';
import { getDb } from '@one/db';
import { PathsManager, type SequenceRecord } from '@/components/studio/paths-manager';
import type { SequenceOption } from '@/components/studio/sequence-builder';
import { PageHeader } from '@/components/studio/ui';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';

export const instant = false;

export default async function PathsStudio({ searchParams }: PageProps<'/[locale]/studio/paths'>) {
  const { locale, t: messages } = await getT();
  const t = messages.studio.paths;
  const query = await searchParams;
  const editingParam = typeof query.edit === 'string' ? query.edit : undefined;

  const db = getDb();
  const [paths, specs, courses] = await Promise.all([
    db.path.findMany({
      orderBy: { order: 'asc' },
      include: {
        translations: true,
        _count: { select: { certificates: true } },
        courses: {
          orderBy: { order: 'asc' },
          include: {
            course: { select: { key: true, concepts: { select: { estimatedMinutes: true } } } },
          },
        },
      },
    }),
    db.specialization.findMany({
      orderBy: { order: 'asc' },
      include: {
        translations: true,
        _count: { select: { certificates: true } },
        paths: { orderBy: { order: 'asc' }, include: { path: { select: { key: true } } } },
      },
    }),
    db.course.findMany({
      orderBy: { updatedAt: 'desc' },
      select: {
        key: true,
        status: true,
        translations: { select: { locale: true, title: true } },
        concepts: { select: { estimatedMinutes: true } },
      },
    }),
  ]);

  const titleOf = (translations: Array<{ locale: string; title: string }>, fallback: string) =>
    (translations.find((tr) => tr.locale === locale) ?? translations[0])?.title ?? fallback;

  const pickPathTr = (rows: (typeof paths)[number]['translations'], l: Locale) => {
    const tr = rows.find((x) => x.locale === l);
    return {
      title: tr?.title ?? '',
      slug: tr?.slug ?? '',
      summary: tr?.summary ?? '',
      outcomes: '',
      seoTitle: tr?.seoTitle ?? '',
      seoDescription: tr?.seoDescription ?? '',
    };
  };

  const pickSpecTr = (rows: (typeof specs)[number]['translations'], l: Locale) => {
    const tr = rows.find((x) => x.locale === l);
    return {
      title: tr?.title ?? '',
      slug: tr?.slug ?? '',
      summary: tr?.summary ?? '',
      outcomes: tr?.outcomes.join('\n') ?? '',
      seoTitle: tr?.seoTitle ?? '',
      seoDescription: tr?.seoDescription ?? '',
    };
  };

  const pathRecords: SequenceRecord[] = paths.map((p) => ({
    id: p.id,
    key: p.key,
    order: p.order,
    title: titleOf(p.translations, p.key),
    items: p.courses.map((c) => c.course.key),
    certificatesCount: p._count.certificates,
    translations: { es: pickPathTr(p.translations, 'es'), en: pickPathTr(p.translations, 'en') },
  }));

  const specRecords: SequenceRecord[] = specs.map((s) => ({
    id: s.id,
    key: s.key,
    order: s.order,
    title: titleOf(s.translations, s.key),
    items: s.paths.map((p) => p.path.key),
    certificatesCount: s._count.certificates,
    translations: { es: pickSpecTr(s.translations, 'es'), en: pickSpecTr(s.translations, 'en') },
  }));

  const courseOptions: SequenceOption[] = courses.map((c) => ({
    key: c.key,
    title: titleOf(c.translations, c.key),
    minutes: c.concepts.reduce((sum, x) => sum + Math.max(0, x.estimatedMinutes), 0),
    meta: messages.studio.status[c.status],
  }));

  const pathOptions: SequenceOption[] = paths.map((p) => ({
    key: p.key,
    title: titleOf(p.translations, p.key),
    minutes: p.courses.reduce(
      (sum, c) => sum + c.course.concepts.reduce((s, x) => s + Math.max(0, x.estimatedMinutes), 0),
      0,
    ),
    meta: `${p.courses.length} d`,
  }));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={messages.studio.home.eyebrow} title={t.title} lead={t.lead} />
      <PathsManager
        baseHref={routes.studio(locale, 'paths')}
        paths={pathRecords}
        specializations={specRecords}
        courseOptions={courseOptions}
        pathOptions={pathOptions}
        editingParam={editingParam}
        labels={t}
        common={messages.studio.common}
        paginationLabels={messages.studio.pagination}
      />
    </div>
  );
}
