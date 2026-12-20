import { expect, test } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

/** Presupuestos de rendimiento que no deben retroceder. */
test.describe('rendimiento', () => {
  test('un visitante anónimo no consulta la sesión y la CSS es un archivo cacheable', async ({
    page,
  }) => {
    const sessionCalls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/api/auth/')) sessionCalls.push(req.url());
    });
    const response = await page.goto('/es/cursos/javascript-esencial');
    await page.waitForLoadState('networkidle');
    expect(sessionCalls).toEqual([]);

    // CSS enlazada (se cachea entre páginas), no incrustada en cada documento ni en la navegación.
    const html = (await response!.text()) as string;
    expect(html).toMatch(/<link rel="stylesheet"/);
    expect(html).not.toMatch(/<style[^>]*>[^<]*@font-face/);
  });

  test('tras entrar, la pista de sesión activa la cabecera y desaparece al salir', async ({
    page,
  }) => {
    await signIn(page, uniqueEmail('pista'), '/es');
    const hint = async () => (await page.context().cookies()).find((c) => c.name === 'one_auth');
    expect((await hint())?.value).toBe('1');
    expect((await hint())?.httpOnly).toBe(false);

    await page.goto('/es/cursos');
    const menu = page.locator('summary[aria-label^="pista+"]');
    await expect(menu).toBeVisible();
    await menu.click();
    await page.getByRole('button', { name: 'Salir' }).click();
    await expect.poll(async () => (await hint())?.value ?? '').toBe('');
  });
});
