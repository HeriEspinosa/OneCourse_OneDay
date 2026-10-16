import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

const rootEnv = path.resolve(import.meta.dirname, '../../.env');
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

export default defineConfig({
  test: {
    testTimeout: 60_000,
    // Integración contra Postgres real: en serie para no competir por los mismos datos.
    fileParallelism: false,
  },
});
