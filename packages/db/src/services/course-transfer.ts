import { slugify, type Locale, type RelationType } from '@one/core';
import { TRANSACTION_MAX_WAIT_MS, type Db } from '../client';
import {
  savePracticeDraft,
  setCourseRelations,
  upsertCourseDraft,
  type CourseDraftInput,
} from './authoring';
import { catalogTags } from './publish';

/**
 * Transferencia, duplicación y borrado seguro de cursos y conceptos en Studio.
 * Reutiliza `upsertCourseDraft` para que la importación web y la CLI compartan exactamente el mismo modelo.
 */

export interface CourseBundle extends CourseDraftInput {
  relations: Array<{ type: RelationType; to: string }>;
}

export type ImportConflictMode = 'error' | 'overwrite' | 'copy';

export interface ImportBundleResult {
  ok: boolean;
  courseId?: string;
  key?: string;
  conflict?: boolean;
  missingTerms: string[];
  warnings: string[];
}

/** Exporta el borrador completo de un curso en formato portable (JSON/YAML). */
export async function exportCourseDraft(db: Db, courseId: string): Promise<CourseBundle | null> {
  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      translations: true,
      terms: { select: { term: { select: { key: true } } } },
      relationsFrom: { select: { type: true, to: { select: { key: true } } } },
      concepts: {
        orderBy: { order: 'asc' },
        include: { translations: true, practice: { include: { draft: true } } },
      },
    },
  });
  if (!course) return null;

  return {
    key: course.key,
    level: course.level,
    terms: course.terms.map((t) => t.term.key),
    relations: course.relationsFrom.map((r) => ({ type: r.type, to: r.to.key })),
    translations: Object.fromEntries(
      course.translations.map((t) => [
        t.locale as Locale,
        {
          title: t.title,
          slug: t.slug,
          summary: t.summary,
          outcomes: t.outcomes,
          seoTitle: t.seoTitle ?? undefined,
          seoDescription: t.seoDescription ?? undefined,
        },
      ]),
    ),
    concepts: course.concepts.map((c) => ({
      key: c.key,
      minutes: c.estimatedMinutes,
      translations: Object.fromEntries(
        c.translations.map((t) => [
          t.locale as Locale,
          {
            title: t.title,
            slug: t.slug,
            objective: t.objective,
            source: t.source,
            sourceFormat: t.sourceFormat,
          },
        ]),
      ),
      practice: c.practice?.draft?.authoring ?? undefined,
      practiceSource: c.practice?.draft?.source ?? undefined,
    })),
  };
}

function uniqueCopySuffix(): string {
  return Date.now().toString(36).slice(-5);
}

function makeCopyBundle(bundle: CourseBundle, suffix = uniqueCopySuffix()): CourseBundle {
  const nextKey = slugify(`${bundle.key}-copy-${suffix}`) || `${bundle.key}-${suffix}`;
  const translations: CourseBundle['translations'] = {};
  for (const [locale, t] of Object.entries(bundle.translations) as Array<
    [Locale, NonNullable<CourseBundle['translations'][Locale]>]
  >) {
    const label = locale === 'es' ? 'copia' : 'copy';
    translations[locale] = {
      ...t,
      title: `${t.title} (${label})`,
      slug: slugify(`${t.slug}-${label}-${suffix}`),
    };
  }
  return { ...bundle, key: nextKey, translations };
}

/**
 * Importa un paquete de curso como borrador.
 * Comprueba términos inexistentes y conflictos de clave antes de escribir nada.
 */
export async function importCourseBundle(
  db: Db,
  bundle: CourseBundle,
  options: { authorId?: string; onConflict: ImportConflictMode },
): Promise<ImportBundleResult> {
  const warnings: string[] = [];
  const uniqueTerms = [...new Set(bundle.terms)];
  const existingTerms = uniqueTerms.length
    ? await db.taxonomyTerm.findMany({ where: { key: { in: uniqueTerms } }, select: { key: true } })
    : [];
  const foundTermKeys = new Set(existingTerms.map((t) => t.key));
  const missingTerms = uniqueTerms.filter((k) => !foundTermKeys.has(k));
  if (missingTerms.length) {
    return { ok: false, missingTerms, warnings };
  }

  let effective = bundle;
  const existing = await db.course.findUnique({ where: { key: bundle.key }, select: { id: true } });
  if (existing) {
    if (options.onConflict === 'error') {
      return { ok: false, conflict: true, key: bundle.key, missingTerms: [], warnings };
    }
    if (options.onConflict === 'copy') {
      effective = makeCopyBundle(bundle);
    }
  }

  const courseId = await upsertCourseDraft(db, effective, options.authorId);

  if (effective.relations.length) {
    const targetKeys = [...new Set(effective.relations.map((r) => r.to))];
    const existingTargets = await db.course.findMany({
      where: { key: { in: targetKeys } },
      select: { key: true },
    });
    const foundTargets = new Set(existingTargets.map((t) => t.key));
    for (const key of targetKeys) {
      if (!foundTargets.has(key))
        warnings.push(`Relación omitida: el curso «${key}» no existe aún.`);
    }
    await setCourseRelations(db, effective.key, effective.relations);
  }

  return { ok: true, courseId, key: effective.key, missingTerms: [], warnings };
}

/** Duplica un curso completo como nuevo borrador (DRAFT) con clave y slugs propios. */
export async function duplicateCourse(
  db: Db,
  courseId: string,
  authorId?: string,
): Promise<{ courseId: string; key: string } | null> {
  const exported = await exportCourseDraft(db, courseId);
  if (!exported) return null;
  const copy = makeCopyBundle(exported);
  const res = await importCourseBundle(db, copy, { authorId, onConflict: 'copy' });
  if (!res.ok || !res.courseId || !res.key) return null;
  return { courseId: res.courseId, key: res.key };
}

/** Duplica un concepto dentro del mismo curso, justo después del original, conservando su práctica. */
export async function duplicateConcept(
  db: Db,
  conceptId: string,
): Promise<{ id: string; courseId: string } | null> {
  const source = await db.concept.findUnique({
    where: { id: conceptId },
    include: { translations: true, practice: { include: { draft: true } } },
  });
  if (!source) return null;

  const suffix = uniqueCopySuffix();
  const nextKey = slugify(`${source.key}-${suffix}`) || `${source.key}-${suffix}`;

  return db.$transaction(
    async (tx) => {
      const siblings = await tx.concept.findMany({
        where: { courseId: source.courseId },
        orderBy: { order: 'asc' },
        select: { id: true, order: true },
      });

      // Desplaza los conceptos posteriores para abrir espacio justo detrás del original.
      const insertAt = source.order + 1;
      for (const sibling of siblings) {
        if (sibling.order >= insertAt) {
          await tx.concept.update({
            where: { id: sibling.id },
            data: { order: sibling.order + 1 },
          });
        }
      }

      const created = await tx.concept.create({
        data: {
          courseId: source.courseId,
          key: nextKey,
          order: insertAt,
          estimatedMinutes: source.estimatedMinutes,
          translations: {
            create: source.translations.map((t) => {
              const label = t.locale === 'es' ? 'copia' : 'copy';
              return {
                locale: t.locale,
                title: `${t.title} (${label})`,
                slug: slugify(`${t.slug}-${label}-${suffix}`),
                objective: t.objective,
                source: t.source,
                sourceFormat: t.sourceFormat,
              };
            }),
          },
        },
        select: { id: true, courseId: true },
      });

      if (source.practice?.draft) {
        await savePracticeDraft(
          tx,
          created.id,
          source.practice.draft.authoring,
          source.practice.draft.source ?? undefined,
        );
      }

      return created;
    },
    { timeout: 30_000, maxWait: TRANSACTION_MAX_WAIT_MS },
  );
}

/**
 * Elimina un curso por completo (borrador, modelo publicado e índice de búsqueda).
 * Devuelve las etiquetas de caché que debe invalidar la aplicación web.
 */
export async function deleteCourse(
  db: Db,
  courseId: string,
): Promise<{ key: string; tags: string[] } | null> {
  const existing = await db.course.findUnique({
    where: { id: courseId },
    select: { id: true, key: true },
  });
  if (!existing) return null;

  await db.$transaction([
    db.publishedConcept.deleteMany({ where: { courseId } }),
    db.publishedCourse.deleteMany({ where: { courseId } }),
    db.searchDocument.deleteMany({
      where: {
        OR: [
          { type: 'COURSE', refId: courseId },
          { type: 'CONCEPT', parentId: courseId },
        ],
      },
    }),
    db.course.delete({ where: { id: courseId } }),
  ]);

  return {
    key: existing.key,
    tags: [catalogTags.all, catalogTags.course(courseId), catalogTags.graph, catalogTags.search],
  };
}
