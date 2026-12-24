import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'yaml';
import { LOCALES, type Locale, type RelationType } from '@one/core';
import { findTruncatedTexts, readCourseFiles, type UploadedTextFile } from '@one/content';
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
 *
 * Reutiliza el parser puro `readCourseFiles` de `@one/content`, el mismo que usa
 * la importación web de Studio, para mantener una única fuente de verdad.
 */

async function readYaml<T>(file: string): Promise<T> {
  return parse(await readFile(file, 'utf8')) as T;
}

export interface ContentBundle {
  terms: TermInput[];
  paths: SequenceInput[];
  specializations: SequenceInput[];
  courses: Array<
    CourseDraftInput & { relations: Array<{ type: RelationType; to: string }>; dir: string }
  >;
}

const CONCEPT_FILES = new Set([
  ...(LOCALES as readonly Locale[]).map((l) => `${l}.md`),
  'concept.yaml',
  'practice.yaml',
]);

/** Recoge en memoria los archivos relevantes de una carpeta de curso para pasarlos a `readCourseFiles`. */
async function collectCourseFiles(dir: string, dirName: string): Promise<UploadedTextFile[]> {
  const files: UploadedTextFile[] = [];
  const courseYaml = path.join(dir, 'course.yaml');
  if (existsSync(courseYaml)) {
    files.push({ path: `${dirName}/course.yaml`, content: await readFile(courseYaml, 'utf8') });
  }

  const conceptDirs = (await readdir(dir, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const conceptDir of conceptDirs) {
    const cdir = path.join(dir, conceptDir);
    const entries = await readdir(cdir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || !CONCEPT_FILES.has(entry.name)) continue;
      files.push({
        path: `${dirName}/${conceptDir}/${entry.name}`,
        content: await readFile(path.join(cdir, entry.name), 'utf8'),
      });
    }
  }
  return files;
}

export async function readContentFolder(root: string, only?: string): Promise<ContentBundle> {
  const optional = async <T>(name: string, fallback: T): Promise<T> => {
    const file = path.join(root, name);
    return existsSync(file) ? ((await readYaml<T>(file)) ?? fallback) : fallback;
  };

  const terms = await optional<TermInput[]>('taxonomy.yaml', []);
  const paths = await optional<SequenceInput[]>('paths.yaml', []);
  const specializations = await optional<SequenceInput[]>('specializations.yaml', []);

  // Una coma sin comillas corta el texto sin que YAML dé error: mejor detener la importación que publicarlo.
  const truncated = findTruncatedTexts([...terms, ...paths, ...specializations]);
  if (truncated.length) {
    throw new Error(
      `Textos cortados por una coma sin comillas (escríbelos entre comillas):\n${truncated.join('\n')}`,
    );
  }

  const coursesDir = path.join(root, 'courses');
  const courseDirs = existsSync(coursesDir)
    ? (await readdir(coursesDir, { withFileTypes: true }))
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
    : [];

  const courses: ContentBundle['courses'] = [];
  for (const dirName of courseDirs) {
    if (only && dirName !== only) continue;
    const dir = path.join(coursesDir, dirName);
    const files = await collectCourseFiles(dir, dirName);
    const parsed = readCourseFiles(files, { defaultMinutes: 0 });
    if (parsed.errors.length) {
      throw new Error(`Error al leer ${dir}:\n${parsed.errors.join('\n')}`);
    }
    const course = parsed.courses[0] as
      (CourseDraftInput & { relations: Array<{ type: RelationType; to: string }> }) | undefined;
    if (course) courses.push({ ...course, dir });
  }

  return { terms, paths, specializations, courses };
}
