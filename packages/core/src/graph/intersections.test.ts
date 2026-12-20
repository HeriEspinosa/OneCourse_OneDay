import { describe, expect, it } from 'vitest';
import { computeIntersections, type IntersectionCourse } from './intersections';

const dev = { id: 'dev', kind: 'PROFESSION' as const };
const analyst = { id: 'analyst', kind: 'PROFESSION' as const };
const js = { id: 'js', kind: 'TECHNOLOGY' as const };
const sql = { id: 'sql', kind: 'TECHNOLOGY' as const };
const retail = { id: 'retail', kind: 'INDUSTRY' as const };
const branch = { id: 'tech', kind: 'BRANCH' as const };

describe('computeIntersections', () => {
  it('crea páginas solo con suficientes cursos y sin duplicar otra faceta', () => {
    const courses: IntersectionCourse[] = [
      { id: 'c1', terms: [dev, js, branch, retail] },
      { id: 'c2', terms: [dev, js, branch] },
      { id: 'c3', terms: [dev, sql, retail] },
      { id: 'c4', terms: [analyst, sql, retail] },
      { id: 'c5', terms: [analyst, js] },
    ];
    const pairs = computeIntersections(courses);
    // dev × js: 2 cursos, menos que dev (3) y que js (3) → página.
    expect(pairs).toContainEqual({
      professionId: 'dev',
      termId: 'js',
      kind: 'TECHNOLOGY',
      courseIds: ['c1', 'c2'],
    });
    // dev × retail: 2 cursos, menos que dev (3) y que retail (3) → página.
    expect(pairs).toContainEqual({
      professionId: 'dev',
      termId: 'retail',
      kind: 'INDUSTRY',
      courseIds: ['c1', 'c3'],
    });
    // Las ramas no se combinan; con un solo curso no hay página.
    expect(pairs.some((p) => p.termId === 'tech' || p.termId === 'sql')).toBe(false);
    expect(pairs).toHaveLength(2);
  });

  it('no crea una intersección idéntica a la página de la profesión o del término', () => {
    const courses: IntersectionCourse[] = [
      { id: 'c1', terms: [dev, js] },
      { id: 'c2', terms: [dev, js] },
      { id: 'c3', terms: [analyst, js] },
    ];
    // dev × js tiene los mismos cursos que la página de dev: sería contenido duplicado.
    expect(computeIntersections(courses)).toEqual([]);
  });
});
