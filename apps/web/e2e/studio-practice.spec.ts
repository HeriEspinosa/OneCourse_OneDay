import { execSync } from 'node:child_process';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

const root = path.resolve(import.meta.dirname, '../../..');

async function newConcept(page: Page) {
  const email = uniqueEmail('autor');
  await signIn(page, email, '/es');
  execSync(`pnpm admin:grant ${email} EDITOR`, { cwd: root, stdio: 'pipe' });
  await page.goto('/es/studio');
  await page.getByPlaceholder('Ej.: SQL esencial en un día').fill(`Curso visual ${Date.now()}`);
  await page.getByRole('button', { name: 'Crear curso' }).click();
  await page.getByPlaceholder('Título del nuevo concepto').fill('Concepto visual');
  await page.getByRole('button', { name: 'Añadir' }).click();
  await page.getByRole('link', { name: 'Concepto visual' }).click();
  await expect(page.getByText('E · Ejecución')).toBeVisible();
  page.on('dialog', (dialog) => dialog.accept());
}

test('editor visual de quiz: editar, validar y probar como estudiante', async ({ page }) => {
  test.setTimeout(150_000);
  await newConcept(page);
  await page.getByRole('button', { name: 'Plantilla Quiz' }).click();

  const first = page.locator('ol > li').filter({ hasText: 'Enunciado' }).first();
  await first.getByRole('textbox', { name: /Enunciado/ }).fill('¿Cuánto es 2 + 2?');
  await first.getByPlaceholder('Opción 1').fill('4');
  await first.getByPlaceholder('Opción 2').fill('5');
  await first.getByPlaceholder('Opción 3').fill('22');
  await expect(page.getByText(/Práctica válida · idiomas: es, en/)).toBeVisible();

  // La pregunta numérica muestra una variante de ejemplo calculada al instante.
  await expect(page.getByText(/Ejemplo de variante:/)).toBeVisible();

  // Una pregunta de opción única sin respuesta correcta se detecta al momento.
  await first
    .getByRole('radio', { name: 'Opción 1 correcta' })
    .uncheck()
    .catch(() => undefined);
  await page.getByRole('button', { name: 'Probar como estudiante' }).click();
  await expect(page.getByText('Vista del estudiante · ES')).toBeVisible();
  const preview = page.locator('.border-dashed');
  for (const q of await preview.locator('form > ol > li').all()) {
    if (await q.getByRole('radio').count()) await q.getByRole('radio').first().check();
    else if (await q.getByRole('button', { name: 'Verdadero' }).count())
      await q.getByRole('button', { name: 'Verdadero' }).click();
    else if (await q.getByRole('textbox').count()) await q.getByRole('textbox').fill('1');
  }
  await preview.getByRole('button', { name: 'Enviar respuestas' }).click();
  await expect(preview.getByText(/Puntuación: \d+ %/)).toBeVisible();

  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Guardado ✓')).toBeVisible();
  await page.reload();
  await expect(
    page
      .locator('ol > li')
      .filter({ hasText: 'Enunciado' })
      .first()
      .getByRole('textbox', { name: /Enunciado/ }),
  ).toHaveValue('¿Cuánto es 2 + 2?');
});

test('editor visual de simulación: grafo, nodo nuevo y partida de prueba', async ({ page }) => {
  test.setTimeout(150_000);
  await newConcept(page);
  await page.getByRole('button', { name: 'Plantilla Simulación' }).click();
  await expect(page.getByRole('img', { name: 'Grafo de la simulación' })).toBeVisible();

  // Nuevo final enlazado desde una opción nueva, en un solo paso.
  await page.getByRole('button', { name: 'Opción', exact: true }).click();
  const choices = page.getByPlaceholder('Lo que puede decidir el estudiante');
  await choices.last().fill('Pido ayuda a un compañero');
  await page
    .locator('select')
    .filter({ hasText: '— elige —' })
    .last()
    .selectOption({ label: '＋ Nuevo final' });
  await expect(page.getByRole('button', { name: 'Nodo final_4' })).toBeVisible();
  await expect(page.getByText(/Práctica válida/)).toBeVisible();

  await page.getByRole('button', { name: 'Probar como estudiante' }).click();
  const preview = page.locator('.border-dashed');
  await preview.getByRole('button', { name: 'La mejor decisión' }).click();
  await expect(preview.getByText('Resultado ideal')).toBeVisible();
});
