import type { Locale } from '@one/core';
import type { Db } from '../client';
import type { LegalKind, Prisma } from '../generated/prisma/client';

/**
 * Ajustes editables del sitio (banner de anuncios y textos legales).
 * El contenido se valida con Zod en la capa de presentación antes de persistir o renderizar.
 */

export async function getSetting(
  db: Db,
  key: string,
): Promise<{ value: unknown; updatedAt: Date } | null> {
  const row = await db.siteSetting.findUnique({
    where: { key },
    select: { value: true, updatedAt: true },
  });
  return row ? { value: row.value, updatedAt: row.updatedAt } : null;
}

export async function setSetting(db: Db, key: string, value: unknown, actorId?: string | null) {
  const json = value as unknown as Prisma.InputJsonValue;
  return db.siteSetting.upsert({
    where: { key },
    create: { key, value: json, updatedById: actorId ?? null },
    update: { value: json, updatedById: actorId ?? null },
    select: { key: true, updatedAt: true },
  });
}

export async function getLegalOverride(db: Db, kind: LegalKind, locale: Locale) {
  return db.legalOverride.findUnique({
    where: { kind_locale: { kind, locale } },
    select: { kind: true, locale: true, title: true, lead: true, body: true, updatedAt: true },
  });
}

export async function listLegalOverrides(db: Db) {
  return db.legalOverride.findMany({
    orderBy: [{ kind: 'asc' }, { locale: 'asc' }],
    select: { kind: true, locale: true, title: true, lead: true, body: true, updatedAt: true },
  });
}

export async function saveLegalOverride(
  db: Db,
  input: {
    kind: LegalKind;
    locale: Locale;
    title: string;
    lead: string;
    body: string;
    actorId?: string | null;
  },
) {
  const data = {
    title: input.title,
    lead: input.lead,
    body: input.body,
    updatedById: input.actorId ?? null,
  };
  return db.legalOverride.upsert({
    where: { kind_locale: { kind: input.kind, locale: input.locale } },
    create: { kind: input.kind, locale: input.locale, ...data },
    update: data,
    select: { kind: true, locale: true, updatedAt: true },
  });
}

export async function deleteLegalOverride(db: Db, kind: LegalKind, locale: Locale) {
  await db.legalOverride.deleteMany({ where: { kind, locale } });
}
