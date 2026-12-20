import type { RelationType, TaxonomyKind } from '../domain';

/**
 * "Cada cosa te lleva a otra": calcula el siguiente paso de aprendizaje
 * a partir del grafo (rutas, relaciones explícitas y taxonomías compartidas).
 */

export interface GraphCourse {
  id: string;
  terms: Array<{ id: string; kind: TaxonomyKind }>;
}

export interface GraphRelation {
  fromId: string;
  toId: string;
  type: RelationType;
}

export interface GraphPath {
  id: string;
  courseIds: string[];
}

export type NextReason = 'path-next' | 'next' | 'unlocks' | 'related' | 'shared-terms';

export interface NextStep {
  courseId: string;
  score: number;
  reasons: NextReason[];
  pathId?: string;
  sharedTermIds: string[];
}

export interface RecommendNextInput {
  currentCourseId: string;
  courses: GraphCourse[];
  relations: GraphRelation[];
  paths: GraphPath[];
  completedCourseIds?: Iterable<string>;
  limit?: number;
}

const WEIGHTS: Record<Exclude<NextReason, 'shared-terms'>, number> = {
  'path-next': 100,
  next: 90,
  unlocks: 80,
  related: 60,
};

const TERM_WEIGHTS: Record<TaxonomyKind, number> = {
  TECHNOLOGY: 14,
  PROFESSION: 12,
  SECTION: 10,
  INDUSTRY: 8,
  BRANCH: 4,
};

export function recommendNext(input: RecommendNextInput): NextStep[] {
  const { currentCourseId, limit = 4 } = input;
  const completed = new Set(input.completedCourseIds ?? []);
  const byId = new Map(input.courses.map((c) => [c.id, c]));
  const current = byId.get(currentCourseId);
  const steps = new Map<string, NextStep>();

  const add = (courseId: string, reason: NextReason, score: number, extra?: Partial<NextStep>) => {
    if (courseId === currentCourseId || completed.has(courseId) || !byId.has(courseId)) return;
    const step = steps.get(courseId) ?? { courseId, score: 0, reasons: [], sharedTermIds: [] };
    if (!step.reasons.includes(reason)) {
      step.reasons.push(reason);
      step.score += score;
    }
    if (extra?.pathId && !step.pathId) step.pathId = extra.pathId;
    if (extra?.sharedTermIds) step.sharedTermIds = extra.sharedTermIds;
    steps.set(courseId, step);
  };

  for (const path of input.paths) {
    const index = path.courseIds.indexOf(currentCourseId);
    if (index === -1) continue;
    // Primer curso no completado después del actual en la ruta.
    const next = path.courseIds.slice(index + 1).find((id) => !completed.has(id));
    if (next) add(next, 'path-next', WEIGHTS['path-next'], { pathId: path.id });
  }

  for (const rel of input.relations) {
    if (rel.fromId === currentCourseId && rel.type === 'NEXT') add(rel.toId, 'next', WEIGHTS.next);
    if (rel.type === 'RELATED') {
      if (rel.fromId === currentCourseId) add(rel.toId, 'related', WEIGHTS.related);
      if (rel.toId === currentCourseId) add(rel.fromId, 'related', WEIGHTS.related);
    }
    // Relación PREREQUISITE: from es prerrequisito de to → terminar "from" desbloquea "to".
    if (rel.type === 'PREREQUISITE' && rel.fromId === currentCourseId)
      add(rel.toId, 'unlocks', WEIGHTS.unlocks);
  }

  if (current) {
    const currentTerms = new Map(current.terms.map((t) => [t.id, t.kind]));
    for (const course of input.courses) {
      const shared = course.terms.filter((t) => currentTerms.has(t.id));
      if (!shared.length) continue;
      const score = shared.reduce((sum, t) => sum + TERM_WEIGHTS[t.kind], 0);
      add(course.id, 'shared-terms', score, { sharedTermIds: shared.map((t) => t.id) });
    }
  }

  return [...steps.values()]
    .sort((a, b) => b.score - a.score || a.courseId.localeCompare(b.courseId))
    .slice(0, limit);
}
