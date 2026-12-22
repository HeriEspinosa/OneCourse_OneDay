import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { parse } from 'yaml';
import { signIn, uniqueEmail } from './helpers';

const contentDir = path.resolve(import.meta.dirname, '../../../content/courses');

/** Conceptos del curso según `content/` (carpetas `01-…`, `02-…`): el total crece al ampliar un curso. */
const conceptCount = (course: string) =>
  readdirSync(path.join(contentDir, course)).filter((entry) => /^\d{2}-/.test(entry)).length;

/**
 * Lee el `practice.yaml` de un concepto. Los datos que cambian al reescribir el contenido
 * (preguntas por intento, tiempo mínimo, requisitos ocultos, solución de referencia) se toman de aquí
 * para que las pruebas sigan verificando el comportamiento y no un texto concreto.
 */
const practiceYaml = (course: string, folder: string) =>
  parse(readFileSync(path.join(contentDir, course, folder, 'practice.yaml'), 'utf8'));

test.describe('Ejecución (E) con sesión', () => {
  test('simulación: camino ideal aprueba y el progreso persiste', async ({ page }) => {
    await signIn(page, uniqueEmail('sim'), '/es/cursos/git-en-un-dia/ramas');
    await page.getByRole('button', { name: 'Empezar práctica' }).click();

    // Camino ideal de `02-ramas/practice.yaml` (el mismo que verifica learning.test en @one/db).
    // Las opciones se buscan por frases sin código: el `código` puede mostrarse como <code>.
    await page.getByRole('button', { name: /que tomo el caso y guardo mi avance/ }).click();
    await expect(page.getByText(/quedaron protegidos en un stash etiquetado/)).toBeVisible();
    await page.getByRole('button', { name: /git pull --ff-only origin main/ }).click();
    await page
      .getByRole('button', { name: /Añado una prueba unitaria que reproduce el fallo/ })
      .click();
    await page.getByRole('button', { name: /Confirmo la recuperación en/ }).click();
    await page
      .getByRole('button', { name: /dejo un resumen breve en el hilo del incidente/ })
      .click();

    await expect(page.getByText('Incidente resuelto con rigor profesional')).toBeVisible();
    await expect(page.getByText('¡Aprobado!')).toBeVisible();

    await page.goto('/es/cursos/git-en-un-dia');
    await expect(
      page.getByText(`1 de ${conceptCount('git-en-un-dia')} conceptos aprobados`),
    ).toBeVisible();
  });

  test('quiz: cada intento es distinto y un fallo impone espera', async ({ page }) => {
    const quiz = practiceYaml('git-en-un-dia', '04-deshacer');
    const itemsPerAttempt: number = quiz.content.es.itemsPerAttempt;
    // Anti-trampa: el servidor rechaza envíos antes de `minTimeSec`; la prueba respeta ese tiempo real.
    const minTimeMs: number = (quiz.settings?.minTimeSec ?? 0) * 1000;
    test.setTimeout(minTimeMs + 120_000);

    await signIn(page, uniqueEmail('quiz'), '/es/cursos/git-en-un-dia/deshacer-cambios');
    await page.getByRole('button', { name: 'Empezar práctica' }).click();
    const questions = page.locator('form > ol > li');
    // El reproductor se descarga bajo demanda: en desarrollo la primera compilación puede tardar.
    await expect(questions.first()).toBeVisible({ timeout: 45_000 });
    await expect(questions).toHaveCount(itemsPerAttempt);

    // Responde todo "mal a propósito": última opción / Verdadero / texto inválido.
    // Las preguntas de ordenar ya llegan con un orden inicial (cuentan como respondidas).
    for (const q of await questions.all()) {
      if (await q.getByRole('radio').count()) await q.getByRole('radio').last().check();
      else if (await q.getByRole('checkbox').count()) await q.getByRole('checkbox').last().check();
      else if (await q.getByRole('button', { name: 'Falso' }).count()) {
        await q.getByRole('button', { name: 'Verdadero' }).click();
      } else if (await q.getByRole('textbox').count())
        await q.getByRole('textbox').fill('respuesta-invalida');
    }
    await page.waitForTimeout(minTimeMs + 1_000);
    await page.getByRole('button', { name: 'Enviar respuestas' }).click();
    await expect(page.getByText(/Puntuación: \d+ %/)).toBeVisible();

    // Las respuestas correctas no se revelan mientras queden intentos.
    await expect(page.getByText('Respuesta correcta:')).toHaveCount(0);
    if (await page.getByText('Aún no', { exact: true }).isVisible()) {
      await page.getByRole('button', { name: 'Intentar de nuevo' }).click();
      await expect(page.getByText(/Puedes volver a intentarlo en/)).toBeVisible();
    }
  });

  test('SQL: PostgreSQL en el navegador para probar y datasets ocultos en el servidor', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await signIn(page, uniqueEmail('sql'), '/es/cursos/sql-esencial/combinar-tablas-con-join');
    await page.getByRole('button', { name: 'Empezar práctica' }).click();
    const editor = page.locator('.cm-content');
    await expect(editor).toBeVisible({ timeout: 45_000 });
    await expect(page.getByText('Tablas disponibles')).toBeVisible();

    const write = async (sql: string) => {
      await editor.click();
      await page.keyboard.press('Control+a');
      await page.keyboard.press('Delete');
      await page.keyboard.type(sql);
    };
    const visible = page.locator('li', {
      hasText: 'Clientes con pagados, solo cancelados y sin pedidos',
    });

    // Error típico: INNER JOIN + WHERE pierde a los clientes sin pedidos pagados.
    await write(
      "SELECT c.id, c.nombre, COUNT(p.id) AS pedidos_pagados, SUM(p.total) AS total_pagado FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.estado = 'pagado' GROUP BY c.id, c.nombre ORDER BY total_pagado DESC, c.id",
    );
    await page.getByRole('button', { name: 'Probar (tests visibles)' }).click();
    await expect(visible).toHaveClass(/danger/, { timeout: 60_000 });

    // Solución de referencia del propio contenido, en una sola línea (el editor autoindenta los saltos).
    const reference: string = practiceYaml('sql-esencial', '05-join').content.es.hidden.reference;
    await write(reference.replace(/\s+/g, ' ').trim());
    await page.getByRole('button', { name: 'Probar (tests visibles)' }).click();
    await expect(visible).toHaveClass(/sprout/, { timeout: 30_000 });

    await page.getByRole('button', { name: 'Enviar solución' }).click();
    await expect(page.getByText(/de \d+ tests ocultos superados/)).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText('¡Aprobado!')).toBeVisible();
  });

  test('código: la trampa de codificar los tests visibles no aprueba', async ({ page }) => {
    await signIn(page, uniqueEmail('code'), '/es/cursos/javascript-esencial/arrays');
    await page.getByRole('button', { name: 'Empezar práctica' }).click();
    const editor = page.locator('.cm-content');
    await expect(editor).toBeVisible({ timeout: 45_000 });
    await editor.click();
    await page.keyboard.press('Control+a');
    // Devuelve a mano el resultado de cada test visible ([1,2,3,4] → 6, [] → 0,
    // [-2,-3,-4,5] → -6, [1,3,5,-7] → 0) sin resolver el problema.
    await page.keyboard.type(
      'function sumEven(n) { return n.length !== 4 ? 0 : n[1] === 2 ? 6 : n[0] === -2 ? -6 : 0; }',
    );

    await page.getByRole('button', { name: 'Probar (tests visibles)' }).click();
    await expect(page.locator('li', { hasText: '[1, 2, 3, 4] → 6' })).toHaveClass(/sprout/);

    await page.getByRole('button', { name: 'Enviar solución' }).click();
    await expect(page.getByText(/de \d+ tests ocultos superados/)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('Aún no', { exact: true })).toBeVisible();
  });
});

test.describe('HTML/CSS: se analiza, nunca se ejecuta', () => {
  const practice = parse(
    readFileSync(
      path.resolve(
        import.meta.dirname,
        '../../../content/courses/html-css-esencial/01-estructura/practice.yaml',
      ),
      'utf8',
    ),
  );
  const reference: string = practice.content.es.hidden.reference;
  const hiddenTotal: number = practice.content.es.hidden.checks.length;

  /** Pega el código en CodeMirror (escribirlo cerraría etiquetas solo). */
  async function pasteCode(page: Page, code: string) {
    const editor = page.locator('.cm-content');
    await expect(editor).toBeVisible({ timeout: 45_000 });
    await editor.click();
    await page.keyboard.press('Control+a');
    await editor.evaluate((el, text) => {
      const data = new DataTransfer();
      data.setData('text/plain', text);
      el.dispatchEvent(
        new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
      );
    }, code);
  }

  test('requisitos en vivo, vista previa aislada y requisitos ocultos', async ({ page }) => {
    await signIn(page, uniqueEmail('html'), '/es/cursos/html-css-esencial/html-semantico');
    await page.getByRole('button', { name: 'Empezar práctica' }).click();
    const footer = page.locator('ul[aria-live] > li', { hasText: 'El pie es un <footer>' });
    await expect(footer).toBeVisible({ timeout: 45_000 });
    await expect(footer).not.toHaveClass(/sprout/);

    // Cumple todo lo visible, pero olvida el idioma y el texto alternativo (requisitos del enunciado).
    await pasteCode(
      page,
      reference
        .replace(' lang="es"', '')
        .replace(/ alt="[^"]*"/, '')
        .replace('</body>', '<script>document.title = "pwned"</script></body>'),
    );
    await expect(footer).toHaveClass(/sprout/);
    await expect(
      page.locator('ul[aria-live] > li', {
        hasText: 'Un <nav> dentro de <header> contiene los tres enlaces',
      }),
    ).toHaveClass(/sprout/);

    const preview = page.locator('iframe[title="Vista previa de tu página"]');
    await expect(preview).toHaveAttribute('sandbox', '');
    await expect(
      page
        .frameLocator('iframe[title="Vista previa de tu página"]')
        .getByRole('heading', { name: 'Blog de Ana' }),
    ).toBeVisible();
    expect(await preview.evaluate((frame: HTMLIFrameElement) => frame.contentDocument)).toBeNull();

    await page.getByRole('button', { name: 'Enviar solución' }).click();
    // Faltan 2 requisitos ocultos: idioma y texto alternativo.
    await expect(
      page.getByText(`${hiddenTotal - 2} de ${hiddenTotal} requisitos ocultos cumplidos`),
    ).toBeVisible({ timeout: 30_000 });
    await expect(
      page.getByText(/Requisito del enunciado sin cumplir: El documento declara idioma español/),
    ).toBeVisible();
    await expect(page.getByText('Aún no', { exact: true })).toBeVisible();
  });

  test('la página semántica y accesible aprueba', async ({ page }) => {
    await signIn(page, uniqueEmail('html'), '/es/cursos/html-css-esencial/html-semantico');
    await page.getByRole('button', { name: 'Empezar práctica' }).click();
    await pasteCode(page, reference);
    await expect(
      page.locator('ul[aria-live] > li', { hasText: 'El pie es un <footer>' }),
    ).toHaveClass(/sprout/);
    await page.getByRole('button', { name: 'Enviar solución' }).click();
    await expect(
      page.getByText(`${hiddenTotal} de ${hiddenTotal} requisitos ocultos cumplidos`),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('¡Aprobado!')).toBeVisible();
  });
});
