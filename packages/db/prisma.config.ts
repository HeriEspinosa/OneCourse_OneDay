import path from 'node:path';
import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Un solo .env en la raíz del monorepo.
config({ path: path.resolve(import.meta.dirname, '../../.env'), quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // Migraciones por conexión DIRECTA (en Neon, la URL sin «-pooler»): el pooler en modo transacción
    // no admite los bloqueos (`pg_advisory_lock`) que usa `migrate deploy`. La app usa DATABASE_URL (con pooler).
    // Respeta DIRECT_URL (manual) y los nombres automáticos de la integración de Neon en Vercel.
    url:
      process.env.DIRECT_URL ||
      process.env.DATABASE_URL_UNPOOLED ||
      process.env.POSTGRES_URL_NON_POOLING ||
      process.env.DATABASE_URL ||
      'postgresql://one:one@localhost:5440/onecourse',
  },
});
