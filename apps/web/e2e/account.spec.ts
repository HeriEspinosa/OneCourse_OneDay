import { expect, test } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

test('páginas legales enlazadas desde el pie y desde «Entrar»', async ({ page }) => {
  await page.goto('/es/cursos');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacidad' }).click();
  await expect(page).toHaveURL(/\/es\/privacidad$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de privacidad');
  await expect(page.getByText(/Señales de integridad/)).toBeVisible();

  await page.goto('/en/sign-in');
  await page.getByRole('link', { name: 'Terms of use' }).first().click();
  await expect(page).toHaveURL(/\/en\/terms$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Terms of use');
});

test('descargar mis datos y borrar mi cuenta', async ({ page }) => {
  test.setTimeout(120_000);
  const email = uniqueEmail('borrar');
  await signIn(page, email, '/es/mi-aprendizaje');
  await expect(page.getByRole('heading', { name: 'Tus datos' })).toBeVisible({ timeout: 30_000 });

  // Exportación: JSON con el correo y sin secretos de sesión.
  const res = await page.request.get('/api/account/export');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-disposition']).toContain('attachment');
  const data = (await res.json()) as {
    user: { email: string };
    sessions: Array<Record<string, unknown>>;
  };
  expect(data.user.email).toBe(email);
  expect(Object.keys(data.sessions[0]!)).not.toContain('token');

  // Borrado: exige escribir el propio correo.
  await page.getByRole('button', { name: 'Eliminar mi cuenta' }).click();
  await page.getByLabel('Escribe tu correo para confirmar').fill('otro@onecourse.test');
  await page.getByRole('button', { name: 'Eliminar definitivamente' }).click();
  await expect(page.getByText('El correo no coincide con el de tu cuenta.')).toBeVisible();
  await page.getByLabel('Escribe tu correo para confirmar').fill(email);
  await page.getByRole('button', { name: 'Eliminar definitivamente' }).click();
  await expect(page).toHaveURL(/\/es$/);

  // Sin sesión: ni pista, ni datos, y «Mi aprendizaje» vuelve a pedir entrar.
  expect(
    (await page.context().cookies()).some(
      (c) => c.name === 'one_auth' || c.name.includes('better-auth.session'),
    ),
  ).toBe(false);
  expect((await page.request.get('/api/account/export')).status()).toBe(401);
  await page.goto('/es/mi-aprendizaje');
  await expect(page).toHaveURL(/\/es\/entrar/);
});
