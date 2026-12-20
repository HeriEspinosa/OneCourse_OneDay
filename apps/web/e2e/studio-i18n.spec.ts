import { execSync } from 'node:child_process';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

const root = path.resolve(import.meta.dirname, '../../..');

/**
 * Studio sigue el idioma de la ruta: en /en todo el panel editorial (navegación, formularios,
 * ONE Check, editor del concepto y sus atajos) aparece en inglés. Los textos en español
 * los cubren el resto de specs de Studio.
 */
test('Studio en inglés: panel, ONE Check y editor del concepto', async ({ page }) => {
  test.setTimeout(120_000);
  const email = uniqueEmail('editor-en');
  await signIn(page, email, '/en');
  execSync(`pnpm admin:grant ${email} EDITOR`, { cwd: root, stdio: 'pipe' });

  await page.goto('/en/studio');
  await expect(page.getByRole('heading', { name: 'Courses', level: 1 })).toBeVisible();
  const nav = page.getByRole('navigation').filter({ hasText: 'Graph' });
  for (const label of ['Courses', 'Graph', 'Paths', 'API & MCP']) {
    await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
  }

  const title = `Spreadsheets in a day ${Date.now()}`;
  await page.getByPlaceholder('e.g. Essential SQL in one day').fill(title);
  await page.getByRole('button', { name: 'Create course' }).click();
  await expect(page).toHaveURL(/\/en\/studio\/courses\/[^/]+$/);
  await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
  // Con Cache Components, Next conserva oculto el listado anterior (con sus insignias «Draft»): solo cuenta lo visible.
  await expect(page.getByText('Draft', { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Graph connections' })).toBeVisible();

  // El ONE Check y sus categorías hablan el idioma de la interfaz.
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByText('Not published: fix the ONE Check errors.')).toBeVisible({
    timeout: 30_000,
  });

  await page.getByPlaceholder('New concept title').fill('Basic formulas');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('link', { name: 'Basic formulas' }).click();

  // Editor del concepto: la pestaña EN está activa y el Objetivo se valida con verbos en inglés.
  await expect(page.getByRole('tab', { name: 'en', selected: true })).toBeVisible();
  await page
    .getByPlaceholder('Calculate… · Build… · Solve…')
    .fill('Calculate totals with SUM and AVERAGE');
  await expect(page.getByText('Action verb: “calculate”')).toBeVisible();

  // Los atajos de la Noción insertan texto en el idioma del contenido.
  await expect(page.getByRole('button', { name: '+ Note' })).toBeVisible();
  await expect(page.getByRole('button', { name: '+ Nota' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Quiz template' })).toBeVisible();
});
