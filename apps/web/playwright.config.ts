import os from 'node:os';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 3000);

export default defineConfig({
  testDir: './e2e',
  // Fuera de la app: si Playwright escribe trazas dentro, el watcher de `next dev` recarga la página en bucle.
  outputDir: process.env.CI ? 'test-results' : path.join(os.tmpdir(), 'onecourse-e2e'),
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  // En local todos los workers comparten un solo `next dev`: con más de 3 se satura (compila bajo demanda) y aparecen timeouts falsos.
  workers: process.env.CI ? undefined : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    locale: 'es-ES',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
  webServer: process.env.E2E_NO_SERVER
    ? undefined
    : {
        command: process.env.CI ? 'pnpm start' : 'pnpm dev',
        port: PORT,
        reuseExistingServer: true,
        timeout: 180_000,
      },
});
