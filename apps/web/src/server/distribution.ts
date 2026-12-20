import 'server-only';
import type { CourseLevel, Locale, TaxonomyKind } from '@one/core';
import type {
  ConceptDto,
  CourseDto,
  CourseSummaryDto,
  PathDto,
  PathSummaryDto,
  RecommendationDto,
  SearchHitDto,
  SpecializationDto,
  SpecializationSummaryDto,
  TermDetailDto,
  TermDto,
} from '@one/contracts';
import type { CourseCard, CourseReadModel, PathCard, TermRef } from '@one/db';
import * as data from '@/lib/data';
import { hitHref } from '@/lib/links';
import { routes } from '@/lib/routes';
import { absolute } from '@/lib/site';

/**
 * Casos de uso de distribución: lo que consumen empresas, sitios, apps y agentes de IA.
 * Lee solo el modelo publicado (vía la caché del sitio) y devuelve contratos públicos.
 */

const term = (locale: Locale, t: TermRef): TermDto => ({
  id: t.id,
  kind: t.kind,
  name: t.name,
  slug: t.slug,
  url: absolute(routes.term(locale, t.kind, t.slug)),
});

const embed = (locale: Locale, slug: string) => absolute(`/${locale}/embed/courses/${slug}`);

function courseSummary(locale: Locale, c: CourseCard): CourseSummaryDto {
  return {
    id: c.id,
    locale,
    slug: c.slug,
    title: c.title,
    summary: c.summary,
    level: c.level,
    minutes: c.minutes,
    conceptCount: c.conceptCount,
    terms: c.terms.map((t) => term(locale, t)),
    url: absolute(routes.course(locale, c.slug)),
    embedUrl: embed(locale, c.slug),
    publishedAt: c.publishedAt,
  };
}

function pathSummary(locale: Locale, p: PathCard): PathSummaryDto {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    days: p.courseCount,
    minutes: p.minutes,
    url: absolute(routes.path(locale, p.slug)),
  };
}

/** Acepta slug o id del curso. */
async function findCourse(locale: Locale, idOrSlug: string): Promise<CourseReadModel | null> {
  return (await data.getCourse(locale, idOrSlug)) ?? (await data.getCourseById(locale, idOrSlug));
}

export async function listCourses(
  locale: Locale,
  filter: {
    term?: string;
    kind?: TaxonomyKind;
    level?: CourseLevel;
    limit?: number;
    offset?: number;
  } = {},
) {
  let termId: string | undefined;
  if (filter.term) {
    const terms = await data.listTerms(locale, filter.kind);
    termId = terms.find(
      (t) => t.slug === filter.term || t.id === filter.term || t.key === filter.term,
    )?.id;
    if (!termId) return [];
  }
  const cards = await data.listCourses(locale, { termId, level: filter.level });
  const offset = filter.offset ?? 0;
  return cards.slice(offset, offset + (filter.limit ?? 50)).map((c) => courseSummary(locale, c));
}

export async function getCourse(locale: Locale, idOrSlug: string): Promise<CourseDto | null> {
  const c = await findCourse(locale, idOrSlug);
  if (!c) return null;
  return {
    ...courseSummary(locale, { ...c, conceptCount: c.concepts.length }),
    outcomes: c.outcomes,
    alternates: Object.fromEntries(
      Object.entries(c.alternates).map(([l, slug]) => [
        l,
        absolute(routes.course(l as Locale, slug!)),
      ]),
    ),
    concepts: c.concepts.map((k) => ({
      id: k.id,
      slug: k.slug,
      order: k.order,
      title: k.title,
      objective: k.objective,
      minutes: k.minutes,
      practiceType: k.practiceType,
      url: absolute(routes.concept(locale, c.slug, k.slug)),
    })),
  };
}

export async function getConcept(
  locale: Locale,
  courseIdOrSlug: string,
  conceptIdOrSlug: string,
  format: 'markdown' | 'html' | 'both' = 'both',
): Promise<ConceptDto | null> {
  const course = await findCourse(locale, courseIdOrSlug);
  if (!course) return null;
  const ref = course.concepts.find((k) => k.slug === conceptIdOrSlug || k.id === conceptIdOrSlug);
  if (!ref) return null;
  const k = await data.getConcept(locale, course.id, ref.slug);
  if (!k) return null;
  const url = absolute(routes.concept(locale, course.slug, k.slug));
  return {
    id: k.id,
    locale,
    slug: k.slug,
    order: k.order,
    title: k.title,
    minutes: k.minutes,
    url,
    course: {
      id: course.id,
      slug: course.slug,
      title: course.title,
      url: absolute(routes.course(locale, course.slug)),
    },
    one: {
      objective: k.objective,
      notion: {
        ...(format !== 'html' ? { markdown: k.notion.markdown } : {}),
        ...(format !== 'markdown' ? { html: k.notion.html } : {}),
        headings: k.notion.headings,
        wordCount: k.notion.wordCount,
        readingMinutes: k.notion.readingMinutes,
      },
      execution: {
        type: k.practice.type,
        title: k.practice.title,
        passThreshold: k.practice.passThreshold,
        attemptsPerDay: k.practice.maxAttemptsPerDay,
        practiceUrl: `${url}#execution`,
        embedUrl: absolute(`/${locale}/embed/courses/${course.slug}/${k.slug}`),
      },
    },
  };
}

export async function listTerms(locale: Locale, kind?: TaxonomyKind): Promise<TermDetailDto[]> {
  return (await data.listTerms(locale, kind)).map((t) => ({
    ...term(locale, t),
    description: t.description,
    courseCount: t.courseCount,
  }));
}

export async function getTerm(locale: Locale, kind: TaxonomyKind, slug: string) {
  const res = await data.getTerm(locale, kind, slug);
  if (!res) return null;
  return {
    ...term(locale, res.term),
    description: res.term.description,
    courseCount: res.term.courseCount,
    courses: res.courses.map((c) => courseSummary(locale, c)),
    paths: res.paths.map((p) => pathSummary(locale, p)),
    related: res.related.map((t) => term(locale, t)),
    children: res.children.map((t) => term(locale, t)),
  };
}

export async function listPaths(locale: Locale): Promise<PathSummaryDto[]> {
  return (await data.listPaths(locale)).map((p) => pathSummary(locale, p));
}

export async function getPath(locale: Locale, slug: string): Promise<PathDto | null> {
  const p = await data.getPath(locale, slug);
  if (!p) return null;
  return {
    ...pathSummary(locale, p),
    courses: p.courses.map((c, i) => ({ ...courseSummary(locale, c), day: i + 1 })),
  };
}

export async function listSpecializations(locale: Locale): Promise<SpecializationSummaryDto[]> {
  return (await data.listSpecializations(locale)).map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    summary: s.summary,
    url: absolute(routes.specialization(locale, s.slug)),
  }));
}

export async function getSpecialization(
  locale: Locale,
  slug: string,
): Promise<SpecializationDto | null> {
  const s = await data.getSpecialization(locale, slug);
  if (!s) return null;
  let day = 0;
  return {
    id: s.id,
    slug: s.slug,
    title: s.title,
    summary: s.summary,
    url: absolute(routes.specialization(locale, s.slug)),
    outcomes: s.outcomes,
    days: s.courseCount,
    minutes: s.minutes,
    paths: s.paths.map((p) => ({
      ...pathSummary(locale, p),
      courses: p.courses.map((c) => ({ ...courseSummary(locale, c), day: ++day })),
    })),
  };
}

export async function search(locale: Locale, q: string, limit = 10): Promise<SearchHitDto[]> {
  if (q.trim().length < 2) return [];
  return (await data.search(locale, q, limit)).map((h) => ({
    type: h.type,
    title: h.title,
    summary: h.summary,
    url: absolute(hitHref(locale, h)),
    score: h.score,
  }));
}

export async function recommendNext(
  locale: Locale,
  courseIdOrSlug: string,
): Promise<RecommendationDto[] | null> {
  const course = await findCourse(locale, courseIdOrSlug);
  if (!course) return null;
  return (await data.recommend(locale, course.id)).map((r) => ({
    ...courseSummary(locale, r),
    reasons: r.reasons,
  }));
}
