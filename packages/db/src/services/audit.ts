import type { Db } from '../client';
import type { Prisma } from '../generated/prisma/client';

/**
 * Bitácora administrativa: deja constancia de cada acción sensible ejecutada en Studio
 * (cambios de rol, revocaciones de certificados, ajustes del sitio, importaciones y borrados).
 */

export interface AuditEntryInput {
  actorId?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  summary: string;
  meta?: Record<string, unknown> | null;
}

export interface AuditEntryView {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  summary: string;
  meta: unknown;
  createdAt: Date;
  actor: { id: string; name: string; email: string } | null;
}

/** Registra una acción administrativa en la bitácora. */
export async function recordAudit(db: Db, input: AuditEntryInput): Promise<void> {
  await db.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId ?? null,
      summary: input.summary.slice(0, 500),
      meta: input.meta ? (input.meta as unknown as Prisma.InputJsonValue) : undefined,
    },
  });
}

/**
 * Lista las entradas de la bitácora administrativa, de la más reciente a la más antigua
 * (opcionalmente filtradas por acción). `skip` permite paginar junto con `countAudit`.
 */
export async function listAudit(
  db: Db,
  options: { take?: number; skip?: number; action?: string } = {},
): Promise<AuditEntryView[]> {
  const take = Math.min(Math.max(options.take ?? 50, 1), 200);
  return db.auditLog.findMany({
    where: options.action ? { action: options.action } : undefined,
    orderBy: { createdAt: 'desc' },
    skip: Math.max(options.skip ?? 0, 0),
    take,
    select: {
      id: true,
      action: true,
      targetType: true,
      targetId: true,
      summary: true,
      meta: true,
      createdAt: true,
      actor: { select: { id: true, name: true, email: true } },
    },
  });
}

/** Total de entradas de la bitácora (con el mismo filtro que `listAudit`), para paginar. */
export async function countAudit(db: Db, options: { action?: string } = {}): Promise<number> {
  return db.auditLog.count({ where: options.action ? { action: options.action } : undefined });
}
