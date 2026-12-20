import { createHash, randomBytes } from 'node:crypto';
import type { Db } from '../client';

/** Scopes disponibles para empresas, sitios y apps que consumen la API / MCP. */
export const API_SCOPES = ['catalog:read', 'search:read', 'embed'] as const;
export type ApiScope = (typeof API_SCOPES)[number];

export interface ApiPrincipal {
  keyId: string;
  organizationId: string;
  organizationSlug: string;
  scopes: string[];
  rateLimitPerMin: number;
}

const hash = (raw: string) => createHash('sha256').update(raw).digest('hex');

export function createApiKeys(db: Db) {
  return {
    /** Devuelve la clave en claro UNA sola vez. Solo se guarda su hash. */
    async issue(params: {
      organizationId: string;
      name: string;
      scopes?: string[];
      rateLimitPerMin?: number;
    }) {
      const secret = randomBytes(24).toString('base64url');
      const raw = `one_live_${secret}`;
      const record = await db.apiKey.create({
        data: {
          organizationId: params.organizationId,
          name: params.name,
          prefix: raw.slice(0, 15),
          hash: hash(raw),
          scopes: params.scopes ?? [...API_SCOPES],
          rateLimitPerMin: params.rateLimitPerMin ?? 120,
        },
        select: {
          id: true,
          prefix: true,
          name: true,
          scopes: true,
          rateLimitPerMin: true,
          createdAt: true,
        },
      });
      return { key: raw, record };
    },

    async verify(raw: string | null | undefined): Promise<ApiPrincipal | null> {
      if (!raw || !raw.startsWith('one_live_') || raw.length > 100) return null;
      const key = await db.apiKey.findUnique({
        where: { hash: hash(raw) },
        select: {
          id: true,
          organizationId: true,
          scopes: true,
          rateLimitPerMin: true,
          revokedAt: true,
          lastUsedAt: true,
          organization: { select: { slug: true } },
        },
      });
      if (!key || key.revokedAt) return null;
      // Actualiza lastUsedAt como mucho cada 5 minutos (evita una escritura por petición).
      if (!key.lastUsedAt || Date.now() - key.lastUsedAt.getTime() > 5 * 60_000) {
        await db.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date() } });
      }
      return {
        keyId: key.id,
        organizationId: key.organizationId,
        organizationSlug: key.organization.slug,
        scopes: key.scopes,
        rateLimitPerMin: key.rateLimitPerMin,
      };
    },

    list(organizationId?: string) {
      return db.apiKey.findMany({
        where: organizationId ? { organizationId } : {},
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          prefix: true,
          scopes: true,
          rateLimitPerMin: true,
          lastUsedAt: true,
          revokedAt: true,
          createdAt: true,
          organization: { select: { id: true, name: true, slug: true } },
        },
      });
    },

    revoke(id: string) {
      return db.apiKey.update({ where: { id }, data: { revokedAt: new Date() } });
    },

    /** Lista plana de dominios autorizados para embeber cursos (`Organization.domains`). */
    async allowedEmbedDomains(): Promise<string[]> {
      const orgs = await db.organization.findMany({ select: { domains: true } });
      return orgs.flatMap((o) => o.domains);
    },
  };
}
