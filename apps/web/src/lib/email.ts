import 'server-only';
import { BRAND } from '@one/core';

/**
 * Envío de correos transaccionales.
 * Producción: Resend (API HTTP). Local: SMTP hacia Mailpit (http://localhost:8026).
 */
export async function sendEmail(params: { to: string; subject: string; html: string; text: string }) {
  const from = process.env.EMAIL_FROM ?? `${BRAND.name} <hola@onecourseoneday.com>`;

  if (process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: params.to, subject: params.subject, html: params.html, text: params.text }),
    });
    if (!res.ok) throw new Error(`Resend respondió ${res.status}: ${await res.text()}`);
    return;
  }

  if (process.env.SMTP_URL) {
    const { createTransport } = await import('nodemailer');
    await createTransport(process.env.SMTP_URL).sendMail({ from, ...params });
    return;
  }

  console.info(`[email] ${params.to} · ${params.subject}\n${params.text}`);
}

export function magicLinkEmail(url: string, locale: 'es' | 'en') {
  const copy =
    locale === 'en'
      ? { subject: 'Your sign-in link', title: 'Sign in to OneCourse OneDay', cta: 'Sign in', note: 'The link expires in 5 minutes. If you did not request it, ignore this email.' }
      : { subject: 'Tu enlace para entrar', title: 'Entra a OneCourse OneDay', cta: 'Entrar', note: 'El enlace caduca en 5 minutos. Si no lo pediste, ignora este correo.' };
  const html = `<!doctype html><html><body style="margin:0;background:#faf9f6;font-family:system-ui,sans-serif;color:#0e0e10">
  <div style="max-width:480px;margin:40px auto;padding:32px;background:#fff;border:1px solid #e6e3dc;border-radius:16px">
    <div style="width:36px;height:36px;border-radius:50%;background:#ff5b14"></div>
    <h1 style="font-size:22px;margin:20px 0 8px">${copy.title}</h1>
    <p style="color:#5c5c66;margin:0 0 24px">${BRAND.tagline[locale]}</p>
    <a href="${url}" style="display:inline-block;background:#0e0e10;color:#faf9f6;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600">${copy.cta}</a>
    <p style="color:#5c5c66;font-size:13px;margin-top:24px">${copy.note}</p>
  </div></body></html>`;
  return { subject: copy.subject, html, text: `${copy.title}\n\n${url}\n\n${copy.note}` };
}
