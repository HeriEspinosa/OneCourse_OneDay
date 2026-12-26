import {
  computeIntersections,
  LOCALES,
  normalizeSearchText,
  recommendNext,
  type CourseLevel,
  type GraphCourse,
  type IntersectionKind,
  type Locale,
  type GraphPath,
  type GraphRelation,
  type NextReason,
  type TaxonomyKind,
} from '@one/core';
import type { CompiledNotion } from '@one/content';
import type { Db } from '../client';
import type { ConceptReadModel, CourseCard, CourseReadModel, TermRef } from '../read-models';

/**
 * Lecturas PÚBLICAS. Solo tocan el modelo publicado y las tablas del grafo.
 * Regla de oro: este archivo jamás selecciona PracticeDraft, PracticeKey ni Attempt.variant.
 */

export interface TermSummary extends TermRef {
  description: string;
  seoTitle: string | null;
  seoDescription: string | null;
  parentId: string | null;
  courseCount: number;
  alternates: Partial<Record<Locale, string>>;
}

/** Página programática profesión × (tecnología | sección | industria). */
export interface IntersectionSummary {
  profession: TermSummary;
  term: TermSummary & { kind: IntersectionKind };
  courseCount: number;
}

export interface IntersectionDetail extends IntersectionSummary {
  courses: CourseCard[];
  /** Slugs por idioma, solo donde la intersección también merece página. */
  alternates: Partial<Record<Locale, { profession: string; term: string }>>;
  /** Otras intersecciones de la misma profesión: "cada cosa te lleva a otra". */
  siblings: IntersectionSummary[];
}

export interface PathCard {
  id: string;
  key: string;
  slug: string;
  title: string;
  summary: string;
  courseCount: number;
  minutes: number;
}

export interface PathDetail extends PathCard {
  seoTitle: string | null;
  seoDescription: string | null;
  courses: CourseCard[];
  specializations: Array<{ id: string; slug: string; title: string }>;
  alternates: Partial<Record<Locale, string>>;
  updatedAt: string;
}

export interface SpecializationDetail {
  id: string;
  key: string;
  slug: string;
  title: string;
  summary: string;
  outcomes: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  paths: Array<PathCard & { courses: CourseCard[] }>;
  minutes: number;
  courseCount: number;
  alternates: Partial<Record<Locale, string>>;
  updatedAt: string;
}

export interface Recommendation extends CourseCard {
  reasons: NextReason[];
  pathTitle?: string;
}

export interface SearchHit {
  type: 'COURSE' | 'CONCEPT' | 'TERM' | 'PATH' | 'SPECIALIZATION';
  refId: string;
  parentId: string | null;
  title: string;
  summary: string;
  score: number;
  slug: string;
  /** CONCEPT: slug del curso. */
  parentSlug?: string;
  /** TERM: tipo de faceta. */
  termKind?: TaxonomyKind;
}

export function toCard(model: CourseReadModel): CourseCard {
  return {
    id: model.id,
    slug: model.slug,
    title: model.title,
    summary: model.summary,
    level: model.level,
    minutes: model.minutes,
    conceptCount: model.concepts.length,
    terms: model.terms,
    publishedAt: model.publishedAt,
    cover: model.cover ?? null,
  };
}

const asCourse = (data: unknown) => data as CourseReadModel;

/** Grafo del catálogo publicado: entrada de `recommendNext`. */
export interface CatalogGraph {
  courses: GraphCourse[];
  relations: GraphRelation[];
  paths: GraphPath[];
}

/**
 * Lecturas que recorren el catálogo ENTERO y que muchas páginas necesitan por igual.
 * Por defecto van a la base. La web inyecta versiones cacheadas: sin compartirlas, un build las
 * repetía una vez por página y descargaba cientos de MB (Neon cobra o limita esa transferencia).
 */
export interface CatalogSources {
  cards(locale: Locale): Promise<CourseCard[]>;
  terms(locale: Locale): Promise<TermSummary[]>;
  graph(): Promise<CatalogGraph>;
}

export function createCatalog(db: Db, shared: Partial<CatalogSources> = {}) {
  const sources: CatalogSources = {
    cards: async (locale) => (await publishedCourses(locale)).map(toCard),
    terms: (locale) => termSummaries(locale),
    graph,
    ...shared,
  };

  async function publishedCourses(
    locale: Locale,
    where: { courseIds?: string[]; termId?: string; level?: CourseLevel } = {},
  ) {
    const rows = await db.publishedCourse.findMany({
      where: {
        locale,
        ...(where.courseIds ? { courseId: { in: where.courseIds } } : {}),
        ...(where.level ? { level: where.level } : {}),
        ...(where.termId ? { course: { terms: { some: { termId: where.termId } } } } : {}),
      },
      orderBy: { publishedAt: 'desc' },
      select: { data: true },
    });
    return rows.map((r) => asCourse(r.data));
  }

  async function termSummaries(locale: Locale, kind?: TaxonomyKind): Promise<TermSummary[]> {
    const terms = await db.taxonomyTerm.findMany({
      where: kind ? { kind } : {},
      orderBy: [{ kind: 'asc' }, { order: 'asc' }],
      include: {
        translations: true,
        _count: { select: { courses: { where: { course: { published: { some: { locale } } } } } } },
      },
    });
    return terms.flatMap((term) => {
      const t = term.translations.find((tr) => tr.locale === locale);
      if (!t) return [];
      return [
        {
          id: term.id,
          key: term.key,
          kind: term.kind,
          name: t.name,
          slug: t.slug,
          description: t.description,
          seoTitle: t.seoTitle,
          seoDescription: t.seoDescription,
          parentId: term.parentId,
          courseCount: term._count.courses,
          alternates: Object.fromEntries(term.translations.map((tr) => [tr.locale, tr.slug])),
        },
      ];
    });
  }

  async function pathCards(
    locale: Locale,
    pathIds?: string[],
  ): Promise<Array<PathCard & { courseIds: string[] }>> {
    const paths = await db.path.findMany({
      where: pathIds ? { id: { in: pathIds } } : {},
      orderBy: { order: 'asc' },
      include: { translations: { where: { locale } }, courses: { orderBy: { order: 'asc' } } },
    });
    const courseIds = [...new Set(paths.flatMap((p) => p.courses.map((c) => c.courseId)))];
    const courses = await db.publishedCourse.findMany({
      where: { locale, courseId: { in: courseIds } },
      select: { courseId: true, minutes: true },
    });
    const minutesById = new Map(courses.map((c) => [c.courseId, c.minutes]));
    return paths.flatMap((path) => {
      const t = path.translations[0];
      const published = path.courses.map((c) => c.courseId).filter((id) => minutesById.has(id));
      if (!t || !published.length) return [];
      return [
        {
          id: path.id,
          key: path.key,
          slug: t.slug,
          title: t.title,
          summary: t.summary,
          courseCount: published.length,
          minutes: published.reduce((sum, id) => sum + (minutesById.get(id) ?? 0), 0),
          courseIds: published,
        },
      ];
    });
  }

  async function intersectionsFor(locale: Locale) {
    const [terms, courses] = await Promise.all([sources.terms(locale), sources.cards(locale)]);
    const byId = new Map(terms.map((t) => [t.id, t]));
    const pairs = computeIntersections(courses.map((c) => ({ id: c.id, terms: c.terms })));
    return {
      courses,
      list: pairs.flatMap((p) => {
        const profession = byId.get(p.professionId);
        const term = byId.get(p.termId);
        return profession && term
          ? [
              {
                profession,
                term: { ...term, kind: p.kind },
                courseCount: p.courseIds.length,
                courseIds: p.courseIds,
              },
            ]
          : [];
      }),
    };
  }

  async function graph(): Promise<CatalogGraph> {
    const [courses, relations, paths] = await Promise.all([
      db.course.findMany({
        where: { published: { some: {} } },
        select: { id: true, terms: { select: { term: { select: { id: true, kind: true } } } } },
      }),
      db.courseRelation.findMany(),
      db.path.findMany({ include: { courses: { orderBy: { order: 'asc' } } } }),
    ]);
    return {
      courses: courses.map((c) => ({ id: c.id, terms: c.terms.map((t) => t.term) })),
      relations: relations.map((r) => ({ fromId: r.fromId, toId: r.toId, type: r.type })),
      paths: paths.map((p) => ({ id: p.id, courseIds: p.courses.map((c) => c.courseId) })),
    };
  }

  return {
    async getCourse(locale: Locale, slug: string): Promise<CourseReadModel | null> {
      const row = await db.publishedCourse.findUnique({
        where: { locale_slug: { locale, slug } },
        select: { data: true },
      });
      return row ? asCourse(row.data) : null;
    },

    async getCourseById(locale: Locale, courseId: string): Promise<CourseReadModel | null> {
      const row = await db.publishedCourse.findUnique({
        where: { courseId_locale: { courseId, locale } },
        select: { data: true },
      });
      return row ? asCourse(row.data) : null;
    },

    async getConcept(
      locale: Locale,
      courseId: string,
      slug: string,
    ): Promise<ConceptReadModel | null> {
      const row = await db.publishedConcept.findUnique({
        where: { courseId_locale_slug: { courseId, locale, slug } },
        select: { data: true },
      });
      return row ? (row.data as unknown as ConceptReadModel) : null;
    },

    async getConceptById(locale: Locale, conceptId: string): Promise<ConceptReadModel | null> {
      const row = await db.publishedConcept.findUnique({
        where: { conceptId_locale: { conceptId, locale } },
        select: { data: true },
      });
      return row ? (row.data as unknown as ConceptReadModel) : null;
    },

    async listCourses(
      locale: Locale,
      filter: { termId?: string; level?: CourseLevel } = {},
    ): Promise<CourseCard[]> {
      return (await publishedCourses(locale, filter)).map(toCard);
    },

    listTerms: termSummaries,

    getGraph: graph,

    async getTerm(locale: Locale, kind: TaxonomyKind, slug: string) {
      const translation = await db.taxonomyTermTranslation.findUnique({
        where: { kind_locale_slug: { kind, locale, slug } },
        select: { termId: true },
      });
      if (!translation) return null;
      const all = await sources.terms(locale);
      const term = all.find((t) => t.id === translation.termId)!;
      const courses = await publishedCourses(locale, { termId: term.id });
      const courseIds = courses.map((c) => c.id);

      // Términos que co-ocurren con este en los mismos cursos: "cada cosa te lleva a otra".
      const coTerms = new Map<string, number>();
      for (const course of courses)
        for (const t of course.terms)
          if (t.id !== term.id) coTerms.set(t.id, (coTerms.get(t.id) ?? 0) + 1);
      const related = all
        .filter((t) => coTerms.has(t.id))
        .sort((a, b) => (coTerms.get(b.id) ?? 0) - (coTerms.get(a.id) ?? 0));

      const pathIds = (
        await db.pathCourse.findMany({
          where: { courseId: { in: courseIds } },
          select: { pathId: true },
        })
      ).map((p) => p.pathId);
      const paths = pathIds.length ? await pathCards(locale, [...new Set(pathIds)]) : [];

      return {
        term,
        parent: all.find((t) => t.id === term.parentId) ?? null,
        children: all.filter((t) => t.parentId === term.id),
        courses: courses.map(toCard),
        related,
        paths,
      };
    },

    async listIntersections(locale: Locale, termId?: string): Promise<IntersectionSummary[]> {
      const { list } = await intersectionsFor(locale);
      return list
        .filter((i) => !termId || i.profession.id === termId || i.term.id === termId)
        .map(({ courseIds: _ids, ...rest }) => rest);
    },

    async getIntersection(
      locale: Locale,
      professionSlug: string,
      kind: IntersectionKind,
      termSlug: string,
    ): Promise<IntersectionDetail | null> {
      const { list, courses } = await intersectionsFor(locale);
      const found = list.find(
        (i) =>
          i.profession.slug === professionSlug && i.term.kind === kind && i.term.slug === termSlug,
      );
      if (!found) return null;
      const alternates: IntersectionDetail['alternates'] = {};
      for (const other of LOCALES) {
        const match =
          other === locale
            ? found
            : (await intersectionsFor(other)).list.find(
                (i) => i.profession.id === found.profession.id && i.term.id === found.term.id,
              );
        if (match) alternates[other] = { profession: match.profession.slug, term: match.term.slug };
      }
      const { courseIds, ...summary } = found;
      return {
        ...summary,
        courses: courses.filter((c) => courseIds.includes(c.id)),
        alternates,
        siblings: list
          .filter((i) => i.profession.id === found.profession.id && i.term.id !== found.term.id)
          .map(({ courseIds: _ids, ...rest }) => rest),
      };
    },

    async listPaths(locale: Locale): Promise<PathCard[]> {
      return pathCards(locale);
    },

    async getPath(locale: Locale, slug: string): Promise<PathDetail | null> {
      const translation = await db.pathTranslation.findUnique({
        where: { locale_slug: { locale, slug } },
        select: { pathId: true },
      });
      if (!translation) return null;
      const path = await db.path.findUniqueOrThrow({
        where: { id: translation.pathId },
        include: {
          translations: true,
          courses: { orderBy: { order: 'asc' } },
          specializations: {
            include: { specialization: { include: { translations: { where: { locale } } } } },
          },
        },
      });
      const t = path.translations.find((tr) => tr.locale === locale)!;
      const byId = new Map(
        (await publishedCourses(locale, { courseIds: path.courses.map((c) => c.courseId) })).map(
          (c) => [c.id, c],
        ),
      );
      const courses = path.courses.flatMap((c) =>
        byId.has(c.courseId) ? [toCard(byId.get(c.courseId)!)] : [],
      );
      return {
        id: path.id,
        key: path.key,
        slug: t.slug,
        title: t.title,
        summary: t.summary,
        seoTitle: t.seoTitle,
        seoDescription: t.seoDescription,
        courseCount: courses.length,
        minutes: courses.reduce((sum, c) => sum + c.minutes, 0),
        courses,
        specializations: path.specializations.flatMap((s) => {
          const st = s.specialization.translations[0];
          return st ? [{ id: s.specializationId, slug: st.slug, title: st.title }] : [];
        }),
        alternates: Object.fromEntries(path.translations.map((tr) => [tr.locale, tr.slug])),
        updatedAt: path.updatedAt.toISOString(),
      };
    },

    async listSpecializations(locale: Locale) {
      const specs = await db.specialization.findMany({
        orderBy: { order: 'asc' },
        include: { translations: { where: { locale } }, paths: { select: { pathId: true } } },
      });
      return specs.flatMap((s) => {
        const t = s.translations[0];
        return t
          ? [
              {
                id: s.id,
                key: s.key,
                slug: t.slug,
                title: t.title,
                summary: t.summary,
                pathCount: s.paths.length,
              },
            ]
          : [];
      });
    },

    async getSpecialization(locale: Locale, slug: string): Promise<SpecializationDetail | null> {
      const translation = await db.specializationTranslation.findUnique({
        where: { locale_slug: { locale, slug } },
        select: { specializationId: true },
      });
      if (!translation) return null;
      const spec = await db.specialization.findUniqueOrThrow({
        where: { id: translation.specializationId },
        include: { translations: true, paths: { orderBy: { order: 'asc' } } },
      });
      const t = spec.translations.find((tr) => tr.locale === locale)!;
      const cards = await pathCards(
        locale,
        spec.paths.map((p) => p.pathId),
      );
      const allCourseIds = cards.flatMap((p) => p.courseIds);
      const byId = new Map(
        (await publishedCourses(locale, { courseIds: allCourseIds })).map((c) => [c.id, toCard(c)]),
      );
      const paths = spec.paths.flatMap((sp) => {
        const card = cards.find((c) => c.id === sp.pathId);
        return card
          ? [
              {
                ...card,
                courses: card.courseIds.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])),
              },
            ]
          : [];
      });
      return {
        id: spec.id,
        key: spec.key,
        slug: t.slug,
        title: t.title,
        summary: t.summary,
        outcomes: t.outcomes,
        seoTitle: t.seoTitle,
        seoDescription: t.seoDescription,
        paths,
        minutes: paths.reduce((sum, p) => sum + p.minutes, 0),
        courseCount: new Set(allCourseIds).size,
        alternates: Object.fromEntries(spec.translations.map((tr) => [tr.locale, tr.slug])),
        updatedAt: spec.updatedAt.toISOString(),
      };
    },

    /** "Tu siguiente paso": recomendaciones a partir del grafo. */
    async recommend(
      locale: Locale,
      courseId: string,
      completedCourseIds: string[] = [],
      limit = 3,
    ): Promise<Recommendation[]> {
      const g = await sources.graph();
      const steps = recommendNext({
        currentCourseId: courseId,
        ...g,
        completedCourseIds,
        limit: limit * 2,
      });
      if (!steps.length) return [];
      const byId = new Map(
        (await publishedCourses(locale, { courseIds: steps.map((s) => s.courseId) })).map((c) => [
          c.id,
          c,
        ]),
      );
      const pathIds = steps.flatMap((s) => (s.pathId ? [s.pathId] : []));
      const pathTitles = new Map(
        (
          await db.pathTranslation.findMany({
            where: { locale, pathId: { in: pathIds } },
            select: { pathId: true, title: true },
          })
        ).map((p) => [p.pathId, p.title]),
      );
      return steps
        .flatMap((s) => {
          const course = byId.get(s.courseId);
          return course
            ? [
                {
                  ...toCard(course),
                  reasons: s.reasons,
                  pathTitle: s.pathId ? pathTitles.get(s.pathId) : undefined,
                },
              ]
            : [];
        })
        .slice(0, limit);
    },

    /** "Un día, un curso": el curso del día es determinista por fecha (igual para todos, cacheable). */
    async courseOfTheDay(locale: Locale, date = new Date()): Promise<CourseCard | null> {
      const rows = await db.publishedCourse.findMany({
        where: { locale },
        orderBy: { courseId: 'asc' },
        select: { courseId: true },
      });
      if (!rows.length) return null;
      const day = Math.floor(date.getTime() / 86_400_000);
      const { courseId } = rows[day % rows.length]!;
      const [course] = await publishedCourses(locale, { courseIds: [courseId] });
      return course ? toCard(course) : null;
    },

    async stats(locale: Locale) {
      const [courses, concepts, paths, specializations] = await Promise.all([
        db.publishedCourse.count({ where: { locale } }),
        db.publishedConcept.count({ where: { locale } }),
        db.path.count(),
        db.specialization.count(),
      ]);
      return { courses, concepts, practices: concepts, paths, specializations };
    },

    async search(locale: Locale, query: string, limit = 12): Promise<SearchHit[]> {
      const q = normalizeSearchText(query).slice(0, 120);
      if (q.length < 2) return [];
      const tokens = q
        .split(' ')
        .map((t) => t.replace(/[^\p{L}\p{N}]/gu, ''))
        .filter(Boolean);
      if (!tokens.length) return [];
      // Prefijo en el último término: "javas" encuentra "javascript" mientras escribes.
      const tsquery = tokens.map((t, i) => (i === tokens.length - 1 ? `${t}:*` : t)).join(' & ');
      // Las tres condiciones usan índice: GIN sobre "searchVector" (trigger) y GIN trigram sobre "titleNorm" (% y LIKE).
      const rows = await db.$queryRaw<Array<Omit<SearchHit, 'slug'>>>`
        SELECT "type", "refId", "parentId", "title", "summary",
          (ts_rank("searchVector", to_tsquery('simple', ${tsquery})) * 4
            + similarity("titleNorm", ${q}) * 2
            + CASE WHEN "titleNorm" LIKE ${`%${q}%`} THEN 1 ELSE 0 END) * "boost" AS "score"
        FROM "SearchDocument"
        WHERE "locale" = ${locale}::"Locale"
          AND ("searchVector" @@ to_tsquery('simple', ${tsquery})
               OR "titleNorm" % ${q}
               OR "titleNorm" LIKE ${`%${q}%`})
        ORDER BY "score" DESC
        LIMIT ${limit}`;

      // Resuelve los slugs públicos de cada resultado (para construir enlaces localizados).
      const ids = (type: SearchHit['type']) =>
        rows.filter((r) => r.type === type).map((r) => r.refId);
      const parentIds = rows
        .filter((r) => r.type === 'CONCEPT' && r.parentId)
        .map((r) => r.parentId!);
      const [courses, concepts, terms, paths, specs] = await Promise.all([
        db.publishedCourse.findMany({
          where: { locale, courseId: { in: [...ids('COURSE'), ...parentIds] } },
          select: { courseId: true, slug: true },
        }),
        db.publishedConcept.findMany({
          where: { locale, conceptId: { in: ids('CONCEPT') } },
          select: { conceptId: true, slug: true },
        }),
        db.taxonomyTermTranslation.findMany({
          where: { locale, termId: { in: ids('TERM') } },
          select: { termId: true, slug: true, kind: true },
        }),
        db.pathTranslation.findMany({
          where: { locale, pathId: { in: ids('PATH') } },
          select: { pathId: true, slug: true },
        }),
        db.specializationTranslation.findMany({
          where: { locale, specializationId: { in: ids('SPECIALIZATION') } },
          select: { specializationId: true, slug: true },
        }),
      ]);
      const courseSlug = new Map(courses.map((c) => [c.courseId, c.slug]));
      const conceptSlug = new Map(concepts.map((c) => [c.conceptId, c.slug]));
      const termBy = new Map(terms.map((t) => [t.termId, t]));
      const pathSlug = new Map(paths.map((p) => [p.pathId, p.slug]));
      const specSlug = new Map(specs.map((s) => [s.specializationId, s.slug]));

      return rows.flatMap((r): SearchHit[] => {
        const base = { ...r, score: Number(r.score) };
        switch (r.type) {
          case 'COURSE':
            return courseSlug.has(r.refId) ? [{ ...base, slug: courseSlug.get(r.refId)! }] : [];
          case 'CONCEPT': {
            const parent = r.parentId ? courseSlug.get(r.parentId) : undefined;
            const slug = conceptSlug.get(r.refId);
            return parent && slug ? [{ ...base, slug, parentSlug: parent }] : [];
          }
          case 'TERM': {
            const term = termBy.get(r.refId);
            return term ? [{ ...base, slug: term.slug, termKind: term.kind }] : [];
          }
          case 'PATH':
            return pathSlug.has(r.refId) ? [{ ...base, slug: pathSlug.get(r.refId)! }] : [];
          case 'SPECIALIZATION':
            return specSlug.has(r.refId) ? [{ ...base, slug: specSlug.get(r.refId)! }] : [];
        }
      });
    },

    /**
     * Todo lo publicado, para sitemaps, llms.txt y feeds.
     * No selecciona `data`: incluye la Noción compilada y sumaba más de 40 MB por lectura.
     */
    async sitemap() {
      const intersections = Object.fromEntries(
        await Promise.all(
          LOCALES.map(
            async (l) =>
              [
                l,
                (await intersectionsFor(l)).list.map(({ courseIds: _ids, ...rest }) => rest),
              ] as const,
          ),
        ),
      ) as Record<Locale, IntersectionSummary[]>;
      const [courses, concepts, videoRows, terms, paths, specs] = await Promise.all([
        db.publishedCourse.findMany({
          select: {
            courseId: true,
            locale: true,
            slug: true,
            updatedAt: true,
            title: true,
            summary: true,
            minutes: true,
          },
        }),
        db.publishedConcept.findMany({
          select: {
            conceptId: true,
            courseId: true,
            locale: true,
            slug: true,
            updatedAt: true,
            title: true,
            objective: true,
          },
        }),
        // Prisma no selecciona una parte de un JSON: los videos se extraen en la propia base.
        db.$queryRaw<
          Array<{ conceptId: string; locale: Locale; videos: CompiledNotion['videos'] }>
        >`
          SELECT "conceptId", "locale"::text AS "locale", "data" #> '{notion,videos}' AS "videos"
          FROM "PublishedConcept"
          WHERE "data" #> '{notion,videos}' <> '[]'::jsonb`,
        db.taxonomyTerm.findMany({ include: { translations: true } }),
        db.path.findMany({ include: { translations: true } }),
        db.specialization.findMany({ include: { translations: true } }),
      ]);
      const videosOf = new Map(videoRows.map((v) => [`${v.conceptId}:${v.locale}`, v.videos]));
      return {
        courses,
        concepts: concepts.map((c) => ({
          ...c,
          videos: videosOf.get(`${c.conceptId}:${c.locale}`) ?? [],
        })),
        terms,
        paths,
        specializations: specs,
        intersections,
      };
    },
  };
}

export type Catalog = ReturnType<typeof createCatalog>;
