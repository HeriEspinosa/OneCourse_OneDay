import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { COURSE_LEVELS, RELATION_TYPES } from '@one/core';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { z } from 'zod';

/**
 * Valida el grafo de cursos de `content/` sin base de datos.
 *
 * `{ type: PREREQUISITE, to: X }` se declara en el curso que ES prerrequisito de X. Es fácil leerlo
 * al revés («este curso requiere X») y entonces la ficha de un curso avanzado recomienda, como
 * «desbloqueado», el curso básico que el alumno ya debería dominar.
 */

const contentDir = path.resolve(import.meta.dirname, '../../../../content');
const readYaml = (file: string): unknown =>
  parse(readFileSync(path.join(contentDir, file), 'utf8'));

const courseSchema = z.object({
  level: z.enum(COURSE_LEVELS),
  relations: z.array(z.object({ type: z.enum(RELATION_TYPES), to: z.string() })).default([]),
});
const pathsSchema = z.array(z.object({ key: z.string(), items: z.array(z.string()) }));

const courses = new Map(
  globSync('courses/*/course.yaml', { cwd: contentDir }).map((file) => [
    path.basename(path.dirname(file)),
    courseSchema.parse(readYaml(file)),
  ]),
);
const learningPaths = pathsSchema.parse(readYaml('paths.yaml'));

const relations = [...courses].flatMap(([from, course]) =>
  course.relations.map(({ type, to }) => ({ from, to, type })),
);
const prerequisites = relations.filter((r) => r.type === 'PREREQUISITE');
const label = (r: { from: string; to: string }) => `${r.from} → ${r.to}`;

describe('relaciones entre cursos de content/', () => {
  it('todas las relaciones y rutas apuntan a cursos que existen', () => {
    const missing = [
      ...relations.filter((r) => !courses.has(r.to)).map(label),
      ...learningPaths.flatMap((p) =>
        p.items.filter((key) => !courses.has(key)).map((key) => `${p.key} → ${key}`),
      ),
    ];
    expect(missing).toEqual([]);
  });

  it('un prerrequisito nunca tiene más nivel que el curso que habilita', () => {
    const levelOf = (key: string) => COURSE_LEVELS.indexOf(courses.get(key)!.level);
    expect(prerequisites.filter((r) => levelOf(r.from) > levelOf(r.to)).map(label)).toEqual([]);
  });

  it('un prerrequisito va antes que el curso que habilita en todas las rutas', () => {
    const contradictions = prerequisites.flatMap((r) =>
      learningPaths
        .filter(
          ({ items }) =>
            items.includes(r.from) &&
            items.includes(r.to) &&
            items.indexOf(r.from) > items.indexOf(r.to),
        )
        .map((p) => `${label(r)} (ruta ${p.key})`),
    );
    expect(contradictions).toEqual([]);
  });

  it('ningún prerrequisito contradice otra relación con orden (PREREQUISITE o NEXT)', () => {
    const contradictions = prerequisites.filter((r) =>
      relations.some((o) => o.type !== 'RELATED' && o.from === r.to && o.to === r.from),
    );
    expect(contradictions.map(label)).toEqual([]);
  });
});
