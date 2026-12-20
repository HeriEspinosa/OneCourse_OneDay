import type { TaxonomyKind } from '../domain';

/** Facetas que se combinan con una profesión para formar páginas de intersección. */
export const INTERSECTION_KINDS = [
  'TECHNOLOGY',
  'SECTION',
  'INDUSTRY',
] as const satisfies readonly TaxonomyKind[];
export type IntersectionKind = (typeof INTERSECTION_KINDS)[number];

/** Mínimo de cursos para que una intersección merezca página propia (evita contenido delgado). */
export const MIN_INTERSECTION_COURSES = 2;

export interface IntersectionCourse {
  id: string;
  terms: Array<{ id: string; kind: TaxonomyKind }>;
}

export interface IntersectionPair {
  professionId: string;
  termId: string;
  kind: IntersectionKind;
  courseIds: string[];
}

const isIntersectionKind = (kind: TaxonomyKind): kind is IntersectionKind =>
  (INTERSECTION_KINDS as readonly string[]).includes(kind);

/**
 * Pares profesión × (tecnología | sección | industria) que merecen página:
 * al menos `min` cursos y ESTRICTAMENTE menos que la profesión y que el término por separado.
 * Si coincidiera con alguno, la página sería un duplicado de la de esa faceta.
 */
export function computeIntersections(
  courses: IntersectionCourse[],
  min = MIN_INTERSECTION_COURSES,
): IntersectionPair[] {
  const perTerm = new Map<string, number>();
  const pairs = new Map<string, IntersectionPair>();
  for (const course of courses) {
    const termIds = new Set(course.terms.map((t) => t.id));
    for (const id of termIds) perTerm.set(id, (perTerm.get(id) ?? 0) + 1);
    const professions = course.terms.filter((t) => t.kind === 'PROFESSION');
    const others = course.terms.filter((t) => isIntersectionKind(t.kind));
    for (const profession of professions) {
      for (const other of others) {
        const key = `${profession.id}:${other.id}`;
        const pair = pairs.get(key) ?? {
          professionId: profession.id,
          termId: other.id,
          kind: other.kind as IntersectionKind,
          courseIds: [],
        };
        if (!pair.courseIds.includes(course.id)) pair.courseIds.push(course.id);
        pairs.set(key, pair);
      }
    }
  }
  return [...pairs.values()]
    .filter(
      (p) =>
        p.courseIds.length >= min &&
        p.courseIds.length < (perTerm.get(p.professionId) ?? 0) &&
        p.courseIds.length < (perTerm.get(p.termId) ?? 0),
    )
    .sort(
      (a, b) =>
        b.courseIds.length - a.courseIds.length ||
        a.professionId.localeCompare(b.professionId) ||
        a.termId.localeCompare(b.termId),
    );
}
