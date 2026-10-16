import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

const globalForPrisma = globalThis as unknown as { __onePrisma?: PrismaClient };

function createClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL no está configurada');
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: Number(process.env.DB_POOL_MAX ?? 5) }) });
}

/** Cliente único por proceso (en desarrollo sobrevive al hot reload). */
export function getDb(): PrismaClient {
  globalForPrisma.__onePrisma ??= createClient();
  return globalForPrisma.__onePrisma;
}

export type Db = PrismaClient;
