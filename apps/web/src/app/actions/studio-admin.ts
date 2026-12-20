'use server';

import { refresh } from 'next/cache';
import { z } from 'zod';
import { slugify } from '@one/core';
import {
  API_SCOPES,
  createApiKeys,
  createCertificates,
  getDb,
  isSuperAdminEmail,
  recordAudit,
  reindexGraph,
  runMaintenance,
} from '@one/db';
import { revalidateCatalog } from '@/lib/publishing';
import { SITE_TAGS } from '@/lib/site-content';
import { requireAdmin } from '@/lib/studio-auth';

const roleSchema = z.object({
  userId: z.string().min(1).max(128),
  role: z.enum(['LEARNER', 'EDITOR', 'ADMIN']),
});

const revokeCertSchema = z.object({
  code: z.string().trim().min(4).max(64),
  reason: z.string().trim().min(3).max(500),
});

const restoreCertSchema = z.object({
  code: z.string().trim().min(4).max(64),
});

const updateOrgSchema = z.object({
  id: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120),
  domains: z.string().max(1000).default(''),
});

const deleteOrgSchema = z.object({
  id: z.string().min(1).max(128),
  confirmSlug: z.string().trim().min(1).max(120),
});

const issueKeySchema = z.object({
  organizationId: z.string().min(1).max(128),
  name: z.string().trim().min(1).max(80),
  scopes: z.array(z.enum(API_SCOPES)).min(1),
  rateLimitPerMin: z.coerce.number().int().min(10).max(10_000).default(120),
});

/** Cambia el rol de un usuario protegiendo al super administrador y bloqueando la auto-degradación. */
export async function setUserRole(
  userId: string,
  role: 'LEARNER' | 'EDITOR' | 'ADMIN',
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = roleSchema.safeParse({ userId, role });
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const db = getDb();
  const target = await db.user.findUnique({
    where: { id: parsed.data.userId },
    select: { id: true, email: true, role: true },
  });
  if (!target) return { ok: false, error: 'not-found' };
  if (isSuperAdminEmail(target.email) && parsed.data.role !== 'ADMIN') {
    return { ok: false, error: 'super-admin-protected' };
  }
  if (target.id === actor.id && parsed.data.role !== 'ADMIN') {
    return { ok: false, error: 'self-demote-blocked' };
  }

  await db.user.update({ where: { id: target.id }, data: { role: parsed.data.role } });
  await recordAudit(db, {
    actorId: actor.id,
    action: 'user.role',
    targetType: 'User',
    targetId: target.id,
    summary: `Cambió rol de ${target.email}: ${target.role} → ${parsed.data.role}`,
    meta: { from: target.role, to: parsed.data.role },
  });
  refresh();
  return { ok: true };
}

/** Revoca un certificado emitido con motivo obligatorio. */
export async function revokeCertificateAction(
  code: string,
  reason: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = revokeCertSchema.safeParse({ code, reason });
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const db = getDb();
  const updated = await createCertificates(db).revoke(parsed.data.code, parsed.data.reason);
  if (!updated) return { ok: false, error: 'not-found' };

  await recordAudit(db, {
    actorId: actor.id,
    action: 'certificate.revoke',
    targetType: 'Certificate',
    targetId: updated.code,
    summary: `Revocó certificado ${updated.code}: ${parsed.data.reason}`,
  });
  refresh();
  return { ok: true };
}

/** Restaura un certificado que fue revocado por error. */
export async function restoreCertificateAction(
  code: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = restoreCertSchema.safeParse({ code });
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const db = getDb();
  const updated = await createCertificates(db).restore(parsed.data.code);
  if (!updated) return { ok: false, error: 'not-found' };

  await recordAudit(db, {
    actorId: actor.id,
    action: 'certificate.restore',
    targetType: 'Certificate',
    targetId: updated.code,
    summary: `Restauró certificado ${updated.code}`,
  });
  refresh();
  return { ok: true };
}

/** Actualiza nombre y dominios permitidos de una organización. */
export async function updateOrganizationAction(
  id: string,
  name: string,
  domainsRaw: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = updateOrgSchema.safeParse({ id, name, domains: domainsRaw });
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const domains = parsed.data.domains.split(/[\s,]+/).filter(Boolean);
  const db = getDb();
  const org = await db.organization.update({
    where: { id: parsed.data.id },
    data: { name: parsed.data.name, domains },
    select: { id: true, slug: true, name: true },
  });
  await recordAudit(db, {
    actorId: actor.id,
    action: 'organization.update',
    targetType: 'Organization',
    targetId: org.id,
    summary: `Actualizó organización ${org.name} (${org.slug})`,
    meta: { domains },
  });
  refresh();
  return { ok: true };
}

/** Elimina una organización y sus API keys en cascada tras confirmar su slug exacto. */
export async function deleteOrganizationAction(
  id: string,
  confirmSlug: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = deleteOrgSchema.safeParse({ id, confirmSlug });
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const db = getDb();
  const org = await db.organization.findUnique({
    where: { id: parsed.data.id },
    select: { id: true, slug: true, name: true },
  });
  if (!org) return { ok: false, error: 'not-found' };
  if (org.slug !== parsed.data.confirmSlug) return { ok: false, error: 'slug-mismatch' };

  await db.organization.delete({ where: { id: org.id } });
  await recordAudit(db, {
    actorId: actor.id,
    action: 'organization.delete',
    targetType: 'Organization',
    targetId: org.id,
    summary: `Eliminó organización ${org.name} (${org.slug})`,
  });
  refresh();
  return { ok: true };
}

/** Emite una API key con scopes y límite por minuto personalizados. */
export async function issueApiKeyWithOptions(input: {
  organizationId: string;
  name: string;
  scopes: string[];
  rateLimitPerMin: number;
}): Promise<{ ok: true; key: string; prefix: string } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const parsed = issueKeySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const db = getDb();
  const { key, record } = await createApiKeys(db).issue({
    organizationId: parsed.data.organizationId,
    name: parsed.data.name,
    scopes: parsed.data.scopes,
    rateLimitPerMin: parsed.data.rateLimitPerMin,
  });
  await recordAudit(db, {
    actorId: actor.id,
    action: 'apikey.issue',
    targetType: 'ApiKey',
    targetId: record.id,
    summary: `Emitió clave ${record.prefix}… (${record.name})`,
    meta: { scopes: record.scopes, rateLimitPerMin: record.rateLimitPerMin },
  });
  refresh();
  return { ok: true, key, prefix: record.prefix };
}

/** Crea una nueva organización validando nombre, slug y dominios con Zod. */
export async function createOrganizationAction(
  form: FormData,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const actor = await requireAdmin();
  const name = String(form.get('name') ?? '').trim();
  if (name.length < 2) return { ok: false, error: 'invalid-name' };
  const slug = slugify(String(form.get('slug') ?? '').trim() || name);
  if (!slug) return { ok: false, error: 'invalid-slug' };
  const domains = String(form.get('domains') ?? '')
    .split(/[\s,]+/)
    .filter(Boolean);

  const db = getDb();
  const exists = await db.organization.findUnique({ where: { slug }, select: { id: true } });
  if (exists) return { ok: false, error: 'slug-taken' };

  const org = await db.organization.create({ data: { name: name.slice(0, 120), slug, domains } });
  await recordAudit(db, {
    actorId: actor.id,
    action: 'organization.create',
    targetType: 'Organization',
    targetId: org.id,
    summary: `Creó organización ${org.name} (${org.slug})`,
  });
  refresh();
  return { ok: true };
}

/** Invalida todas las etiquetas de caché públicas (catálogo, grafo, búsqueda y sitio). */
export async function revalidateSiteCacheAction(): Promise<{ ok: true }> {
  const actor = await requireAdmin();
  revalidateCatalog(['catalog', 'graph', 'search', SITE_TAGS.announcement, SITE_TAGS.legal]);
  await recordAudit(getDb(), {
    actorId: actor.id,
    action: 'system.revalidate',
    targetType: 'Cache',
    summary: 'Invalidó manualmente la caché pública del sitio y catálogo',
  });
  return { ok: true };
}

/** Reindexa taxonomías, rutas y especializaciones en el índice de búsqueda. */
export async function reindexGraphAction(): Promise<{ ok: true }> {
  const actor = await requireAdmin();
  const db = getDb();
  await reindexGraph(db);
  revalidateCatalog(['graph', 'catalog', 'search']);
  await recordAudit(db, {
    actorId: actor.id,
    action: 'system.reindex',
    targetType: 'SearchDocument',
    summary: 'Reindexó el grafo de aprendizaje (taxonomías, rutas y especializaciones)',
  });
  refresh();
  return { ok: true };
}

/** Ejecuta la limpieza de mantenimiento (sesiones, tokens e intentos caducados). */
export async function runMaintenanceAction(): Promise<{
  ok: true;
  expiredSessions: number;
  expiredVerifications: number;
  expiredAttempts: number;
}> {
  const actor = await requireAdmin();
  const db = getDb();
  const res = await runMaintenance(db);
  await recordAudit(db, {
    actorId: actor.id,
    action: 'system.maintenance',
    targetType: 'Maintenance',
    summary: `Limpieza ejecutada: ${res.expiredSessions} sesiones, ${res.expiredVerifications} tokens, ${res.expiredAttempts} intentos`,
    meta: res,
  });
  refresh();
  return { ok: true, ...res };
}
