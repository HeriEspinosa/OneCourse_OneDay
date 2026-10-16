import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'yaml';
import { LOCALES, type CourseLevel, type Locale, type RelationType } from '@one/core';
import { parseFrontmatter } from '@one/content';
import type { CourseDraftInput, SequenceInput, TermInput } from '@one/db';

/**
 * Formato "contenido como código":
 *
 * content/
 *   taxonomy.yaml · paths.yaml · specializations.yaml
 *   courses/<curso>/
 *     course.yaml
 *     01-<concepto>/
 *       es.md · en.md       ← frontmatter: title, slug, objective (O) · cuerpo: Noción (N)
 *       practice.yaml       ← Ejecución (E)
 *       concept.yaml        ← opcional: minutes
 */

async function readYaml<T>(file: string): Promise<T> {
  return parse(await readFile(file, 'utf8')) as T;
}

export interface ContentBundle {
  terms: TermInput[];
  paths: SequenceInput[];
  specializations: SequenceInput[];
  courses: Array<CourseDraftInput & { relations: Array<{ type: RelationType; to: string }>; dir: string }>;
}

export async function readContentFolder(root: string, only?: string): Promise<ContentBundle> {
  const optional = async <T>(name: string, fallback: T): Promise<T> => {
    const file = path.join(root, name);
    return existsSync(file) ? ((await readYaml<T>(file)) ?? fallback) : fallback;
  };

  const terms = await optional<TermInput[]>('taxonomy.yaml', []);
  const paths = await optional<SequenceInput[]>('paths.yaml', []);
  const specializations = await optional<SequenceInput[]>('specializations.yaml', []);

  const coursesDir = path.join(root, 'courses');
  const courseDirs = existsSync(coursesDir)
    ? (await readdir(coursesDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];

  const courses: ContentBundle['courses'] = [];
  for (const dirName of courseDirs) {
    if (only && dirName !== only) continue;
    const dir = path.join(coursesDir, dirName);
    const meta = await readYaml<{
      key?: string;
      level?: CourseLevel;
      terms?: string[];
      relations?: Array<{ type: RelationType; to: string }>;
      translations: CourseDraftInput['translations'];
    }>(path.join(dir, 'course.yaml'));

    const conceptDirs = (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
    const concepts: CourseDraftInput['concepts'] = [];
    for (const conceptDir of conceptDirs) {
      const cdir = path.join(dir, conceptDir);
      const translations: CourseDraftInput['concepts'][number]['translations'] = {};
      let minutes: number | undefined;
      for (const locale of LOCALES as readonly Locale[]) {
        const file = path.join(cdir, `${locale}.md`);
        if (!existsSync(file)) continue;
        const { data, body } = parseFrontmatter<{ title: string; slug: string; objective: string; minutes?: number }>(await readFile(file, 'utf8'));
        translations[locale] = { title: data.title, slug: data.slug, objective: data.objective, source: body.trim() + '\n' };
        minutes ??= data.minutes;
      }
      const conceptMeta = existsSync(path.join(cdir, 'concept.yaml')) ? await readYaml<{ minutes?: number }>(path.join(cdir, 'concept.yaml')) : {};
      const practiceFile = path.join(cdir, 'practice.yaml');
      concepts.push({
        key: conceptDir.replace(/^\d+-/, ''),
        minutes: conceptMeta.minutes ?? minutes ?? 0,
        translations,
        practice: existsSync(practiceFile) ? await readYaml(practiceFile) : undefined,
        practiceSource: existsSync(practiceFile) ? await readFile(practiceFile, 'utf8') : undefined,
      });
    }

    courses.push({
      dir,
      key: meta.key ?? dirName,
      level: meta.level ?? 'BEGINNER',
      terms: meta.terms ?? [],
      relations: meta.relations ?? [],
      translations: meta.translations,
      concepts,
    });
  }

  return { terms, paths, specializations, courses };
}
