import type { Locale } from '@one/core';
import type { Db } from '../client';
import type { FeedbackKind, FeedbackStatus } from '../generated/prisma/client';

export interface SubmitFeedbackInput {
  userId?: string | null;
  conceptId: string;
  courseId: string;
  locale: Locale;
  kind: FeedbackKind;
  rating?: number | null;
  message: string;
}

/** Registra retroalimentación o reporte de error sobre un concepto específico. */
export async function submitConceptFeedback(db: Db, input: SubmitFeedbackInput) {
  const rating =
    input.rating && input.rating >= 1 && input.rating <= 5 ? Math.round(input.rating) : null;
  return db.conceptFeedback.create({
    data: {
      userId: input.userId ?? null,
      conceptId: input.conceptId,
      courseId: input.courseId,
      locale: input.locale,
      kind: input.kind,
      rating,
      message: input.message.trim(),
    },
    select: { id: true, status: true, createdAt: true },
  });
}

/**
 * Lista los reportes de conceptos para Studio, con conteos por estado.
 * `total` es la cantidad que coincide con el filtro de estado (para paginar con `skip`).
 */
export async function listConceptFeedback(
  db: Db,
  options?: { status?: FeedbackStatus; take?: number; skip?: number },
) {
  const [items, counts] = await Promise.all([
    db.conceptFeedback.findMany({
      where: options?.status ? { status: options.status } : {},
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      skip: Math.max(options?.skip ?? 0, 0),
      take: options?.take ?? 100,
      include: {
        user: { select: { name: true, email: true } },
        resolvedBy: { select: { name: true, email: true } },
        concept: {
          select: {
            id: true,
            key: true,
            courseId: true,
            translations: { select: { locale: true, title: true } },
            course: {
              select: {
                id: true,
                key: true,
                translations: { select: { locale: true, title: true } },
              },
            },
          },
        },
      },
    }),
    db.conceptFeedback.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ]);

  const byStatus: Record<FeedbackStatus, number> = { OPEN: 0, RESOLVED: 0, DISMISSED: 0 };
  for (const row of counts) byStatus[row.status] = row._count._all;

  const total = options?.status
    ? byStatus[options.status]
    : byStatus.OPEN + byStatus.RESOLVED + byStatus.DISMISSED;

  return { items, counts: byStatus, total };
}

/** Resuelve o descarta un reporte desde Studio dejando trazabilidad de autor y nota. */
export async function resolveConceptFeedback(
  db: Db,
  params: { id: string; status: FeedbackStatus; actorId: string; resolutionNote?: string | null },
) {
  return db.conceptFeedback.update({
    where: { id: params.id },
    data: {
      status: params.status,
      resolutionNote: params.resolutionNote?.trim() || null,
      resolvedById: params.status === 'OPEN' ? null : params.actorId,
      resolvedAt: params.status === 'OPEN' ? null : new Date(),
    },
    select: { id: true, status: true },
  });
}
