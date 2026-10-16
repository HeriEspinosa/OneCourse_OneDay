import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Los tests de código lanzan procesos reales (node/python): margen para máquinas lentas y CI.
    testTimeout: 30_000,
  },
});
