import { execSync } from 'node:child_process';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { minimalPdf } from '@one/content/testing';
import { signIn, uniqueEmail } from './helpers';

const root = path.resolve(import.meta.dirname, '../../..');

test('Studio: el ONE Check bloquea un curso que no cumple el método', async ({ page }) => {
  test.setTimeout(150_000);
  const email = uniqueEmail('editor');
  await signIn(page, email, '/es');
  execSync(`pnpm admin:grant ${email} EDITOR`, { cwd: root, stdio: 'pipe' });

  await page.goto('/es/studio');
  await expect(page.getByRole('heading', { name: 'Cursos', level: 1 })).toBeVisible();
  const title = `Excel en un día ${Date.now()}`;
  await page.getByPlaceholder('Ej.: SQL esencial en un día').fill(title);
  await page.getByRole('button', { name: 'Crear curso' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();

  // Un curso vacío no se puede publicar.
  await page.getByRole('button', { name: 'Publicar', exact: true }).click();
  await expect(page.getByText('No se publicó: corrige los errores del ONE Check.')).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByText(/Un curso ONE necesita al menos 3 conceptos/)).toBeVisible();
  await expect(page.getByText(/no está conectado al grafo/)).toBeVisible();

  // Añade un concepto y comprueba el ciclo O·N·E en el editor.
  await page.getByPlaceholder('Título del nuevo concepto').fill('Fórmulas básicas');
  await page.getByRole('button', { name: 'Añadir' }).click();
  await page.getByRole('link', { name: 'Fórmulas básicas' }).click();
  await page.getByPlaceholder('Calcular… · Crear… · Resolver…').fill('Entender las fórmulas');
  await expect(page.getByText(/«entender» no es observable/)).toBeVisible();
  await page
    .getByPlaceholder('Calcular… · Crear… · Resolver…')
    .fill('Calcular totales con SUMA y PROMEDIO');
  await expect(page.getByText('Verbo de acción: «calcular»')).toBeVisible();

  // Importar un PDF: se guarda como recurso, se inserta la directiva y el texto extraído queda como borrador.
  page.on('dialog', (dialog) => dialog.accept());
  const pdf = minimalPdf([['Guia de inventario', 'Revisa el stock cada lunes.']]);
  await page
    .locator('input[type="file"][accept*="application/pdf"]')
    .setInputFiles({ name: 'guia.pdf', mimeType: 'application/pdf', buffer: Buffer.from(pdf) });
  await expect(page.getByText('Recurso añadido ✓')).toBeVisible({ timeout: 30_000 });
  const markdown = page.locator('.cm-content').first();
  await expect(markdown).toContainText('::pdf[guia]{asset=');
  await expect(markdown).toContainText('Guia de inventario');
  // La vista previa usa el mismo pipeline de publicación: el visor PDF aparece.
  await expect(page.locator('.notion figure.one-pdf, .notion .one-pdf')).toHaveCount(1, {
    timeout: 15_000,
  });
});
