import 'server-only';
import type { Transporter } from 'nodemailer';
import { BRAND } from '@one/core';

let transport: Promise<Transporter> | undefined;

/** Una sola conexión SMTP reutilizable (pool): no se abre un socket nuevo por correo. */
function smtp() {
  transport ??= import('nodemailer').then(({ createTransport }) => {
    const url = new URL(process.env.SMTP_URL!);
    url.searchParams.set('pool', 'true');
    url.searchParams.set('maxConnections', '3');
    return createTransport(url.toString());
  });
  return transport;
}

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
    await (await smtp()).sendMail({ from, ...params });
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

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Aviso transaccional genérico (flujo editorial de Studio). */
export function noticeEmail(params: { title: string; body: string; note?: string | null; cta: string; url: string }) {
  const note = params.note ? `<blockquote style="margin:0 0 24px;padding:12px 16px;background:#faf9f6;border-left:3px solid #ff5b14;border-radius:8px;white-space:pre-wrap">${escapeHtml(params.note)}</blockquote>` : '';
  const html = `<!doctype html><html><body style="margin:0;background:#faf9f6;font-family:system-ui,sans-serif;color:#0e0e10">
  <div style="max-width:520px;margin:40px auto;padding:32px;background:#fff;border:1px solid #e6e3dc;border-radius:16px">
    <div style="width:36px;height:36px;border-radius:50%;background:#ff5b14"></div>
    <h1 style="font-size:20px;margin:20px 0 8px">${escapeHtml(params.title)}</h1>
    <p style="color:#5c5c66;margin:0 0 20px">${escapeHtml(params.body)}</p>
    ${note}
    <a href="${params.url}" style="display:inline-block;background:#0e0e10;color:#faf9f6;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600">${escapeHtml(params.cta)}</a>
  </div></body></html>`;
  const text = [params.title, params.body, params.note ? `«${params.note}»` : '', params.url].filter(Boolean).join('\n\n');
  return { subject: params.title, html, text };
}
