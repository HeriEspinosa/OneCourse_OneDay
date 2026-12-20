'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { z } from 'zod';
import { isLocale } from '@one/core';
import {
  getConceptNote,
  getDb,
  recordAudit,
  resolveConceptFeedback,
  submitConceptFeedback,
  upsertConceptNote,
} from '@one/db';
import { rateLimiter } from '@/lib/services';
import { getSessionUser } from '@/lib/session';
import { requireEditor } from '@/lib/studio-auth';

const noteInputSchema = z.object({
  conceptId: z.string().min(1).max(128),
  courseId: z.string().min(1).max(128),
  bookmarked: z.boolean().optional(),
  content: z.string().max(4000).optional(),
});

/** Lee el marcador y la nota personal del estudiante actual para un concepto. */
export async function getConceptNoteAction(
  conceptId: string,
): Promise<{ bookmarked: boolean; content: string } | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const note = await getConceptNote(getDb(), user.id, conceptId);
  return note
    ? { bookmarked: note.bookmarked, content: note.content }
    : { bookmarked: false, content: '' };
}

/** Guarda marcador y/o nota personal en un concepto (solo usuario autenticado). */
export async function saveConceptNoteAction(
  input: z.infer<typeof noteInputSchema>,
): Promise<{ ok: true; bookmarked: boolean; content: string } | { ok: false; error: string }> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };
  const parsed = noteInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const db = getDb();
  const concept = await db.concept.findUnique({
    where: { id: parsed.data.conceptId },
    select: { id: true, courseId: true },
  });
  if (!concept) return { ok: false, error: 'not-found' };

  const saved = await upsertConceptNote(db, {
    userId: user.id,
    conceptId: concept.id,
    courseId: concept.courseId,
    bookmarked: parsed.data.bookmarked,
    content: parsed.data.content,
  });

  return { ok: true, bookmarked: saved.bookmarked, content: saved.content };
}

const feedbackInputSchema = z.object({
  conceptId: z.string().min(1).max(128),
  locale: z.string(),
  kind: z.enum(['HELPFUL', 'UNCLEAR', 'ERROR', 'OUTDATED']),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  message: z.string().trim().min(5).max(1500),
});

/** Envía retroalimentación o reporte de error sobre un concepto (con límite anti-spam). */
export async function submitFeedbackAction(
  input: z.infer<typeof feedbackInputSchema>,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const parsed = feedbackInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const user = await getSessionUser();
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const limit = await rateLimiter('feedback', 10, 600).limit(user?.id ?? ip);
  if (!limit.success) return { ok: false, error: 'rate-limited' };

  const db = getDb();
  const concept = await db.concept.findUnique({
    where: { id: parsed.data.conceptId },
    select: { id: true, courseId: true },
  });
  if (!concept) return { ok: false, error: 'not-found' };

  const created = await submitConceptFeedback(db, {
    userId: user?.id ?? null,
    conceptId: concept.id,
    courseId: concept.courseId,
    locale: isLocale(parsed.data.locale) ? parsed.data.locale : 'es',
    kind: parsed.data.kind,
    rating: parsed.data.rating ?? null,
    message: parsed.data.message,
  });

  return { ok: true, id: created.id };
}

const resolveFeedbackSchema = z.object({
  id: z.string().min(1).max(128),
  status: z.enum(['OPEN', 'RESOLVED', 'DISMISSED']),
  resolutionNote: z.string().trim().max(500).optional(),
});

/** Marca un reporte de concepto como resuelto o descartado desde Studio (EDITOR / ADMIN). */
export async function resolveFeedbackAction(
  input: z.infer<typeof resolveFeedbackSchema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireEditor();
  const parsed = resolveFeedbackSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const db = getDb();
  await resolveConceptFeedback(db, {
    id: parsed.data.id,
    status: parsed.data.status,
    actorId: actor.id,
    resolutionNote: parsed.data.resolutionNote,
  });

  await recordAudit(db, {
    actorId: actor.id,
    action: `feedback.${parsed.data.status.toLowerCase()}`,
    targetType: 'ConceptFeedback',
    targetId: parsed.data.id,
    summary: `Reporte de concepto marcado como ${parsed.data.status}`,
  });

  revalidatePath('/es/studio/feedback');
  revalidatePath('/en/studio/feedback');
  return { ok: true };
}
