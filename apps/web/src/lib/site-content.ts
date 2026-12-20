import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { z } from 'zod';
import type { Locale } from '@one/core';
import { compileNotion } from '@one/content';
import { getDb, getLegalOverride, getSetting, type LegalKind } from '@one/db';
import { privacyPolicy, termsOfUse, type LegalDocument } from '@/components/legal/legal-content';

/**
 * Lecturas públicas cacheadas de ajustes editables del sitio (banner de anuncios y textos legales).
 * Se invalidan desde Studio mediante las etiquetas `site:announcement` y `site:legal`.
 */

export const SITE_TAGS = {
  announcement: 'site:announcement',
  legal: 'site:legal',
} as const;

const safeLinkUrl = z
  .string()
  .trim()
  .max(400)
  .refine(
    (v) => v === '' || (v.startsWith('/') && !v.startsWith('//')) || v.startsWith('https://'),
    'Solo se permiten rutas relativas (/…) o enlaces https://',
  );

export const AnnouncementSchema = z.object({
  enabled: z.boolean().default(false),
  tone: z.enum(['info', 'success', 'warning', 'promo']).default('promo'),
  message: z.object({
    es: z.string().trim().max(200).default(''),
    en: z.string().trim().max(200).default(''),
  }),
  linkText: z
    .object({
      es: z.string().trim().max(60).default(''),
      en: z.string().trim().max(60).default(''),
    })
    .default({ es: '', en: '' }),
  linkUrl: safeLinkUrl.default(''),
  startsAt: z.string().trim().nullable().optional(),
  endsAt: z.string().trim().nullable().optional(),
  dismissible: z.boolean().default(true),
  version: z.string().trim().min(1).max(64).default('1'),
});

export type AnnouncementConfig = z.infer<typeof AnnouncementSchema>;

export type ResolvedLegalContent =
  | { kind: 'static'; doc: LegalDocument }
  | { kind: 'html'; title: string; lead: string; html: string; updatedAt: string };

/** Comprueba si el banner debe mostrarse en un instante dado. */
export function isAnnouncementActive(
  config: AnnouncementConfig | null,
  now: Date,
): config is AnnouncementConfig {
  if (!config || !config.enabled) return false;
  if (config.startsAt) {
    const start = new Date(config.startsAt);
    if (!Number.isNaN(start.getTime()) && now < start) return false;
  }
  if (config.endsAt) {
    const end = new Date(config.endsAt);
    if (!Number.isNaN(end.getTime()) && now > end) return false;
  }
  return Boolean(config.message.es || config.message.en);
}

/**
 * Lee el banner de anuncios activo dentro de `'use cache'` (`cacheLife('minutes')`),
 * evaluando la ventana de fechas dentro del mismo límite cacheado para cumplir Cache Components.
 */
export async function getAnnouncement(): Promise<AnnouncementConfig | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag(SITE_TAGS.announcement);
  try {
    const row = await getSetting(getDb(), 'announcement');
    if (!row) return null;
    const parsed = AnnouncementSchema.safeParse(row.value);
    if (!parsed.success) return null;
    return isAnnouncementActive(parsed.data, new Date()) ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Resuelve Política de privacidad o Términos: usa el override de Studio (HTML saneado) o el texto estático por defecto. */
export async function getLegalDocument(
  kind: LegalKind,
  locale: Locale,
): Promise<ResolvedLegalContent> {
  'use cache';
  cacheLife('max');
  cacheTag(SITE_TAGS.legal);
  try {
    const override = await getLegalOverride(getDb(), kind, locale);
    if (override) {
      const compiled = await compileNotion(override.body);
      return {
        kind: 'html',
        title: override.title,
        lead: override.lead,
        html: compiled.html,
        updatedAt: override.updatedAt.toISOString(),
      };
    }
  } catch {
    // Si falla la consulta, vuelve al texto estático integrado.
  }
  return {
    kind: 'static',
    doc: kind === 'PRIVACY' ? privacyPolicy(locale) : termsOfUse(locale),
  };
}
