import { expect, test } from '@playwright/test';

test.describe('sitio público', () => {
  test('home: héroe, curso del día y grafo @mobile', async ({ page }) => {
    await page.goto('/es');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Aprende algo nuevo hoy. Termínalo hoy.',
    );
    await expect(page.getByText('Curso del día', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /Desarrollador web/ }).first()).toBeVisible();
  });

  test('curso → concepto: ciclo O·N·E, JSON-LD y hreflang', async ({ page }) => {
    await page.goto('/es/cursos/javascript-esencial');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'JavaScript esencial en un día',
    );
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.join('')).toContain('"@type":"Course"');

    await page
      .getByRole('link', { name: 'Funciones puras, parámetros y límites', exact: true })
      .click();
    await expect(page).toHaveURL(/\/es\/cursos\/javascript-esencial\/funciones$/);
    await expect(page.getByRole('region', { name: 'Objetivo' })).toContainText(
      'Escribir funciones puras con parámetros por defecto, validación de límites y redondeo predecible en JavaScript.',
    );
    await expect(page.locator('.notion h2').first()).toHaveText('Situación real');
    await expect(page.getByRole('link', { name: 'Entrar para practicar' })).toBeVisible();
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      'href',
      /\/en\/courses\/essential-javascript\/functions$/,
    );
  });

  test('cambiar de idioma conserva la página traducida', async ({ page }) => {
    await page.goto('/es/cursos/git-en-un-dia/ramas');
    // El selector necesita la página hidratada (lee los hreflang del documento).
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: /EN · Idioma: English/ }).click();
    await expect(page).toHaveURL(/\/en\/courses\/git-in-one-day\/branches$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Branches, context switching, and hotfix flow',
    );
  });

  test('búsqueda instantánea con Ctrl+K (sin acentos, por prefijo)', async ({ page }) => {
    await page.goto('/es');
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('Control+k');
    await page.getByRole('combobox').fill('objecion');
    await expect(page.getByRole('option').first()).toContainText('Objeciones de precio en ventas');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/es\/cursos\/objeciones-de-precio$/);
  });

  test('cada página lleva a otra: profesión → cursos → siguiente paso', async ({ page }) => {
    await page.goto('/es/profesiones/desarrollador-web');
    await page.getByRole('link', { name: 'Git en un día' }).first().click();
    await expect(page.getByRole('heading', { name: 'Tu siguiente paso' })).toBeVisible();
  });

  test('concepto renombrado: redirección permanente; concepto inexistente: 404 real', async ({
    request,
  }) => {
    const renamed = await request.get('/es/cursos/typescript-esencial/tipos-e-inferencia', {
      maxRedirects: 0,
    });
    expect(renamed.status()).toBe(308);
    expect(renamed.headers().location).toMatch(/\/es\/cursos\/typescript-esencial\/tipos$/);

    // Slug distinto en cada ejecución: la primera visita, sin caché, también debe responder 404.
    const missing = await request.get(`/es/cursos/typescript-esencial/no-existe-${Date.now()}`);
    expect(missing.status()).toBe(404);
  });

  test('las respuestas nunca llegan al navegador', async ({ page }) => {
    for (const url of [
      '/es/cursos/git-en-un-dia/commits',
      '/es/cursos/objeciones-de-precio/traducir-precio-en-valor',
      '/es/cursos/javascript-esencial/arrays-map-filter-reduce',
    ]) {
      const html = await (await page.request.get(url)).text();
      expect(html).not.toMatch(
        /"correct":true|"answer":|"accept":|"reference":|"hidden":\{|"nodes":\{|horas \* costo/,
      );
    }
  });
});
