'use server';

import { refresh } from 'next/cache';
import { z } from 'zod';
import {
  deleteCourse as deleteCourseDb,
  duplicateConcept as duplicateConceptDb,
  duplicateCourse as duplicateCourseDb,
  getDb,
  recordAudit,
} from '@one/db';
import { revalidateCatalog } from '@/lib/publishing';
import { requireEditor } from '@/lib/studio-auth';

const searchSchema = z.object({
  q: z.string().trim().max(120).default(''),
  locale: z.enum(['es', 'en']).default('es'),
});

const idSchema = z.string().min(1).max(128);

const deleteCourseSchema = z.object({
  courseId: idSchema,
  confirmKey: z.string().trim().min(1).max(128),
});

export interface StudioCourseHit {
  id: string;
  key: string;
  title: string;
  status: string;
}

/** Búsqueda rápida de cursos para la paleta de comandos (Ctrl+K) de Studio. */
export async function searchStudioCourses(
  query: string,
  locale: 'es' | 'en' = 'es',
): Promise<StudioCourseHit[]> {
  await requireEditor();
  const parsed = searchSchema.safeParse({ q: query, locale });
  if (!parsed.success) return [];
  const { q } = parsed.data;
  const db = getDb();
  const rows = await db.course.findMany({
    where: q
      ? {
          OR: [
            { key: { contains: q, mode: 'insensitive' } },
            { translations: { some: { title: { contains: q, mode: 'insensitive' } } } },
          ],
        }
      : undefined,
    orderBy: { updatedAt: 'desc' },
    take: 20,
    select: {
      id: true,
      key: true,
      status: true,
      translations: { select: { locale: true, title: true } },
    },
  });
  return rows.map((row) => ({
    id: row.id,
    key: row.key,
    status: row.status,
    title:
      (row.translations.find((tr) => tr.locale === parsed.data.locale) ?? row.translations[0])
        ?.title ?? row.key,
  }));
}

/** Duplica un curso completo como nuevo borrador y registra el evento en la bitácora. */
export async function duplicateCourseAction(
  courseId: string,
): Promise<{ ok: true; courseId: string; key: string } | { ok: false; error: string }> {
  const user = await requireEditor();
  const parsed = idSchema.safeParse(courseId);
  if (!parsed.success) return { ok: false, error: 'invalid-id' };
  const db = getDb();
  const created = await duplicateCourseDb(db, parsed.data, user.id);
  if (!created) return { ok: false, error: 'not-found' };
  await recordAudit(db, {
    actorId: user.id,
    action: 'course.duplicate',
    targetType: 'Course',
    targetId: created.courseId,
    summary: `Duplicó curso hacia ${created.key}`,
    meta: { sourceCourseId: parsed.data, key: created.key },
  });
  refresh();
  return { ok: true, courseId: created.courseId, key: created.key };
}

/** Elimina un curso (borrador, publicado e índice) tras confirmar su clave exacta. */
export async function deleteCourseAction(
  courseId: string,
  confirmKey: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await requireEditor();
  const parsed = deleteCourseSchema.safeParse({ courseId, confirmKey });
  if (!parsed.success) return { ok: false, error: 'invalid-input' };
  const db = getDb();
  const existing = await db.course.findUnique({
    where: { id: parsed.data.courseId },
    select: { id: true, key: true },
  });
  if (!existing) return { ok: false, error: 'not-found' };
  if (existing.key !== parsed.data.confirmKey) return { ok: false, error: 'key-mismatch' };

  const deleted = await deleteCourseDb(db, existing.id);
  if (!deleted) return { ok: false, error: 'not-found' };
  revalidateCatalog(deleted.tags);
  await recordAudit(db, {
    actorId: user.id,
    action: 'course.delete',
    targetType: 'Course',
    targetId: existing.id,
    summary: `Eliminó curso ${deleted.key}`,
  });
  refresh();
  return { ok: true };
}

/** Duplica un concepto justo después del original, conservando sus traducciones y práctica. */
export async function duplicateConceptAction(
  conceptId: string,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  await requireEditor();
  const parsed = idSchema.safeParse(conceptId);
  if (!parsed.success) return { ok: false, error: 'invalid-id' };
  const created = await duplicateConceptDb(getDb(), parsed.data);
  if (!created) return { ok: false, error: 'not-found' };
  refresh();
  return { ok: true, id: created.id };
}
