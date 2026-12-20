import {
  mapWithConcurrency,
  type CourseLevel,
  type Locale,
  type RelationType,
  type TaxonomyKind,
} from '@one/core';
import { compilePractice } from '@one/practice';
import { TRANSACTION_MAX_WAIT_MS, writeConcurrency, type Db } from '../client';
import type { Prisma } from '../generated/prisma/client';
import { hasUnpublishedChanges } from './editorial';

/** Escritura del BORRADOR. Usado por la CLI (contenido como código) y por Studio. */

type Localized<T> = Partial<Record<Locale, T>>;

export interface TermInput {
  key: string;
  kind: TaxonomyKind;
  parent?: string;
  order?: number;
  icon?: string;
  translations: Localized<{
    name: string;
    slug: string;
    description?: string;
    seoTitle?: string;
    seoDescription?: string;
  }>;
}

export interface CourseDraftInput {
  key: string;
  level: CourseLevel;
  terms: string[];
  translations: Localized<{
    title: string;
    slug: string;
    summary: string;
    outcomes?: string[];
    seoTitle?: string;
    seoDescription?: string;
  }>;
  concepts: Array<{
    key: string;
    minutes: number;
    translations: Localized<{
      title: string;
      slug: string;
      objective: string;
      source: string;
      sourceFormat?: 'MARKDOWN' | 'HTML' | 'PDF';
    }>;
    /** Autoría completa de la práctica (formato `practice.yaml`). */
    practice?: unknown;
    /** Texto YAML original de la práctica (opcional). */
    practiceSource?: string;
  }>;
}

export interface SequenceInput {
  key: string;
  order?: number;
  /** Claves de cursos (rutas) o de rutas (especializaciones), en orden. */
  items: string[];
  translations: Localized<{
    title: string;
    slug: string;
    summary?: string;
    outcomes?: string[];
    seoTitle?: string;
    seoDescription?: string;
  }>;
}

const entries = <T>(value: Localized<T>) => Object.entries(value) as Array<[Locale, T]>;

export async function upsertTerms(db: Db, terms: TermInput[]): Promise<Map<string, string>> {
  const ids = new Map<string, string>();
  // Dos pasadas: primero los nodos, después la jerarquía (el padre puede venir después).
  // Cada término es independiente: se escriben en paralelo (limitado al pool) para no pagar
  // la latencia de red de la base de datos una consulta detrás de otra.
  await mapWithConcurrency(terms, writeConcurrency(), async (term, index) => {
    const row = await db.taxonomyTerm.upsert({
      where: { key: term.key },
      create: { key: term.key, kind: term.kind, order: term.order ?? index, icon: term.icon },
      update: { kind: term.kind, order: term.order ?? index, icon: term.icon },
    });
    ids.set(term.key, row.id);
    for (const [locale, t] of entries(term.translations)) {
      const data = {
        kind: term.kind,
        name: t.name,
        slug: t.slug,
        description: t.description ?? '',
        seoTitle: t.seoTitle,
        seoDescription: t.seoDescription,
      };
      await db.taxonomyTermTranslation.upsert({
        where: { termId_locale: { termId: row.id, locale } },
        create: { termId: row.id, locale, ...data },
        update: data,
      });
    }
  });
  await mapWithConcurrency(terms, writeConcurrency(), async (term) => {
    const parentId = term.parent
      ? (ids.get(term.parent) ??
        (await db.taxonomyTerm.findUnique({ where: { key: term.parent } }))?.id)
      : null;
    await db.taxonomyTerm.update({
      where: { key: term.key },
      data: { parentId: parentId ?? null },
    });
  });
  return ids;
}

/** Crea o actualiza el borrador de un curso completo. No publica. */
export async function upsertCourseDraft(
  db: Db,
  input: CourseDraftInput,
  authorId?: string,
): Promise<string> {
  const termRows = await db.taxonomyTerm.findMany({
    where: { key: { in: input.terms } },
    select: { id: true, key: true },
  });
  const missing = input.terms.filter((k) => !termRows.some((t) => t.key === k));
  if (missing.length) throw new Error(`Términos de taxonomía inexistentes: ${missing.join(', ')}`);

  return db.$transaction(
    async (tx) => {
      const course = await tx.course.upsert({
        where: { key: input.key },
        create: { key: input.key, level: input.level },
        update: { level: input.level },
      });

      for (const [locale, t] of entries(input.translations)) {
        const data = {
          title: t.title,
          slug: t.slug,
          summary: t.summary,
          outcomes: t.outcomes ?? [],
          seoTitle: t.seoTitle,
          seoDescription: t.seoDescription,
        };
        await tx.courseTranslation.upsert({
          where: { courseId_locale: { courseId: course.id, locale } },
          create: { courseId: course.id, locale, ...data },
          update: data,
        });
      }

      await tx.courseTerm.deleteMany({ where: { courseId: course.id } });
      await tx.courseTerm.createMany({
        data: termRows.map((t) => ({ courseId: course.id, termId: t.id })),
      });

      const keep = input.concepts.map((c) => c.key);
      await tx.concept.deleteMany({ where: { courseId: course.id, key: { notIn: keep } } });

      for (const [order, c] of input.concepts.entries()) {
        const concept = await tx.concept.upsert({
          where: { courseId_key: { courseId: course.id, key: c.key } },
          create: { courseId: course.id, key: c.key, order, estimatedMinutes: c.minutes },
          update: { order, estimatedMinutes: c.minutes },
        });
        for (const [locale, t] of entries(c.translations)) {
          const existing = await tx.conceptTranslation.findUnique({
            where: { conceptId_locale: { conceptId: concept.id, locale } },
          });
          const data = {
            title: t.title,
            slug: t.slug,
            objective: t.objective,
            source: t.source,
            sourceFormat: t.sourceFormat ?? 'MARKDOWN',
          };
          await tx.conceptTranslation.upsert({
            where: { conceptId_locale: { conceptId: concept.id, locale } },
            create: { conceptId: concept.id, locale, ...data },
            update: data,
          });
          if (!existing || existing.source !== t.source || existing.objective !== t.objective) {
            await tx.contentRevision.create({
              data: {
                conceptId: concept.id,
                locale,
                objective: t.objective,
                source: t.source,
                authorId,
              },
            });
          }
        }
        if (c.practice !== undefined)
          await savePracticeDraft(tx, concept.id, c.practice, c.practiceSource);
      }
      return course.id;
    },
    { timeout: 60_000, maxWait: TRANSACTION_MAX_WAIT_MS },
  );
}

/** Guarda la autoría de una práctica (borrador secreto). */
export async function savePracticeDraft(
  tx: Db | Prisma.TransactionClient,
  conceptId: string,
  authoring: unknown,
  source?: string,
) {
  const type = compilePractice(authoring).type;
  const practice = await tx.practice.upsert({
    where: { conceptId },
    create: { conceptId, type },
    update: { type },
  });
  const data = { authoring: authoring as Prisma.InputJsonValue, source: source ?? null };
  await tx.practiceDraft.upsert({
    where: { practiceId: practice.id },
    create: { practiceId: practice.id, ...data },
    update: data,
  });
  return practice.id;
}

export async function setCourseRelations(
  db: Db,
  courseKey: string,
  relations: Array<{ type: RelationType; to: string }>,
) {
  const course = await db.course.findUniqueOrThrow({
    where: { key: courseKey },
    select: { id: true },
  });
  const targets = await db.course.findMany({
    where: { key: { in: relations.map((r) => r.to) } },
    select: { id: true, key: true },
  });
  await db.courseRelation.deleteMany({ where: { fromId: course.id } });
  await db.courseRelation.createMany({
    data: relations.flatMap((r) => {
      const to = targets.find((t) => t.key === r.to);
      return to ? [{ fromId: course.id, toId: to.id, type: r.type }] : [];
    }),
  });
}

// ── Importación incremental ─────────────────────────────────────────────
// Contra una base remota cada consulta paga la latencia de red: reescribir y republicar un curso
// que no cambió cuesta ~110 idas y vueltas; comprobar que no cambió, menos de 10.

export interface CourseSyncState {
  /** Id del curso si ya existe en la base. */
  courseId: string | null;
  /**
   * El borrador coincide exactamente con el contenido, el curso está PUBLICADO y no hay cambios
   * del borrador posteriores a esa publicación: no hace falta reescribirlo ni republicarlo.
   */
  upToDate: boolean;
  /** Las relaciones guardadas coinciden con las del contenido: no hace falta reescribirlas. */
  relationsUpToDate: boolean;
}

/** Serializa con las claves de los objetos ordenadas: jsonb no conserva el orden original. */
function canonicalJson(value: unknown): string {
  const sortKeys = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(sortKeys);
    if (v !== null && typeof v === 'object') {
      const record = v as Record<string, unknown>;
      return Object.fromEntries(
        Object.keys(record)
          .sort()
          .map((key) => [key, sortKeys(record[key])]),
      );
    }
    return v;
  };
  return JSON.stringify(sortKeys(value));
}

/**
 * Proyección comparable de un borrador. Normaliza igual que `upsertCourseDraft` al escribir
 * (opcionales → null, `outcomes` → [], formato por defecto MARKDOWN) para que el contenido y lo
 * guardado en la base produzcan exactamente la misma representación.
 */
function draftSnapshot(input: CourseDraftInput): string {
  return canonicalJson({
    level: input.level,
    terms: [...new Set(input.terms)].sort(),
    translations: Object.fromEntries(
      entries(input.translations).map(([locale, t]) => [
        locale,
        {
          title: t.title,
          slug: t.slug,
          summary: t.summary,
          outcomes: t.outcomes ?? [],
          seoTitle: t.seoTitle ?? null,
          seoDescription: t.seoDescription ?? null,
        },
      ]),
    ),
    concepts: input.concepts.map((c) => ({
      key: c.key,
      minutes: c.minutes,
      translations: Object.fromEntries(
        entries(c.translations).map(([locale, t]) => [
          locale,
          {
            title: t.title,
            slug: t.slug,
            objective: t.objective,
            source: t.source,
            sourceFormat: t.sourceFormat ?? 'MARKDOWN',
          },
        ]),
      ),
      practice: c.practice ?? null,
      practiceSource: c.practice === undefined ? null : (c.practiceSource ?? null),
    })),
  });
}

const relationsSnapshot = (relations: Array<{ type: RelationType; to: string }>) =>
  canonicalJson([...new Set(relations.map((r) => `${r.type}:${r.to}`))].sort());

/**
 * Compara el contenido de un curso (carpeta `content/`) con lo guardado en la base para decidir
 * si la importación puede saltárselo. Solo lee; nunca escribe.
 */
export async function courseSyncState(
  db: Db,
  input: CourseDraftInput,
  relations: Array<{ type: RelationType; to: string }>,
): Promise<CourseSyncState> {
  const course = await db.course.findUnique({
    where: { key: input.key },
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
  if (!course) return { courseId: null, upToDate: false, relationsUpToDate: false };

  const stored: CourseDraftInput = {
    key: course.key,
    level: course.level,
    terms: course.terms.map((t) => t.term.key),
    translations: Object.fromEntries(
      course.translations.map((t) => [
        t.locale,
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
          t.locale,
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

  const relationsUpToDate =
    relationsSnapshot(course.relationsFrom.map((r) => ({ type: r.type, to: r.to.key }))) ===
    relationsSnapshot(relations);
  const sameDraft = course.status === 'PUBLISHED' && draftSnapshot(stored) === draftSnapshot(input);
  // Un borrador idéntico no basta: si se escribió después de publicar (p. ej. la última
  // publicación fue RECHAZADA), lo publicado está desactualizado y hay que volver a intentarlo.
  const upToDate = sameDraft && !(await hasUnpublishedChanges(db, course.id));
  return { courseId: course.id, upToDate, relationsUpToDate };
}

/** Rutas independientes entre sí: se escriben en paralelo (limitado al pool). */
export async function upsertPaths(db: Db, paths: SequenceInput[]) {
  await mapWithConcurrency(paths, writeConcurrency(), async (input, index) => {
    const path = await db.path.upsert({
      where: { key: input.key },
      create: { key: input.key, order: input.order ?? index },
      update: { order: input.order ?? index },
    });
    for (const [locale, t] of entries(input.translations)) {
      const data = {
        title: t.title,
        slug: t.slug,
        summary: t.summary ?? '',
        seoTitle: t.seoTitle,
        seoDescription: t.seoDescription,
      };
      await db.pathTranslation.upsert({
        where: { pathId_locale: { pathId: path.id, locale } },
        create: { pathId: path.id, locale, ...data },
        update: data,
      });
    }
    const courses = await db.course.findMany({
      where: { key: { in: input.items } },
      select: { id: true, key: true },
    });
    await db.pathCourse.deleteMany({ where: { pathId: path.id } });
    await db.pathCourse.createMany({
      data: input.items.flatMap((key, order) => {
        const c = courses.find((x) => x.key === key);
        return c ? [{ pathId: path.id, courseId: c.id, order }] : [];
      }),
    });
  });
}

/** Especializaciones independientes entre sí: se escriben en paralelo (limitado al pool). */
export async function upsertSpecializations(db: Db, specs: SequenceInput[]) {
  await mapWithConcurrency(specs, writeConcurrency(), async (input, index) => {
    const spec = await db.specialization.upsert({
      where: { key: input.key },
      create: { key: input.key, order: input.order ?? index },
      update: { order: input.order ?? index },
    });
    for (const [locale, t] of entries(input.translations)) {
      const data = {
        title: t.title,
        slug: t.slug,
        summary: t.summary ?? '',
        outcomes: t.outcomes ?? [],
        seoTitle: t.seoTitle,
        seoDescription: t.seoDescription,
      };
      await db.specializationTranslation.upsert({
        where: { specializationId_locale: { specializationId: spec.id, locale } },
        create: { specializationId: spec.id, locale, ...data },
        update: data,
      });
    }
    const paths = await db.path.findMany({
      where: { key: { in: input.items } },
      select: { id: true, key: true },
    });
    await db.specializationPath.deleteMany({ where: { specializationId: spec.id } });
    await db.specializationPath.createMany({
      data: input.items.flatMap((key, order) => {
        const p = paths.find((x) => x.key === key);
        return p ? [{ specializationId: spec.id, pathId: p.id, order }] : [];
      }),
    });
  });
}
