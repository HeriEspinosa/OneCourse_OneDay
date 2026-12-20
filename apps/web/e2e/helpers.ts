import { expect, type Page } from '@playwright/test';

const MAILPIT = process.env.MAILPIT_URL ?? 'http://localhost:8026';

/** Inicia sesión con magic link leyendo el correo desde Mailpit (entorno local / CI). */
export async function signIn(page: Page, email: string, next = '/es') {
  const since = Date.now();
  await page.goto(`/es/entrar?next=${encodeURIComponent(next)}`);
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByRole('button', { name: 'Enviar enlace' }).click();
  await expect(page.getByRole('status')).toContainText('Revisa tu correo');

  let link: string | undefined;
  for (let i = 0; i < 30 && !link; i++) {
    const list = (await (
      await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`)
    ).json()) as {
      messages: Array<{ ID: string; Created: string }>;
    };
    const message = list.messages.find((m) => new Date(m.Created).getTime() >= since - 2000);
    if (message) {
      const full = (await (await fetch(`${MAILPIT}/api/v1/message/${message.ID}`)).json()) as {
        Text: string;
      };
      link = /(https?:\/\/\S+magic-link\/verify\S+)/.exec(full.Text)?.[1];
    }
    if (!link) await page.waitForTimeout(500);
  }
  if (!link) throw new Error('No llegó el magic link');
  await page.goto(link);
  await page.waitForURL((url) => !url.pathname.includes('/api/auth'));
}

export function uniqueEmail(prefix: string) {
  return `${prefix}+${Date.now()}@onecourse.test`;
}
