import type { Locale } from '@one/core';
import type { Db } from './client';
import { upsertCourseDraft, type CourseDraftInput } from './services/authoring';

/**
 * Solo para tests de integración: copia el borrador de un curso semilla con otra clave,
 * otros slugs y, opcionalmente, otros términos de taxonomía.
 */
export async function cloneSeedCourse(db: Db, key: string, options: { suffix: string; terms?: string[] }): Promise<string> {
  const { suffix } = options;
  const seed = await db.course.findUniqueOrThrow({
    where: { key },
    include: { translations: true, terms: { include: { term: true } }, concepts: { orderBy: { order: 'asc' }, include: { translations: true, practice: { include: { draft: true } } } } },
  });
  const input: CourseDraftInput = {
    key: `${key}-${suffix}`,
    level: seed.level,
    terms: options.terms ?? seed.terms.map((t) => t.term.key),
    translations: Object.fromEntries(
      seed.translations.map((t) => [t.locale, { title: `${t.title} ${suffix}`, slug: `${t.slug}-${suffix}`, summary: t.summary, outcomes: t.outcomes, seoTitle: t.seoTitle ?? undefined }]),
    ),
    concepts: seed.concepts.map((c) => ({
      key: c.key,
      minutes: c.estimatedMinutes,
      translations: Object.fromEntries(c.translations.map((t) => [t.locale as Locale, { title: t.title, slug: t.slug, objective: t.objective, source: t.source }])),
      practice: c.practice?.draft?.authoring,
    })),
  };
  return upsertCourseDraft(db, input);
}
