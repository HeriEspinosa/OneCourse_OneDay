import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import {
  isRatingSummaryPublic,
  type CourseLevel,
  type IntersectionKind,
  type Locale,
  type TaxonomyKind,
} from '@one/core';
import {
  catalogTags,
  createCatalog,
  getDb,
  getPlatformRatingSummary,
  platformRatingTag,
  type Catalog,
} from '@one/db';

/**
 * Lecturas públicas cacheadas. Todo el sitio, la API y el MCP leen por aquí.
 * Al publicar, `revalidateTag` invalida solo lo que cambió.
 */
const catalog = (): Catalog =>
  createCatalog(getDb(), { cards: listCourses, terms: listTerms, graph: getGraph });

/** Grafo completo del catálogo: lo comparten las recomendaciones de todos los cursos. */
async function getGraph() {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().getGraph();
}

export async function getCourse(locale: Locale, slug: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all);
  const course = await catalog().getCourse(locale, slug);
  if (course) cacheTag(catalogTags.course(course.id));
  return course;
}

export async function getCourseById(locale: Locale, id: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.course(id));
  return catalog().getCourseById(locale, id);
}

export async function getConcept(locale: Locale, courseId: string, slug: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.course(courseId));
  return catalog().getConcept(locale, courseId, slug);
}

export async function getConceptById(locale: Locale, conceptId: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all);
  return catalog().getConceptById(locale, conceptId);
}

export async function listCourses(
  locale: Locale,
  filter: { termId?: string; level?: CourseLevel } = {},
) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all);
  return catalog().listCourses(locale, filter);
}

export async function listTerms(locale: Locale, kind?: TaxonomyKind) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().listTerms(locale, kind);
}

export async function getTerm(locale: Locale, kind: TaxonomyKind, slug: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().getTerm(locale, kind, slug);
}

export async function listIntersections(locale: Locale, termId?: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().listIntersections(locale, termId);
}

export async function getIntersection(
  locale: Locale,
  profession: string,
  kind: IntersectionKind,
  term: string,
) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().getIntersection(locale, profession, kind, term);
}

export async function listPaths(locale: Locale) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().listPaths(locale);
}

export async function getPath(locale: Locale, slug: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().getPath(locale, slug);
}

export async function listSpecializations(locale: Locale) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().listSpecializations(locale);
}

export async function getSpecialization(locale: Locale, slug: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().getSpecialization(locale, slug);
}

export async function recommend(locale: Locale, courseId: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().recommend(locale, courseId);
}

export async function pathsForCourse(locale: Locale, courseId: string) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all, catalogTags.graph);
  const ids = await getDb().pathCourse.findMany({ where: { courseId }, select: { pathId: true } });
  const all = await listPaths(locale);
  return all.filter((p) => ids.some((i) => i.pathId === p.id));
}

/** "Un día, un curso": cambia cada día a medianoche UTC. */
export async function courseOfTheDay(locale: Locale) {
  'use cache';
  cacheLife('hours');
  cacheTag(catalogTags.all);
  return catalog().courseOfTheDay(locale, new Date());
}

export async function getStats(locale: Locale) {
  'use cache';
  cacheLife('hours');
  cacheTag(catalogTags.all);
  return catalog().stats(locale);
}

/**
 * Promedio público de valoraciones de la plataforma.
 * Devuelve `null` mientras no haya suficientes valoraciones para mostrarlo (ver `PLATFORM_RATING_RULES`).
 * Cada nueva valoración invalida `platformRatingTag`.
 */
export async function getPublicPlatformRating(): Promise<{
  average: number;
  count: number;
} | null> {
  'use cache';
  cacheLife('hours');
  cacheTag(platformRatingTag);
  const summary = await getPlatformRatingSummary(getDb());
  return isRatingSummaryPublic(summary) ? { average: summary.average, count: summary.count } : null;
}

export async function search(locale: Locale, query: string, limit = 12) {
  'use cache';
  cacheLife('minutes');
  cacheTag(catalogTags.search);
  return catalog().search(locale, query, limit);
}

export async function getSitemapData() {
  'use cache';
  cacheLife('hours');
  cacheTag(catalogTags.all, catalogTags.graph);
  return catalog().sitemap();
}

/** Slugs publicados para generateStaticParams (Cache Components exige al menos uno). */
export async function publishedSlugs(locale: Locale) {
  'use cache';
  cacheLife('max');
  cacheTag(catalogTags.all);
  const db = getDb();
  const [courses, concepts] = await Promise.all([
    db.publishedCourse.findMany({ where: { locale }, select: { courseId: true, slug: true } }),
    db.publishedConcept.findMany({ where: { locale }, select: { courseId: true, slug: true } }),
  ]);
  return { courses, concepts };
}
