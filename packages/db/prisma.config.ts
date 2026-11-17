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
    // no admite los bloqueos que usa `migrate deploy`. La app usa DATABASE_URL (con pooler).
    url: process.env.DIRECT_URL || process.env.DATABASE_URL || 'postgresql://one:one@localhost:5440/onecourse',
  },
});
