import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { LOCALES } from '@one/core';
import { parseFrontmatter } from '@one/content';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { RENAMED_CONCEPTS, renamedConceptRedirects } from './renamed-concepts';

const coursesDir = path.resolve(import.meta.dirname, '../../../../content/courses');

/** Slugs de conceptos por curso, leídos de `content/` tal como los publica la importación. */
function contentSlugs(locale: 'es' | 'en') {
  const courses = new Map<string, Set<string>>();
  for (const file of globSync('*/course.yaml', { cwd: coursesDir })) {
    const meta = parse(readFileSync(path.join(coursesDir, file), 'utf8')) as {
      translations: Record<string, { slug: string }>;
    };
    const dir = path.join(coursesDir, path.dirname(file));
    const slugs = globSync(`*/${locale}.md`, { cwd: dir }).map(
      (md) =>
        parseFrontmatter<{ slug: string }>(readFileSync(path.join(dir, md), 'utf8')).data.slug,
    );
    courses.set(meta.translations[locale]!.slug, new Set(slugs as string[]));
  }
  return courses;
}

describe('conceptos renombrados', () => {
  it.each(LOCALES)('cada redirección en %s lleva a un concepto que existe', (locale) => {
    const courses = contentSlugs(locale);
    for (const [course, slugs] of Object.entries(RENAMED_CONCEPTS[locale])) {
      for (const [from, to] of Object.entries(slugs)) {
        expect(courses.get(course)?.has(to), `${course}/${to}`).toBe(true);
        expect(courses.get(course)?.has(from), `${course}/${from} sigue en uso`).toBe(false);
      }
    }
  });

  it('usa las rutas públicas localizadas y es permanente', () => {
    expect(renamedConceptRedirects()).toContainEqual({
      source: '/es/cursos/typescript-esencial/tipos-e-inferencia',
      destination: '/es/cursos/typescript-esencial/tipos',
      permanent: true,
    });
  });
});
