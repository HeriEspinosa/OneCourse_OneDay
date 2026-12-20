import { execSync } from 'node:child_process';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

const root = path.resolve(import.meta.dirname, '../../..');

const order = (page: Page) =>
  page.locator('ol[aria-describedby="concept-order-help"] > li').locator('a').allInnerTexts();

test('Studio: reordenar conceptos arrastrando y menú «/» de directivas', async ({ page }) => {
  test.setTimeout(150_000);
  const email = uniqueEmail('autor');
  await signIn(page, email, '/es');
  execSync(`pnpm admin:grant ${email} EDITOR`, { cwd: root, stdio: 'pipe' });

  await page.goto('/es/studio');
  await page.getByPlaceholder('Ej.: SQL esencial en un día').fill(`Orden ${Date.now()}`);
  await page.getByRole('button', { name: 'Crear curso' }).click();
  for (const title of ['Uno', 'Dos', 'Tres']) {
    await page.getByPlaceholder('Título del nuevo concepto').fill(title);
    await page.getByRole('button', { name: 'Añadir' }).click();
    await expect(page.getByRole('link', { name: title, exact: true })).toBeVisible();
  }
  await expect.poll(() => order(page)).toEqual(['Uno', 'Dos', 'Tres']);

  // Arrastrar «Tres» encima de «Uno».
  const items = page.locator('ol[aria-describedby="concept-order-help"] > li');
  await items.nth(2).dragTo(items.nth(0), { targetPosition: { x: 40, y: 4 } });
  await expect.poll(() => order(page)).toEqual(['Tres', 'Uno', 'Dos']);
  await expect(
    page.getByRole('status').filter({ hasText: '«Tres» ahora es el concepto 1 de 3.' }),
  ).toBeAttached();

  // Con teclado: bajar «Tres» una posición. El orden persiste al recargar.
  await page.getByRole('button', { name: 'Bajar «Tres»' }).click();
  await expect.poll(() => order(page)).toEqual(['Uno', 'Tres', 'Dos']);
  await expect(
    page.getByRole('status').filter({ hasText: '«Tres» ahora es el concepto 2 de 3.' }),
  ).toBeAttached();
  await page.reload();
  await expect.poll(() => order(page)).toEqual(['Uno', 'Tres', 'Dos']);

  // Menú «/»: insertar una nota con campos que se recorren con Tab.
  await page.getByRole('link', { name: 'Uno', exact: true }).click();
  const markdown = page.locator('.cm-content').first();
  await expect(markdown).toBeVisible({ timeout: 30_000 });
  await markdown.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('/no');
  // Se elige con el ratón: CodeMirror ignora un Enter que llega < 75 ms tras abrirse la lista
  // (interactionDelay), algo que una persona nunca hace pero Playwright sí.
  const option = page.locator('.cm-tooltip-autocomplete li', { hasText: '/nota' });
  await expect(option).toBeVisible();
  await option.click();
  await page.keyboard.type('Ojo con el orden');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Primero el objetivo, luego la práctica.');
  await expect(markdown).toContainText(':::callout[Ojo con el orden]{type="tip"}');
  await expect(markdown).toContainText('Primero el objetivo, luego la práctica.');
  // La vista previa usa el pipeline de publicación: la nota se renderiza.
  await expect(
    page.locator('.notion one-callout, .notion .one-callout, .notion aside').first(),
  ).toContainText('Primero el objetivo', { timeout: 15_000 });
});
