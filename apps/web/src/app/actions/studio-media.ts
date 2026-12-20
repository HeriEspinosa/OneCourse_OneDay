'use server';

import { refresh } from 'next/cache';
import { z } from 'zod';
import { getDb, recordAudit } from '@one/db';
import { deleteObject } from '@/lib/storage';
import { requireEditor } from '@/lib/studio-auth';

const listSchema = z.object({
  kind: z.enum(['ALL', 'IMAGE', 'PDF', 'VIDEO', 'LOTTIE', 'RIVE']).default('ALL'),
  q: z.string().trim().max(120).default(''),
  cursor: z.string().optional(),
  take: z.number().int().min(1).max(60).default(48),
});

const updateSchema = z.object({
  id: z.string().min(1).max(128),
  title: z.string().trim().max(160),
  alt: z.string().trim().max(300),
});

const deleteSchema = z.string().min(1).max(128);

export interface StudioAssetItem {
  id: string;
  kind: 'IMAGE' | 'PDF' | 'VIDEO' | 'LOTTIE' | 'RIVE';
  url: string;
  mime: string | null;
  size: number | null;
  title: string | null;
  alt: string | null;
  poster: string | null;
  createdAt: string;
}

/** Lista paginada de recursos de Studio con filtro por tipo y búsqueda. */
export async function listAssets(
  input: {
    kind?: 'ALL' | 'IMAGE' | 'PDF' | 'VIDEO' | 'LOTTIE' | 'RIVE';
    q?: string;
    cursor?: string;
    take?: number;
  } = {},
): Promise<{ items: StudioAssetItem[]; nextCursor: string | null }> {
  await requireEditor();
  const parsed = listSchema.parse(input);
  const where = {
    ...(parsed.kind !== 'ALL' ? { kind: parsed.kind } : {}),
    ...(parsed.q
      ? {
          OR: [
            { title: { contains: parsed.q, mode: 'insensitive' as const } },
            { alt: { contains: parsed.q, mode: 'insensitive' as const } },
            { id: { contains: parsed.q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const rows = await getDb().asset.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: parsed.take + 1,
    ...(parsed.cursor ? { cursor: { id: parsed.cursor }, skip: 1 } : {}),
    select: {
      id: true,
      kind: true,
      url: true,
      mime: true,
      size: true,
      title: true,
      alt: true,
      poster: true,
      createdAt: true,
    },
  });

  const hasMore = rows.length > parsed.take;
  const page = hasMore ? rows.slice(0, parsed.take) : rows;
  return {
    items: page.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    nextCursor: hasMore ? (page.at(-1)?.id ?? null) : null,
  };
}

/** Actualiza el título y el texto alternativo (accesibilidad) de un recurso. */
export async function updateAsset(input: {
  id: string;
  title: string;
  alt: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireEditor();
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };
  await getDb().asset.update({
    where: { id: parsed.data.id },
    data: { title: parsed.data.title || null, alt: parsed.data.alt || null },
  });
  refresh();
  return { ok: true };
}

/**
 * Elimina un recurso solo si no está referenciado en ninguna Noción ni como portada de un curso.
 * Si está en uso, devuelve la lista de cursos afectados para impedir enlaces rotos.
 */
export async function deleteAsset(
  assetId: string,
): Promise<
  { ok: true } | { ok: false; error: 'in-use' | 'not-found' | 'invalid-id'; courses?: string[] }
> {
  const user = await requireEditor();
  const parsed = deleteSchema.safeParse(assetId);
  if (!parsed.success) return { ok: false, error: 'invalid-id' };

  const db = getDb();
  const asset = await db.asset.findUnique({
    where: { id: parsed.data },
    select: { id: true, kind: true, url: true, storageKey: true, title: true },
  });
  if (!asset) return { ok: false, error: 'not-found' };

  const [coverCourses, conceptRefs] = await Promise.all([
    db.course.findMany({
      where: { coverAssetId: asset.id },
      select: { key: true, translations: { select: { title: true }, take: 1 } },
    }),
    db.conceptTranslation.findMany({
      where: {
        OR: [
          { source: { contains: `asset:${asset.id}` } },
          { source: { contains: `asset="${asset.id}"` } },
        ],
      },
      select: {
        concept: {
          select: {
            course: { select: { key: true, translations: { select: { title: true }, take: 1 } } },
          },
        },
      },
      take: 20,
    }),
  ]);

  const usedBy = new Set<string>();
  for (const c of coverCourses) usedBy.add(c.translations[0]?.title ?? c.key);
  for (const ref of conceptRefs)
    usedBy.add(ref.concept.course.translations[0]?.title ?? ref.concept.course.key);

  if (usedBy.size > 0) {
    return { ok: false, error: 'in-use', courses: [...usedBy] };
  }

  await db.asset.delete({ where: { id: asset.id } });
  if (asset.kind !== 'VIDEO') {
    await deleteObject(asset.url, asset.storageKey);
  }
  await recordAudit(db, {
    actorId: user.id,
    action: 'asset.delete',
    targetType: 'Asset',
    targetId: asset.id,
    summary: `Eliminó recurso ${asset.title ?? asset.id} (${asset.kind})`,
  });
  refresh();
  return { ok: true };
}
