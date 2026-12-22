import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { assertLocalTestDatabase } from './src/test-database-guard';

// `loadEnvFile` no pisa variables ya definidas: un DATABASE_URL antepuesto al comando tiene prioridad.
const rootEnv = path.resolve(import.meta.dirname, '../../.env');
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

// El .env raíz puede ser el de PRODUCCIÓN: se detiene la corrida si la base no es local.
assertLocalTestDatabase(process.env.DATABASE_URL);

export default defineConfig({
  test: {
    testTimeout: 60_000,
    // Integración contra Postgres real: en serie para no competir por los mismos datos.
    fileParallelism: false,
  },
});
