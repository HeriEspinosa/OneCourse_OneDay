import {
  LOCALES,
  mapWithConcurrency,
  normalizeSearchText,
  oneCheck,
  type Locale,
  type OneCheckInput,
  type OneCheckIssue,
  type OneCheckReport,
} from '@one/core';
import { compileNotion, type AssetInfo, type CompiledNotion } from '@one/content';
import {
  compilePractice,
  verifyReference,
  type CodeKey,
  type CodeRunner,
  type CodeSpec,
  type CompiledPractice,
  type PracticeSpec,
} from '@one/practice';
import { TRANSACTION_MAX_WAIT_MS, writeConcurrency, type Db } from '../client';
import type { Prisma } from '../generated/prisma/client';
import type {
  ConceptReadModel,
  CourseReadModel,
  PracticePublicMeta,
  TermRef,
} from '../read-models';

export interface PublishOptions {
  /** Idiomas a publicar. Por defecto: todos los que tienen traducción del curso. */
  locales?: Locale[];
  /** Si se pasa, verifica que la solución de referencia de cada ejercicio de código pase sus tests. */
  runner?: CodeRunner;
  /** Solo valida (ONE Check) sin escribir. */
  dryRun?: boolean;
}

export interface PublishResult {
  report: OneCheckReport;
  published: boolean;
  locales: Locale[];
  /** Etiquetas de caché a invalidar. */
  tags: string[];
  slugs: Partial<Record<Locale, string>>;
}

const ASSET_REF = /asset(?:="|:)([A-Za-z0-9_-]+)/g;

export const catalogTags = {
  all: 'catalog',
  course: (id: string) => `course:${id}`,
  graph: 'graph',
  search: 'search',
};

function courseInclude() {
  return {
    translations: true,
    terms: { include: { term: { include: { translations: true } } } },
    concepts: {
      orderBy: { order: 'asc' },
      include: { translations: true, practice: { include: { draft: true } } },
    },
  } satisfies Prisma.CourseInclude;
}

type CourseDraft = Prisma.CourseGetPayload<{ include: ReturnType<typeof courseInclude> }>;

function practiceMeta(
  practice: { id: string },
  compiled: CompiledPractice,
  spec: PracticeSpec,
): PracticePublicMeta {
  const s = compiled.settings;
  const base: PracticePublicMeta = {
    id: practice.id,
    type: compiled.type,
    title: spec.title,
    passThreshold: s.passThreshold,
    maxAttemptsPerDay: s.maxAttemptsPerDay,
    strictMode: s.strictMode,
    minTimeSec: s.minTimeSec,
  };
  if (spec.kind === 'QUIZ') return { ...base, intro: spec.intro, itemCount: spec.itemsPerAttempt };
  if (spec.kind === 'CODE')
    return {
      ...base,
      language: spec.language,
      itemCount: spec.visibleTests.length + (spec.html?.checks.length ?? 0) + spec.hiddenCount,
    };
  return { ...base, intro: spec.intro };
}

function termRefs(course: CourseDraft, locale: Locale): TermRef[] {
  return course.terms.flatMap(({ term }) => {
    const t = term.translations.find((tr) => tr.locale === locale) ?? term.translations[0];
    return t ? [{ id: term.id, key: term.key, kind: term.kind, name: t.name, slug: t.slug }] : [];
  });
}

/** Compila, valida (ONE Check) y publica un curso. Sin ONE Check aprobado no se escribe nada. */
export async function publishCourse(
  db: Db,
  courseId: string,
  options: PublishOptions = {},
): Promise<PublishResult> {
  const course = await db.course.findUniqueOrThrow({
    where: { id: courseId },
    include: courseInclude(),
  });
  const locales = (options.locales ?? course.translations.map((t) => t.locale)).filter((l) =>
    LOCALES.includes(l),
  );

  // Recursos referenciados en las Nociones y portada del curso
  const assetIds = new Set<string>();
  if (course.coverAssetId) assetIds.add(course.coverAssetId);
  for (const concept of course.concepts) {
    for (const t of concept.translations)
      for (const m of t.source.matchAll(ASSET_REF)) assetIds.add(m[1]!);
  }
  const assetRows = assetIds.size
    ? await db.asset.findMany({ where: { id: { in: [...assetIds] } } })
    : [];
  const assets: Record<string, AssetInfo> = Object.fromEntries(
    assetRows.map((a) => [a.id, { ...a }]),
  );

  // N — Nociones compiladas por idioma · E — Prácticas compiladas
  const notions = new Map<string, Partial<Record<Locale, CompiledNotion>>>();
  const practices = new Map<string, CompiledPractice>();
  for (const concept of course.concepts) {
    const perLocale: Partial<Record<Locale, CompiledNotion>> = {};
    for (const t of concept.translations) {
      if (locales.includes(t.locale))
        perLocale[t.locale] = await compileNotion(t.source, { assets });
    }
    notions.set(concept.id, perLocale);

    if (concept.practice?.draft) {
      const compiled = compilePractice(concept.practice.draft.authoring);
      for (const locale of locales) {
        if (!compiled.locales[locale])
          compiled.issues.push(`[${locale}] falta el contenido de la práctica en este idioma`);
      }
      if (compiled.type === 'CODE') {
        for (const [locale, entry] of Object.entries(compiled.locales)) {
          const spec = entry.spec as CodeSpec;
          // HTML se verifica siempre (solo se analiza); el resto necesita un runner aislado.
          if (spec.language !== 'html' && !options.runner) continue;
          const issues = await verifyReference(spec, entry.key as CodeKey, options.runner);
          compiled.issues.push(...issues.map((i) => `[${locale}] ${i}`));
        }
      }
      practices.set(concept.id, compiled);
    }
  }

  const input: OneCheckInput = {
    publishLocales: locales,
    course: {
      termCount: course.terms.length,
      translations: Object.fromEntries(course.translations.map((t) => [t.locale, t])),
    },
    concepts: course.concepts.map((concept) => {
      const compiled = practices.get(concept.id);
      return {
        key: concept.key,
        estimatedMinutes: concept.estimatedMinutes,
        practice: compiled ? { type: compiled.type, issues: compiled.issues } : null,
        translations: Object.fromEntries(
          concept.translations.map((t) => {
            const notion = notions.get(concept.id)?.[t.locale];
            return [
              t.locale,
              {
                title: t.title,
                slug: t.slug,
                objective: t.objective,
                notion: { wordCount: notion?.wordCount ?? 0, issues: notion?.issues ?? [] },
              },
            ];
          }),
        ),
      };
    }),
  };

  const report = oneCheck(input);

  // El slug del curso no puede chocar con otro curso publicado.
  for (const locale of locales) {
    const slug = course.translations.find((t) => t.locale === locale)?.slug;
    if (!slug) continue;
    const taken = await db.publishedCourse.findFirst({
      where: { locale, slug, NOT: { courseId } },
      select: { courseId: true },
    });
    if (taken) {
      const issue: OneCheckIssue = {
        code: 'seo.slug.taken',
        category: 'seo',
        severity: 'error',
        locale,
        params: { slug },
      };
      report.issues.push(issue);
      report.errors += 1;
      report.ok = false;
    }
  }

  const slugs = Object.fromEntries(
    course.translations.filter((t) => locales.includes(t.locale)).map((t) => [t.locale, t.slug]),
  );
  const tags = [
    catalogTags.all,
    catalogTags.course(courseId),
    catalogTags.graph,
    catalogTags.search,
  ];
  if (!report.ok || options.dryRun) return { report, published: false, locales, tags, slugs };

  // ── Escritura del modelo publicado (atómica) ────────────────────────────
  const now = new Date();
  const version = course.version + 1;
  const publishedAt = course.publishedAt ?? now;
  const minutes = report.totalMinutes;

  await db.$transaction(
    async (tx) => {
      for (const concept of course.concepts) {
        const compiled = practices.get(concept.id)!;
        await tx.practice.update({
          where: { conceptId: concept.id },
          data: {
            type: compiled.type,
            settings: compiled.settings as unknown as Prisma.InputJsonValue,
            publishedAt: now,
          },
        });
        for (const locale of locales) {
          const entry = compiled.locales[locale]!;
          const practiceId = concept.practice!.id;
          await tx.practiceLocale.upsert({
            where: { practiceId_locale: { practiceId, locale } },
            create: { practiceId, locale, spec: entry.spec as unknown as Prisma.InputJsonValue },
            update: { spec: entry.spec as unknown as Prisma.InputJsonValue },
          });
          await tx.practiceKey.upsert({
            where: { practiceId_locale: { practiceId, locale } },
            create: { practiceId, locale, key: entry.key as unknown as Prisma.InputJsonValue },
            update: { key: entry.key as unknown as Prisma.InputJsonValue },
          });
        }
      }

      await tx.publishedConcept.deleteMany({ where: { courseId, locale: { in: locales } } });

      for (const locale of locales) {
        const ct = course.translations.find((t) => t.locale === locale)!;
        const terms = termRefs(course, locale);
        const conceptAlternates = (conceptId: string) =>
          Object.fromEntries(
            course.concepts
              .find((c) => c.id === conceptId)!
              .translations.filter((t) => locales.includes(t.locale))
              .map((t) => [t.locale, t.slug]),
          );

        const readModel: CourseReadModel = {
          id: course.id,
          key: course.key,
          locale,
          slug: ct.slug,
          title: ct.title,
          summary: ct.summary,
          outcomes: ct.outcomes,
          seoTitle: ct.seoTitle,
          seoDescription: ct.seoDescription,
          level: course.level,
          minutes,
          version,
          publishedAt: publishedAt.toISOString(),
          cover:
            course.coverAssetId && assets[course.coverAssetId]
              ? {
                  url: assets[course.coverAssetId]!.url,
                  alt: assets[course.coverAssetId]!.alt ?? null,
                }
              : null,
          terms,
          alternates: slugs,
          concepts: course.concepts.map((concept) => {
            const t = concept.translations.find((tr) => tr.locale === locale)!;
            return {
              id: concept.id,
              slug: t.slug,
              order: concept.order,
              title: t.title,
              objective: t.objective,
              minutes: concept.estimatedMinutes,
              practiceType: practices.get(concept.id)!.type,
            };
          }),
        };

        await tx.publishedCourse.upsert({
          where: { courseId_locale: { courseId, locale } },
          create: {
            courseId,
            locale,
            slug: ct.slug,
            title: ct.title,
            summary: ct.summary,
            level: course.level,
            minutes,
            version,
            publishedAt,
            data: readModel as unknown as Prisma.InputJsonValue,
          },
          update: {
            slug: ct.slug,
            title: ct.title,
            summary: ct.summary,
            level: course.level,
            minutes,
            version,
            publishedAt,
            data: readModel as unknown as Prisma.InputJsonValue,
          },
        });

        const courseBody = [
          ct.title,
          ct.summary,
          ...ct.outcomes,
          ...readModel.concepts.flatMap((c) => [c.title, c.objective]),
          ...terms.map((t) => t.name),
        ].join(' ');
        await upsertSearch(tx, {
          locale,
          type: 'COURSE',
          refId: courseId,
          title: ct.title,
          summary: ct.summary,
          body: courseBody,
          boost: 1.5,
        });

        for (const concept of course.concepts) {
          const t = concept.translations.find((tr) => tr.locale === locale)!;
          const notion = notions.get(concept.id)![locale]!;
          const compiled = practices.get(concept.id)!;
          const conceptModel: ConceptReadModel = {
            id: concept.id,
            courseId,
            locale,
            slug: t.slug,
            order: concept.order,
            title: t.title,
            objective: t.objective,
            minutes: concept.estimatedMinutes,
            notion: {
              hast: notion.hast,
              html: notion.html,
              headings: notion.headings,
              wordCount: notion.wordCount,
              readingMinutes: notion.readingMinutes,
              videos: notion.videos,
              excerpt: notion.plainText.slice(0, 300),
              markdown: t.source,
            },
            practice: practiceMeta(concept.practice!, compiled, compiled.locales[locale]!.spec),
            alternates: conceptAlternates(concept.id),
          };
          await tx.publishedConcept.create({
            data: {
              conceptId: concept.id,
              courseId,
              locale,
              slug: t.slug,
              order: concept.order,
              title: t.title,
              objective: t.objective,
              data: conceptModel as unknown as Prisma.InputJsonValue,
            },
          });
          await upsertSearch(tx, {
            locale,
            type: 'CONCEPT',
            refId: concept.id,
            parentId: courseId,
            title: t.title,
            summary: t.objective,
            body: `${t.title} ${t.objective} ${notion.plainText.slice(0, 8000)}`,
          });
        }
      }

      // Conceptos eliminados: fuera del índice
      await tx.searchDocument.deleteMany({
        where: {
          type: 'CONCEPT',
          parentId: courseId,
          refId: { notIn: course.concepts.map((c) => c.id) },
        },
      });

      await tx.course.update({
        where: { id: courseId },
        data: { status: 'PUBLISHED', version, publishedAt, lastPublishedAt: new Date() },
      });
    },
    { timeout: 60_000, maxWait: TRANSACTION_MAX_WAIT_MS },
  );

  return { report, published: true, locales, tags, slugs };
}

export async function unpublishCourse(db: Db, courseId: string): Promise<string[]> {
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
    db.course.update({ where: { id: courseId }, data: { status: 'ARCHIVED' } }),
  ]);
  return [catalogTags.all, catalogTags.course(courseId), catalogTags.graph, catalogTags.search];
}

type Tx = Prisma.TransactionClient;

type SearchInput = {
  locale: Locale;
  type: 'COURSE' | 'CONCEPT' | 'TERM' | 'PATH' | 'SPECIALIZATION';
  refId: string;
  parentId?: string;
  title: string;
  summary: string;
  body: string;
  boost?: number;
};

export async function upsertSearch(tx: Tx | Db, doc: SearchInput) {
  const data = {
    parentId: doc.parentId ?? null,
    title: doc.title,
    summary: doc.summary,
    titleNorm: normalizeSearchText(doc.title),
    body: normalizeSearchText(doc.body),
    boost: doc.boost ?? 1,
  };
  await tx.searchDocument.upsert({
    where: { type_refId_locale: { type: doc.type, refId: doc.refId, locale: doc.locale } },
    create: { locale: doc.locale, type: doc.type, refId: doc.refId, ...data },
    update: data,
  });
}

/** Reindexa taxonomías, rutas y especializaciones (se editan en vivo, sin borrador). */
export async function reindexGraph(db: Db): Promise<void> {
  const [terms, paths, specs] = await Promise.all([
    db.taxonomyTerm.findMany({ include: { translations: true } }),
    db.path.findMany({ include: { translations: true } }),
    db.specialization.findMany({ include: { translations: true } }),
  ]);
  const docs: SearchInput[] = [
    ...terms.flatMap((term) =>
      term.translations.map((t): SearchInput => ({
        locale: t.locale,
        type: 'TERM',
        refId: term.id,
        title: t.name,
        summary: t.description,
        body: `${t.name} ${t.description}`,
        boost: 1.2,
      })),
    ),
    ...paths.flatMap((path) =>
      path.translations.map((t): SearchInput => ({
        locale: t.locale,
        type: 'PATH',
        refId: path.id,
        title: t.title,
        summary: t.summary,
        body: `${t.title} ${t.summary}`,
        boost: 1.3,
      })),
    ),
    ...specs.flatMap((spec) =>
      spec.translations.map((t): SearchInput => ({
        locale: t.locale,
        type: 'SPECIALIZATION',
        refId: spec.id,
        title: t.title,
        summary: t.summary,
        body: `${t.title} ${t.summary} ${t.outcomes.join(' ')}`,
        boost: 1.3,
      })),
    ),
  ];
  // Cada documento es independiente: en paralelo (limitado al pool) en vez de uno tras otro.
  await mapWithConcurrency(docs, writeConcurrency(), (doc) => upsertSearch(db, doc));
}
