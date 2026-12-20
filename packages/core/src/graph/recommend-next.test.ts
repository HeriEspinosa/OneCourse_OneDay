import { describe, expect, it } from 'vitest';
import { recommendNext, type GraphCourse } from './recommend-next';

const courses: GraphCourse[] = [
  {
    id: 'js',
    terms: [
      { id: 'web', kind: 'SECTION' },
      { id: 'javascript', kind: 'TECHNOLOGY' },
    ],
  },
  {
    id: 'git',
    terms: [
      { id: 'web', kind: 'SECTION' },
      { id: 'dev', kind: 'PROFESSION' },
    ],
  },
  { id: 'ts', terms: [{ id: 'javascript', kind: 'TECHNOLOGY' }] },
  { id: 'react', terms: [{ id: 'web', kind: 'SECTION' }] },
  { id: 'sales', terms: [{ id: 'retail', kind: 'INDUSTRY' }] },
];

describe('recommendNext', () => {
  it('prioriza el siguiente curso de la ruta y luego el grafo explícito', () => {
    const steps = recommendNext({
      currentCourseId: 'js',
      courses,
      paths: [{ id: 'junior', courseIds: ['js', 'git', 'react'] }],
      relations: [
        { fromId: 'js', toId: 'ts', type: 'PREREQUISITE' },
        { fromId: 'react', toId: 'js', type: 'RELATED' },
      ],
    });
    expect(steps.map((s) => s.courseId)).toEqual(['git', 'ts', 'react']);
    expect(steps[0]).toMatchObject({ pathId: 'junior', reasons: ['path-next', 'shared-terms'] });
    expect(steps[1]!.reasons).toEqual(['unlocks', 'shared-terms']);
  });

  it('omite los cursos completados y salta al siguiente pendiente de la ruta', () => {
    const steps = recommendNext({
      currentCourseId: 'js',
      courses,
      paths: [{ id: 'junior', courseIds: ['js', 'git', 'react'] }],
      relations: [],
      completedCourseIds: ['git'],
    });
    expect(steps[0]).toMatchObject({ courseId: 'react', reasons: ['path-next', 'shared-terms'] });
    expect(steps.some((s) => s.courseId === 'git')).toBe(false);
  });

  it('nunca recomienda cursos sin conexión con el actual', () => {
    const steps = recommendNext({ currentCourseId: 'js', courses, paths: [], relations: [] });
    expect(steps.map((s) => s.courseId)).not.toContain('sales');
  });
});
