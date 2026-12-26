import { execSync } from 'node:child_process';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

const root = path.resolve(import.meta.dirname, '../../..');

test.describe('salud, PWA, embeds, donaciones y suite de aprendizaje', () => {
  test('salud del servicio, PWA offline, embeds CSP y donaciones /apoyar @mobile', async ({
    page,
    request,
  }) => {
    const live = await request.get('/api/health');
    expect(live.status()).toBe(200);
    expect(await live.json()).toMatchObject({ status: 'ok' });

    const health = await request.get('/api/health/ready');
    expect(health.status()).toBe(200);
    const body = (await health.json()) as { checks: { db: string } };
    expect(body.checks.db).toBe('ok');

    const sw = await request.get('/sw.js');
    expect(sw.status()).toBe(200);
    expect(sw.headers()['service-worker-allowed']).toBe('/');

    await page.goto('/es/offline');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Sin conexión');

    await page.goto('/es/apoyar');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('gratis');
    await expect(page.getByText('100 % Gratis siempre')).toBeVisible();

    const embed = await request.get('/es/embed/courses/javascript-esencial');
    expect(embed.status()).toBe(200);
    expect(embed.headers()['content-security-policy']).toContain("frame-ancestors 'self'");
  });

  test('notas personales, feedback en Studio, portafolio público, equipos y donaciones admin', async ({
    page,
    request,
  }) => {
    test.setTimeout(180_000);
    const email = uniqueEmail('growth');
    const handle = `one-${Date.now().toString(36)}`;
    const noteText = `Nota E2E ${Date.now()}`;
    const feedbackMsg = `Reporte E2E de claridad ${Date.now()}`;

    await signIn(page, email, '/es/cursos/javascript-esencial/funciones');
    await page.waitForLoadState('networkidle');

    // Marcador y nota personal
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByRole('button', { name: 'Guardado' })).toBeVisible();
    await page.getByRole('button', { name: 'Notas personales' }).click();
    await page.getByPlaceholder(/Anota ideas clave/).fill(noteText);
    await page.getByRole('button', { name: 'Guardar nota' }).click();
    await expect(page.getByText('Guardado', { exact: true }).last()).toBeVisible();

    // Feedback en concepto
    await page.getByRole('button', { name: 'Reportar error o feedback' }).click();
    await page.getByPlaceholder(/Cuéntanos qué te sirvió/).fill(feedbackMsg);
    await page.getByRole('button', { name: 'Enviar reporte' }).click();
    await expect(page.getByText(/El equipo editorial revisará tu reporte/)).toBeVisible();

    // Mi aprendizaje: nota visible y activación del portafolio público
    await page.goto('/es/mi-aprendizaje');
    await expect(page.getByText(noteText)).toBeVisible();
    await page.getByLabel('Activar portafolio público de certificados').check();
    await page.locator('#portfolio-handle').fill(handle);
    await page.getByRole('button', { name: 'Guardar preferencias' }).click();
    await expect(page.getByText('Preferencias guardadas')).toBeVisible();

    // Portafolio público verificable sin exponer el correo.
    // No se usa `page.content()`: incluiría el menú de la cabecera, que muestra a su dueño su propio
    // correo en cuanto carga la sesión (y el resultado dependería de esa carrera).
    await page.goto(`/es/perfiles/${handle}`);
    await expect(page.getByText(`@${handle}`)).toBeVisible();
    // 1) Lo que recibe cualquier visitante anónimo (HTML y datos RSC) no contiene el correo.
    const publicHtml = await (await request.get(`/es/perfiles/${handle}`)).text();
    expect(publicHtml).toContain(handle);
    expect(publicHtml).not.toContain(email);
    // 2) El contenido del portafolio tampoco lo muestra, ni siquiera a su dueño con sesión.
    expect(await page.locator('main').innerHTML()).not.toContain(email);

    // Equipos gratuitos: crear organización y ver matriz de progreso
    const teamName = `Equipo E2E ${Date.now()}`;
    await page.goto('/es/equipos');
    await page.getByPlaceholder(/Ingeniería Acme/).fill(teamName);
    await page.getByRole('button', { name: 'Crear equipo' }).click();
    await expect(page.getByRole('heading', { name: teamName, level: 1 })).toBeVisible();

    // Studio como ADMIN: resolver feedback y abrir panel de donaciones
    execSync(`pnpm admin:grant ${email} ADMIN`, { cwd: root, stdio: 'pipe' });
    await page.goto('/es/studio/feedback');
    await expect(page.getByText(feedbackMsg)).toBeVisible();

    await page.goto('/es/studio/donations');
    await expect(
      page.getByRole('heading', { name: 'Donaciones voluntarias', level: 1 }),
    ).toBeVisible();
  });
});
