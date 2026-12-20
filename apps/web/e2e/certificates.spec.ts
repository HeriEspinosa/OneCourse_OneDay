import { execSync } from 'node:child_process';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

/**
 * Certificación ONE de extremo a extremo: verificación pública con estado HTTP real, forma canónica del
 * código, imagen para compartir, panel de «Mi aprendizaje» y revocación.
 * El certificado se emite con el motor real a partir de evidencia sembrada (fixtures/certificate.ts).
 */
const root = path.resolve(import.meta.dirname, '../../..');
const fixture = path.resolve(import.meta.dirname, 'fixtures/certificate.ts');

function runFixture(...args: string[]): string {
  return execSync(
    `pnpm --filter @one/cli exec tsx --env-file-if-exists=../../.env "${fixture}" ${args.join(' ')}`,
    {
      cwd: root,
      stdio: 'pipe',
    },
  ).toString();
}

test('código mal formado o inexistente: 404 real y aviso en el verificador', async ({ page }) => {
  for (const code of ['hola', 'ONE-R-0000-0000-0000']) {
    const response = await page.goto(`/es/certificados/${code}`);
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('alert').filter({ hasText: 'No existe ningún certificado' }),
    ).toBeVisible();
    await expect(page.getByLabel('Código de verificación')).toHaveValue(code);
  }
});

test.describe('con un certificado emitido', () => {
  test.describe.configure({ mode: 'serial' });

  const email = uniqueEmail('cert');
  let code = '';

  test.beforeAll(() => {
    const lastLine = runFixture('issue', email).trim().split('\n').at(-1) ?? '';
    code = (JSON.parse(lastLine) as { code: string }).code;
  });

  test.afterAll(() => {
    runFixture('cleanup', email);
  });

  test('se verifica desde el formulario y se comparte', async ({ page, request }) => {
    await page.goto('/es/certificados');
    await page.getByLabel('Código de verificación').fill(code.toLowerCase());
    await page.getByRole('button', { name: 'Verificar' }).click();
    await page.waitForURL(`**/es/certificados/${code}`);

    await expect(page.getByRole('heading', { level: 1, name: 'Ada E2E' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Certificado válido' })).toBeVisible();
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(jsonLd.join('\n')).toContain('EducationalOccupationalCredential');
    await expect(page.getByRole('link', { name: 'Añadir a LinkedIn' })).toHaveAttribute(
      'href',
      new RegExp(`certId=${code}`),
    );

    // La URL con el código en minúsculas redirige a la forma canónica.
    const lower = await request.get(`/es/certificados/${code.toLowerCase()}`, { maxRedirects: 0 });
    expect(lower.status()).toBe(308);

    // La imagen Open Graph se genera para compartir en LinkedIn o mensajería.
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toBeTruthy();
    const ogUrl = new URL(og!);
    const image = await request.get(`${ogUrl.pathname}${ogUrl.search}`);
    expect(image.status()).toBe(200);
    expect(image.headers()['content-type']).toContain('image/png');
  });

  test('aparece en «Mi aprendizaje» de su titular', async ({ page }) => {
    await signIn(page, email, '/es/mi-aprendizaje');
    await page.goto('/es/mi-aprendizaje');
    await expect(page.getByRole('link', { name: new RegExp(code) })).toBeVisible();
  });

  test('revocado: la verificación lo dice y ya no se puede compartir', async ({ page }) => {
    execSync(`pnpm cert:revoke ${code} e2e`, { cwd: root, stdio: 'pipe' });
    const response = await page.goto(`/es/certificados/${code}`);
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole('status').filter({ hasText: 'Certificado revocado' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Añadir a LinkedIn' })).toHaveCount(0);
  });
});
