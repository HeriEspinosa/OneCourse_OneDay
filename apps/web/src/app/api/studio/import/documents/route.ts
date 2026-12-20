import { z } from 'zod';
import { COURSE_LEVELS, isLocale, slugify, type Locale } from '@one/core';
import { parseFrontmatter } from '@one/content';
import { getDb, recordAudit, upsertCourseDraft, type CourseDraftInput } from '@one/db';
import { getSessionUser } from '@/lib/session';
import { MAX_UPLOAD_BYTES, putObject, storageKey } from '@/lib/storage';

const MAX_DOCS = 8;

const metaSchema = z.object({
  title: z.string().trim().min(3).max(160),
  level: z.enum(COURSE_LEVELS).default('BEGINNER'),
  locale: z.enum(['es', 'en']).default('es'),
});

function titleFromFilename(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/^\d+[-_\s]+/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
}

function firstHeading(markdown: string): string | null {
  const match = /^#\s+(.+)$/m.exec(markdown);
  return match?.[1]?.trim() || null;
}

/**
 * Crea un borrador de curso a partir de 1 a 8 documentos Markdown (.md) o PDF (.pdf).
 * Cada archivo se convierte en un concepto inicial; los PDF se guardan como Asset y se extrae su texto.
 */
export async function POST(request: Request) {
  const user = await getSessionUser({ fresh: true });
  if (!user || (user.role !== 'EDITOR' && user.role !== 'ADMIN')) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }

  const form = await request.formData();
  const parsed = metaSchema.safeParse({
    title: String(form.get('title') ?? ''),
    level: String(form.get('level') ?? 'BEGINNER'),
    locale: String(form.get('locale') ?? 'es'),
  });
  if (!parsed.success) {
    return Response.json({ error: 'invalid-meta' }, { status: 400 });
  }

  const rawFiles = form.getAll('files').filter((f): f is File => f instanceof File);
  if (!rawFiles.length || rawFiles.length > MAX_DOCS) {
    return Response.json({ error: 'invalid-file-count', max: MAX_DOCS }, { status: 400 });
  }

  const db = getDb();
  const locale: Locale = isLocale(parsed.data.locale) ? parsed.data.locale : 'es';
  const baseKey = slugify(parsed.data.title) || `curso-${Date.now().toString(36)}`;
  const existing = await db.course.findUnique({ where: { key: baseKey }, select: { id: true } });
  const key = existing ? `${baseKey}-${Date.now().toString(36).slice(-4)}` : baseKey;

  const concepts: CourseDraftInput['concepts'] = [];
  const usedKeys = new Set<string>();

  for (const [index, file] of rawFiles.entries()) {
    if (file.size > MAX_UPLOAD_BYTES) {
      return Response.json({ error: 'file-too-large', file: file.name }, { status: 413 });
    }
    const lower = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lower.endsWith('.pdf');
    const isMd =
      lower.endsWith('.md') || lower.endsWith('.markdown') || file.type === 'text/markdown';
    if (!isPdf && !isMd) {
      return Response.json({ error: 'unsupported-type', file: file.name }, { status: 415 });
    }

    let conceptTitle = titleFromFilename(file.name) || `Concepto ${index + 1}`;
    let source: string;
    let sourceFormat: 'MARKDOWN' | 'PDF';

    if (isMd) {
      sourceFormat = 'MARKDOWN';
      const text = await file.text();
      const { data, body } = parseFrontmatter<{ title?: string }>(text);
      conceptTitle = String(data.title ?? '').trim() || firstHeading(body) || conceptTitle;
      source = `${body.trim()}\n`;
    } else {
      sourceFormat = 'PDF';
      const bytes = new Uint8Array(await file.arrayBuffer());
      const keyPath = storageKey(file.name);
      const url = await putObject(keyPath, bytes, file.type || 'application/pdf');
      const asset = await db.asset.create({
        data: {
          kind: 'PDF',
          url,
          storageKey: keyPath,
          mime: file.type || 'application/pdf',
          size: file.size,
          title: conceptTitle,
        },
      });
      const { pdfToMarkdownDraft } = await import('@one/content/pdf');
      const extracted = await pdfToMarkdownDraft(bytes);
      source = `::pdf[${conceptTitle}]{asset="${asset.id}"}\n\n${extracted.markdown}\n`;
    }

    let conceptKey = slugify(conceptTitle) || `concepto-${index + 1}`;
    while (usedKeys.has(conceptKey)) conceptKey = `${conceptKey}-${index + 1}`;
    usedKeys.add(conceptKey);

    concepts.push({
      key: conceptKey,
      minutes: 30,
      translations: {
        [locale]: {
          title: conceptTitle,
          slug: slugify(conceptTitle) || conceptKey,
          objective: '',
          source,
          sourceFormat,
        },
      },
    });
  }

  const courseId = await upsertCourseDraft(
    db,
    {
      key,
      level: parsed.data.level,
      terms: [],
      translations: {
        [locale]: {
          title: parsed.data.title,
          slug: slugify(parsed.data.title) || key,
          summary: '',
          outcomes: [],
        },
      },
      concepts,
    },
    user.id,
  );

  await recordAudit(db, {
    actorId: user.id,
    action: 'course.import.documents',
    targetType: 'Course',
    targetId: courseId,
    summary: `Creó curso «${key}» desde ${rawFiles.length} documento(s)`,
  });

  return Response.json({ id: courseId, key });
}
