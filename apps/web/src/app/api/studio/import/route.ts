import { z } from 'zod';
import { describeIssue, isLocale, type Locale } from '@one/core';
import { parseCoursePackageText, readCourseFiles } from '@one/content';
import { CoursePackageSchema } from '@one/contracts';
import { getDb, importCourseBundle, publishWithAudit, recordAudit, reindexGraph } from '@one/db';
import { revalidateCatalog } from '@/lib/publishing';
import { getCodeRunner } from '@/lib/services';
import { getSessionUser } from '@/lib/session';

const MAX_BODY_BYTES = 4 * 1024 * 1024;

const importBodySchema = z.object({
  mode: z.enum(['folder', 'package']),
  action: z.enum(['preview', 'commit']),
  locale: z.enum(['es', 'en']).default('es'),
  onConflict: z.enum(['error', 'overwrite', 'copy']).default('error'),
  publish: z.boolean().default(false),
  files: z
    .array(z.object({ path: z.string().min(1).max(400), content: z.string().max(1_000_000) }))
    .max(500)
    .optional(),
  text: z.string().max(MAX_BODY_BYTES).optional(),
  format: z.enum(['json', 'yaml']).optional(),
});

export interface ImportCoursePreviewItem {
  index: number;
  key: string;
  title: string;
  locales: string[];
  concepts: number;
  minutes: number;
  exists: boolean;
  missingTerms: string[];
  errors: string[];
}

export interface ImportCourseCommitItem {
  key: string;
  courseId?: string;
  ok: boolean;
  conflict?: boolean;
  missingTerms: string[];
  warnings: string[];
  errors: string[];
  published?: boolean;
  publishErrors?: string[];
}

function formatZodErrors(error: z.ZodError): string[] {
  return error.issues.slice(0, 12).map((issue) => {
    const path = issue.path.length ? `${issue.path.join('.')}: ` : '';
    return `${path}${issue.message}`;
  });
}

/** Previsualiza o importa cursos completos (carpeta nativa `content/` o paquete JSON/YAML). */
export async function POST(request: Request) {
  const user = await getSessionUser({ fresh: true });
  if (!user || (user.role !== 'EDITOR' && user.role !== 'ADMIN')) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    return Response.json({ error: 'payload-too-large' }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return Response.json({ error: 'invalid-json' }, { status: 400 });
  }

  const parsedBody = importBodySchema.safeParse(json);
  if (!parsedBody.success) {
    return Response.json(
      { error: 'invalid-request', details: formatZodErrors(parsedBody.error) },
      { status: 400 },
    );
  }

  const { mode, action, onConflict, publish, files, text, format } = parsedBody.data;
  const uiLocale: Locale = isLocale(parsedBody.data.locale) ? parsedBody.data.locale : 'es';

  const extracted =
    mode === 'folder'
      ? readCourseFiles(files ?? [])
      : parseCoursePackageText(text ?? '', format ?? 'yaml');

  if (!extracted.courses.length) {
    return Response.json({ parseErrors: extracted.errors, items: [] }, { status: 200 });
  }

  const db = getDb();

  if (action === 'preview') {
    const items: ImportCoursePreviewItem[] = [];
    for (const [index, raw] of extracted.courses.entries()) {
      const checked = CoursePackageSchema.safeParse(raw);
      if (!checked.success) {
        const rec = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
        items.push({
          index,
          key: typeof rec.key === 'string' ? rec.key : `curso-${index + 1}`,
          title: '—',
          locales: [],
          concepts: Array.isArray(rec.concepts) ? rec.concepts.length : 0,
          minutes: 0,
          exists: false,
          missingTerms: [],
          errors: formatZodErrors(checked.error),
        });
        continue;
      }

      const pkg = checked.data;
      const [existing, foundTerms] = await Promise.all([
        db.course.findUnique({ where: { key: pkg.key }, select: { id: true } }),
        pkg.terms.length
          ? db.taxonomyTerm.findMany({ where: { key: { in: pkg.terms } }, select: { key: true } })
          : Promise.resolve([]),
      ]);
      const foundSet = new Set(foundTerms.map((t) => t.key));
      const missingTerms = [...new Set(pkg.terms)].filter((k) => !foundSet.has(k));
      const locales = (['es', 'en'] as const).filter((l) => Boolean(pkg.translations[l]));
      const title =
        pkg.translations[uiLocale]?.title ??
        pkg.translations.es?.title ??
        pkg.translations.en?.title ??
        pkg.key;

      items.push({
        index,
        key: pkg.key,
        title,
        locales,
        concepts: pkg.concepts.length,
        minutes: pkg.concepts.reduce((sum, c) => sum + c.minutes, 0),
        exists: Boolean(existing),
        missingTerms,
        errors: [],
      });
    }
    return Response.json({ parseErrors: extracted.errors, items });
  }

  // action === 'commit'
  const results: ImportCourseCommitItem[] = [];
  const tags = new Set<string>(['catalog', 'graph', 'search']);
  const runner = publish ? await getCodeRunner() : undefined;

  for (const [index, raw] of extracted.courses.entries()) {
    const checked = CoursePackageSchema.safeParse(raw);
    if (!checked.success) {
      results.push({
        key: `curso-${index + 1}`,
        ok: false,
        missingTerms: [],
        warnings: [],
        errors: formatZodErrors(checked.error),
      });
      continue;
    }

    const pkg = checked.data;
    const imported = await importCourseBundle(db, pkg, { authorId: user.id, onConflict });
    if (!imported.ok || !imported.courseId || !imported.key) {
      results.push({
        key: pkg.key,
        ok: false,
        conflict: imported.conflict,
        missingTerms: imported.missingTerms,
        warnings: imported.warnings,
        errors: imported.conflict ? ['conflict'] : [],
      });
      continue;
    }

    let published = false;
    const publishErrors: string[] = [];
    if (publish) {
      const pub = await publishWithAudit(db, {
        courseId: imported.courseId,
        actorId: user.id,
        runner,
      });
      published = pub.published;
      pub.tags.forEach((t) => tags.add(t));
      if (!pub.published) {
        for (const issue of pub.report.issues.filter((i) => i.severity === 'error')) {
          publishErrors.push(describeIssue(issue, uiLocale));
        }
      }
    }

    results.push({
      key: imported.key,
      courseId: imported.courseId,
      ok: true,
      missingTerms: [],
      warnings: imported.warnings,
      errors: [],
      published,
      publishErrors: publishErrors.length ? publishErrors : undefined,
    });
  }

  const succeeded = results.filter((r) => r.ok);
  if (succeeded.length) {
    await reindexGraph(db);
    revalidateCatalog([...tags]);
    await recordAudit(db, {
      actorId: user.id,
      action: 'course.import',
      targetType: 'Course',
      summary: `Importó ${succeeded.length} curso(s) (${mode}): ${succeeded.map((r) => r.key).join(', ')}`,
      meta: { mode, onConflict, publish, keys: succeeded.map((r) => r.key) },
    });
  }

  return Response.json({ parseErrors: extracted.errors, results });
}
