import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

const globalForPrisma = globalThis as unknown as { __onePrisma?: PrismaClient };

const ALIASED_SSL_MODES = new Set(['prefer', 'require', 'verify-ca']);

/**
 * Normaliza los modos SSL heredados (`prefer`, `require`, `verify-ca`) a `verify-full`
 * cuando no se pidió `uselibpqcompat=true`.
 *
 * En `pg@8` estos modos ya se comportan como `verify-full`, pero emiten una advertencia
 * porque `pg@9` adoptará la semántica menos estricta de libpq. Integraciones como Neon
 * en Vercel inyectan `sslmode=require` automáticamente; fijar `verify-full` conserva la
 * verificación completa del certificado y elimina la advertencia en build y en ejecución.
 */
export function normalizeDatabaseUrl(connectionString: string): string {
  try {
    const url = new URL(connectionString);
    const sslmode = url.searchParams.get('sslmode');
    if (
      sslmode &&
      ALIASED_SSL_MODES.has(sslmode) &&
      url.searchParams.get('uselibpqcompat') !== 'true'
    ) {
      url.searchParams.set('sslmode', 'verify-full');
      return url.toString();
    }
    return connectionString;
  } catch {
    // Formatos no URL (p. ej. socket Unix): se pasan sin modificar.
    return connectionString;
  }
}

/** Conexiones máximas del pool (`DB_POOL_MAX`, 5 por defecto). */
export function dbPoolMax(): number {
  const value = Number(process.env.DB_POOL_MAX ?? 5);
  return Number.isInteger(value) && value > 0 ? value : 5;
}

/**
 * Escrituras independientes que pueden ir en paralelo sin agotar el pool: se deja
 * una conexión libre para consultas sueltas mientras otras están en transacción.
 */
export function writeConcurrency(): number {
  return Math.max(1, dbPoolMax() - 1);
}

/**
 * Espera máxima para obtener conexión al abrir una transacción interactiva. El valor por
 * defecto de Prisma (2 s) es corto cuando varias transacciones comparten el pool contra
 * una base remota, donde abrir una conexión TLS nueva ya cuesta cerca de un segundo.
 */
export const TRANSACTION_MAX_WAIT_MS = 15_000;

function createClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL no está configurada');
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: normalizeDatabaseUrl(connectionString),
      max: dbPoolMax(),
    }),
  });
}

/** Cliente único por proceso (en desarrollo sobrevive al hot reload). */
export function getDb(): PrismaClient {
  globalForPrisma.__onePrisma ??= createClient();
  return globalForPrisma.__onePrisma;
}

export type Db = PrismaClient;
