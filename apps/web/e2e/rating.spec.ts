import { execSync } from 'node:child_process';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

const root = path.resolve(import.meta.dirname, '../../..');

/**
 * Valoración de la plataforma: pie de página, botón flotante, edición y bandeja de Studio.
 */
test.describe('valoración de la plataforma', () => {
  test('un visitante sin sesión ve la invitación a entrar en el pie', async ({ page }) => {
    await page.goto('/es');
    const footerRating = page.getByRole('region', { name: '¿Qué te parece OneCourse OneDay?' });
    await expect(footerRating.getByRole('link', { name: 'Entrar para valorar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Valorar OneCourse OneDay' })).toHaveCount(0);
  });

  test('valora desde el botón flotante, edita desde el pie y aparece en Studio', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const email = uniqueEmail('rating');
    const comment = `Valoración E2E ${Date.now()}`;

    await signIn(page, email, '/es/cursos');
    await page.waitForLoadState('networkidle');

    // Botón flotante → diálogo → 4 estrellas + comentario
    await page.getByRole('button', { name: 'Valorar OneCourse OneDay' }).click();
    const dialog = page.getByRole('dialog', { name: '¿Qué te parece OneCourse OneDay?' });
    await dialog.getByRole('button', { name: 'Enviar valoración' }).click();
    await expect(dialog.getByRole('alert')).toHaveText('Elige de 1 a 5 estrellas.');
    // Se pulsa la estrella completa (el <label>), como lo haría una persona.
    await dialog.locator('label', { hasText: '4 de 5 estrellas' }).click();
    await expect(dialog.getByRole('radio', { name: '4 de 5 estrellas' })).toBeChecked();
    await dialog.getByLabel('Comentario (opcional)').fill(comment);
    await dialog.getByRole('button', { name: 'Enviar valoración' }).click();
    await expect(dialog.getByText('¡Gracias por tu valoración!')).toBeVisible();
    await dialog.getByRole('button', { name: 'Cerrar' }).click();

    // Ya valoró: el botón flotante desaparece y el pie muestra su valoración
    await expect(page.getByRole('button', { name: 'Valorar OneCourse OneDay' })).toHaveCount(0);
    const footerRating = page.getByRole('region', { name: '¿Qué te parece OneCourse OneDay?' });
    await expect(
      footerRating.getByRole('img', { name: 'Tu valoración: 4 de 5 estrellas' }),
    ).toBeVisible();

    // Editar desde el pie: sigue siendo una sola valoración
    await footerRating.getByRole('button', { name: 'Editar mi valoración' }).click();
    await footerRating.locator('label', { hasText: '5 de 5 estrellas' }).click();
    await footerRating.getByRole('button', { name: 'Actualizar valoración' }).click();
    await expect(
      footerRating.getByRole('img', { name: 'Tu valoración: 5 de 5 estrellas' }),
    ).toBeVisible();

    // Studio → Valoraciones (rol ADMIN concedido por CLI contra la base local)
    execSync(`pnpm admin:grant ${email} ADMIN`, { cwd: root, stdio: 'pipe' });
    await page.goto('/es/studio/ratings?filter=comments');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Valoraciones de la plataforma',
    );
    const row = page.getByRole('row').filter({ hasText: comment });
    await expect(row).toContainText('5 de 5');
    await expect(row).toContainText('Pie de página');
  });
});
