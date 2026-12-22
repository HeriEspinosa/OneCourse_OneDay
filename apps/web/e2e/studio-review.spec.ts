import { execSync } from 'node:child_process';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { signIn, uniqueEmail } from './helpers';

const root = path.resolve(import.meta.dirname, '../../..');
const MAILPIT = process.env.MAILPIT_URL ?? 'http://localhost:8026';
const COURSE = 'Objeciones de precio en ventas';
const grant = (email: string, role: string) =>
  execSync(`pnpm admin:grant ${email} ${role}`, { cwd: root, stdio: 'pipe' });

async function openCourse(page: Page) {
  await page.goto('/es/studio');
  // El directorio está paginado: se filtra por título para no depender de en qué página cae el curso.
  await page.getByRole('searchbox', { name: 'Filtrar por título o clave…' }).fill(COURSE);
  await page
    .getByRole('link', { name: new RegExp(COURSE) })
    .last()
    .click();
  await expect(page.getByRole('heading', { name: COURSE, level: 1 })).toBeVisible();
}

async function mailSubjects(to: string): Promise<string[]> {
  const res = (await (
    await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)
  ).json()) as { messages: Array<{ Subject: string }> };
  return res.messages.map((m) => m.Subject);
}

test('flujo editorial: historial, revisión, cambios pedidos y aprobación', async ({ browser }) => {
  test.setTimeout(240_000);
  const editorEmail = uniqueEmail('editor');
  const adminEmail = uniqueEmail('admin');
  // Las notas quedan en la actividad del curso semilla: cada ejecución usa las suyas.
  const changesNote = `Añade un ejemplo de pregunta abierta (${Date.now().toString(36)}).`;
  const editor = await (await browser.newContext()).newPage();
  const admin = await (await browser.newContext()).newPage();
  editor.on('dialog', (d) => d.accept());
  await signIn(editor, editorEmail, '/es');
  await signIn(admin, adminEmail, '/es');
  grant(editorEmail, 'EDITOR');
  grant(adminEmail, 'ADMIN');

  try {
    // Estado conocido: si una ejecución anterior dejó el curso en revisión, se publica primero.
    await openCourse(admin);
    const leftover = admin.getByRole('button', { name: 'Aprobar y publicar' });
    if (await leftover.isVisible()) {
      await leftover.click();
      await expect(admin.getByText('¡Publicado!', { exact: false })).toBeVisible({
        timeout: 60_000,
      });
    }

    // Editor: guarda un concepto y usa el historial para comparar y restaurar.
    await openCourse(editor);
    await editor.getByRole('link', { name: 'Escuchar la objeción real' }).click();
    const objective = editor.getByPlaceholder('Calcular… · Crear… · Resolver…');
    const original = await objective.inputValue();
    await editor.getByRole('button', { name: 'Guardar' }).click();
    await expect(editor.getByText('Guardado ✓')).toBeVisible();

    await objective.fill('Responder con preguntas abiertas antes de defender el precio.');
    await editor.getByRole('button', { name: 'Historial' }).click();
    await editor.getByRole('list', { name: 'Versiones' }).getByRole('button').first().click();
    await expect(editor.getByText('Objetivo', { exact: true })).toBeVisible();
    await editor.getByRole('button', { name: 'Restaurar en el editor' }).click();
    await expect(objective).toHaveValue(original);
    await expect(editor.getByText('Versión restaurada en el editor')).toBeVisible();

    // Editor: envía a revisión con una nota.
    await openCourse(editor);
    await expect(editor.getByText('Cambios sin publicar')).toBeVisible();
    // Los editores también publican; la revisión es una segunda mirada opcional.
    await expect(editor.getByRole('button', { name: 'Publicar cambios' })).toBeVisible();
    await editor.getByRole('button', { name: 'Enviar a revisión' }).click();
    await editor
      .getByPlaceholder('Qué cambiaste y en qué fijarse…')
      .fill('Revisé el primer concepto.');
    await editor.getByRole('button', { name: 'Enviar', exact: true }).click();
    await expect(editor.getByText('Enviado a revisión. Avisamos al equipo.')).toBeVisible({
      timeout: 60_000,
    });
    await expect.poll(() => mailSubjects(adminEmail)).toContain(`Revisión pendiente: ${COURSE}`);

    // Administrador: lo ve pendiente, pide cambios (la nota es obligatoria).
    await admin.goto('/es/studio');
    await expect(admin.getByText(/Pendientes de revisión/)).toBeVisible();
    await openCourse(admin);
    await expect(admin.getByText(/Pendiente de revisión: apruébalo/)).toBeVisible();
    await admin.getByRole('button', { name: 'Pedir cambios' }).click();
    await expect(admin.getByText('Escribe qué hay que cambiar')).toBeVisible();
    await admin.getByPlaceholder('Qué está bien y qué hay que cambiar…').fill(changesNote);
    await admin.getByRole('button', { name: 'Pedir cambios' }).click();
    await expect(admin.getByText('Cambios pedidos. El curso vuelve a borrador')).toBeVisible();
    await expect.poll(() => mailSubjects(editorEmail)).toContain(`Cambios pedidos: ${COURSE}`);

    // Editor: ve la nota en la actividad y reenvía. Administrador: aprueba y publica.
    await openCourse(editor);
    await expect(editor.getByText(changesNote)).toBeVisible();
    await editor.getByRole('button', { name: 'Enviar a revisión' }).click();
    await editor.getByRole('button', { name: 'Enviar', exact: true }).click();
    await expect(editor.getByText('Enviado a revisión.', { exact: false })).toBeVisible({
      timeout: 60_000,
    });

    await openCourse(admin);
    await admin.getByRole('button', { name: 'Aprobar y publicar' }).click();
    await expect(admin.getByText('¡Publicado!', { exact: false })).toBeVisible({ timeout: 60_000 });
    await admin.reload();
    await expect(admin.getByText('aprobó').first()).toBeVisible();
    await expect(admin.getByText('Cambios sin publicar')).toHaveCount(0);
    await expect.poll(() => mailSubjects(editorEmail)).toContain(`Publicado: ${COURSE}`);
  } finally {
    grant(adminEmail, 'LEARNER');
  }
});
