'use server';

import { refresh, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { deleteLegalOverride, getDb, recordAudit, saveLegalOverride, setSetting } from '@one/db';
import { AnnouncementSchema, SITE_TAGS } from '@/lib/site-content';
import { requireAdmin } from '@/lib/studio-auth';

const legalSaveSchema = z.object({
  kind: z.enum(['PRIVACY', 'TERMS']),
  locale: z.enum(['es', 'en']),
  title: z.string().trim().min(2).max(160),
  lead: z.string().trim().max(400).default(''),
  body: z.string().trim().min(10).max(120_000),
});

const legalDeleteSchema = z.object({
  kind: z.enum(['PRIVACY', 'TERMS']),
  locale: z.enum(['es', 'en']),
});

/** Guarda la configuración del banner de anuncios con nueva versión e invalida su caché pública. */
export async function saveAnnouncementAction(
  input: unknown,
): Promise<{ ok: true; version: string } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = AnnouncementSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'invalid-input' };
  }

  const version = String(Date.now());
  const next = { ...parsed.data, version };
  const db = getDb();
  await setSetting(db, 'announcement', next, actor.id);
  revalidateTag(SITE_TAGS.announcement, 'max');
  await recordAudit(db, {
    actorId: actor.id,
    action: 'site.announcement',
    targetType: 'SiteSetting',
    targetId: 'announcement',
    summary: next.enabled
      ? `Activó/actualizó banner (${next.tone}): ${(next.message.es || next.message.en).slice(0, 80)}`
      : 'Desactivó el banner de anuncios del sitio',
  });
  refresh();
  return { ok: true, version };
}

/** Guarda una personalización de Política de privacidad o Términos de uso desde Studio. */
export async function saveLegalOverrideAction(input: {
  kind: 'PRIVACY' | 'TERMS';
  locale: 'es' | 'en';
  title: string;
  lead: string;
  body: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = legalSaveSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'invalid-input' };
  }

  const db = getDb();
  await saveLegalOverride(db, { ...parsed.data, actorId: actor.id });
  revalidateTag(SITE_TAGS.legal, 'max');
  await recordAudit(db, {
    actorId: actor.id,
    action: 'site.legal.save',
    targetType: 'LegalOverride',
    targetId: `${parsed.data.kind}:${parsed.data.locale}`,
    summary: `Actualizó documento legal ${parsed.data.kind} (${parsed.data.locale.toUpperCase()})`,
  });
  refresh();
  return { ok: true };
}

/** Elimina el texto legal personalizado para volver al texto predeterminado del código. */
export async function deleteLegalOverrideAction(
  kind: 'PRIVACY' | 'TERMS',
  locale: 'es' | 'en',
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = legalDeleteSchema.safeParse({ kind, locale });
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const db = getDb();
  await deleteLegalOverride(db, parsed.data.kind, parsed.data.locale);
  revalidateTag(SITE_TAGS.legal, 'max');
  await recordAudit(db, {
    actorId: actor.id,
    action: 'site.legal.reset',
    targetType: 'LegalOverride',
    targetId: `${parsed.data.kind}:${parsed.data.locale}`,
    summary: `Restauró texto legal por defecto ${parsed.data.kind} (${parsed.data.locale.toUpperCase()})`,
  });
  refresh();
  return { ok: true };
}
