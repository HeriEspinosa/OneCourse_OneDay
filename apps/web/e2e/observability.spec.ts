import { expect, test } from '@playwright/test';

/** Errores del navegador → /api/log → MCLog (sin MCLOG_URL, la ruta valida y no envía nada). */
test('el informe de errores del navegador valida su entrada', async ({ request }) => {
  const valid = {
    kind: 'error',
    message: 'x is not a function',
    name: 'TypeError',
    path: '/es/cursos',
  };
  expect((await request.post('/api/log', { data: valid })).status()).toBe(204);
  expect((await request.post('/api/log', { data: { kind: 'hack', message: 1 } })).status()).toBe(
    400,
  );
  expect(
    (await request.post('/api/log', { data: { ...valid, stack: 'x'.repeat(40_000) } })).status(),
  ).toBe(413);
});
