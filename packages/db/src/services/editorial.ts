import type { CodeRunner } from '@one/practice';
import type { Db } from '../client';
import { publishCourse, unpublishCourse, type PublishResult } from './publish';

/**
 * Flujo editorial del equipo: DRAFT → REVIEW → PUBLISHED.
 * Los editores envían a revisión (solo si pasa el ONE Check); los administradores aprueban,
 * piden cambios con una nota o publican directamente. Todo queda en la actividad del curso.
 */

export type EditorialErrorCode = 'invalid-state' | 'note-required';

export class EditorialError extends Error {
  constructor(readonly code: EditorialErrorCode) {
    super(code);
  }
}

export interface ActivityEntry {
  id: string;
  kind: 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED' | 'PUBLISHED' | 'UNPUBLISHED';
  note: string | null;
  actor: { id: string; name: string; email: string } | null;
  createdAt: Date;
}

const cleanNote = (note?: string) => note?.trim().slice(0, 2000) || null;

export async function submitForReview(
  db: Db,
  params: { courseId: string; actorId: string; note?: string; runner?: CodeRunner },
) {
  const course = await db.course.findUniqueOrThrow({
    where: { id: params.courseId },
    select: { status: true },
  });
  if (course.status === 'REVIEW') throw new EditorialError('invalid-state');
  // Nadie revisa un curso que incumple ONE: el ONE Check filtra antes que la persona.
  const check = await publishCourse(db, params.courseId, { dryRun: true, runner: params.runner });
  if (!check.report.ok) return { submitted: false as const, report: check.report };
  await db.$transaction([
    db.course.update({ where: { id: params.courseId }, data: { status: 'REVIEW' } }),
    db.courseEvent.create({
      data: {
        courseId: params.courseId,
        kind: 'SUBMITTED',
        actorId: params.actorId,
        note: cleanNote(params.note),
      },
    }),
  ]);
  return { submitted: true as const, report: check.report };
}

export async function requestChanges(
  db: Db,
  params: { courseId: string; actorId: string; note: string },
) {
  const note = cleanNote(params.note);
  if (!note) throw new EditorialError('note-required');
  const course = await db.course.findUniqueOrThrow({
    where: { id: params.courseId },
    select: { status: true },
  });
  if (course.status !== 'REVIEW') throw new EditorialError('invalid-state');
  await db.$transaction([
    db.course.update({ where: { id: params.courseId }, data: { status: 'DRAFT' } }),
    db.courseEvent.create({
      data: { courseId: params.courseId, kind: 'CHANGES_REQUESTED', actorId: params.actorId, note },
    }),
  ]);
}

/** Publica dejando rastro: si venía de revisión, cuenta como aprobación. */
export async function publishWithAudit(
  db: Db,
  params: { courseId: string; actorId: string; note?: string; runner?: CodeRunner },
): Promise<PublishResult & { approved: boolean }> {
  const before = await db.course.findUniqueOrThrow({
    where: { id: params.courseId },
    select: { status: true },
  });
  const result = await publishCourse(db, params.courseId, { runner: params.runner });
  const approved = result.published && before.status === 'REVIEW';
  if (result.published) {
    // Marcas de tiempo explícitas: la aprobación va justo antes de la publicación en la actividad.
    const now = Date.now();
    await db.courseEvent.createMany({
      data: [
        ...(approved
          ? [
              {
                courseId: params.courseId,
                kind: 'APPROVED' as const,
                actorId: params.actorId,
                note: cleanNote(params.note),
                createdAt: new Date(now),
              },
            ]
          : []),
        {
          courseId: params.courseId,
          kind: 'PUBLISHED' as const,
          actorId: params.actorId,
          createdAt: new Date(now + 1),
        },
      ],
    });
  }
  return { ...result, approved };
}

export async function unpublishWithAudit(db: Db, params: { courseId: string; actorId: string }) {
  const tags = await unpublishCourse(db, params.courseId);
  await db.courseEvent.create({
    data: { courseId: params.courseId, kind: 'UNPUBLISHED', actorId: params.actorId },
  });
  return tags;
}

export async function courseActivity(
  db: Db,
  courseId: string,
  take = 30,
): Promise<ActivityEntry[]> {
  return db.courseEvent.findMany({
    where: { courseId },
    orderBy: { createdAt: 'desc' },
    take,
    select: {
      id: true,
      kind: true,
      note: true,
      createdAt: true,
      actor: { select: { id: true, name: true, email: true } },
    },
  });
}

/** Quién envió el curso a revisión por última vez (para avisarle del resultado). */
export async function lastSubmitter(db: Db, courseId: string) {
  const event = await db.courseEvent.findFirst({
    where: { courseId, kind: 'SUBMITTED' },
    orderBy: { createdAt: 'desc' },
    select: { actor: { select: { id: true, name: true, email: true, locale: true } } },
  });
  return event?.actor ?? null;
}

/** ¿El borrador cambió desde la última publicación? (el publicado sigue en línea mientras tanto) */
export async function hasUnpublishedChanges(db: Db, courseId: string): Promise<boolean> {
  const course = await db.course.findUniqueOrThrow({
    where: { id: courseId },
    select: { lastPublishedAt: true, updatedAt: true },
  });
  if (!course.lastPublishedAt) return true;
  // La publicación también toca updatedAt del curso (en la misma escritura): un margen corto basta.
  const since = new Date(course.lastPublishedAt.getTime() + 1000);
  if (course.updatedAt > since) return true;
  const [concept, translation, practice] = await Promise.all([
    db.concept.count({ where: { courseId, updatedAt: { gt: since } } }),
    db.conceptTranslation.count({ where: { concept: { courseId }, updatedAt: { gt: since } } }),
    db.practiceDraft.count({
      where: { practice: { concept: { courseId } }, updatedAt: { gt: since } },
    }),
  ]);
  return concept + translation + practice > 0;
}
