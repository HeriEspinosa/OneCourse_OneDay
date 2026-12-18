import 'server-only';
import type { Transporter } from 'nodemailer';
import { BRAND } from '@one/core';
import { absolute } from './site';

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

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Cabecera de marca compartida por los correos transaccionales (compatible con Gmail/Outlook). */
function emailShell(params: { maxWidth: number; body: string }) {
  const iconUrl = escapeHtml(absolute('/icon-192.png'));
  return `<!doctype html><html><body style="margin:0;padding:24px 16px;background:${BRAND.colors.paper};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:${BRAND.colors.ink}">
  <div style="max-width:${params.maxWidth}px;margin:16px auto;background:#ffffff;border:1px solid ${BRAND.colors.line};border-radius:18px;overflow:hidden">
    <div style="height:4px;background:linear-gradient(90deg,${BRAND.colors.sun} 0%,${BRAND.colors.sky} 52%,${BRAND.colors.sprout} 100%)"></div>
    <div style="padding:32px">
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
        <tr>
          <td style="vertical-align:middle;padding-right:10px">
            <img src="${iconUrl}" width="32" height="32" alt="${escapeHtml(BRAND.name)}" style="display:block;border-radius:8px" />
          </td>
          <td style="vertical-align:middle;font-size:17px;letter-spacing:-0.02em">
            <strong style="color:${BRAND.colors.ink}">OneCourse</strong> <span style="color:${BRAND.colors.muted};font-weight:500">OneDay</span>
          </td>
        </tr>
      </table>
      ${params.body}
    </div>
  </div></body></html>`;
}

export function magicLinkEmail(url: string, locale: 'es' | 'en') {
  const copy =
    locale === 'en'
      ? { subject: 'Your sign-in link', title: 'Sign in to OneCourse OneDay', cta: 'Sign in', note: 'The link expires in 5 minutes. If you did not request it, ignore this email.' }
      : { subject: 'Tu enlace para entrar', title: 'Entra a OneCourse OneDay', cta: 'Entrar', note: 'El enlace caduca en 5 minutos. Si no lo pediste, ignora este correo.' };
  const html = emailShell({
    maxWidth: 480,
    body: `
      <h1 style="font-size:22px;line-height:1.2;margin:0 0 8px">${copy.title}</h1>
      <p style="color:${BRAND.colors.muted};margin:0 0 24px;font-size:15px">${BRAND.tagline[locale]}</p>
      <a href="${escapeHtml(url)}" style="display:inline-block;background:${BRAND.colors.ink};color:${BRAND.colors.paper};padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:600;font-size:15px">${copy.cta}</a>
      <p style="color:${BRAND.colors.muted};font-size:13px;margin:24px 0 0">${copy.note}</p>
    `,
  });
  return { subject: copy.subject, html, text: `${copy.title}\n\n${url}\n\n${copy.note}` };
}

/** Aviso transaccional genérico (flujo editorial de Studio). */
export function noticeEmail(params: { title: string; body: string; note?: string | null; cta: string; url: string }) {
  const note = params.note
    ? `<blockquote style="margin:0 0 24px;padding:12px 16px;background:${BRAND.colors.paper};border-left:3px solid ${BRAND.colors.sun};border-radius:8px;white-space:pre-wrap">${escapeHtml(params.note)}</blockquote>`
    : '';
  const html = emailShell({
    maxWidth: 520,
    body: `
      <h1 style="font-size:20px;line-height:1.25;margin:0 0 8px">${escapeHtml(params.title)}</h1>
      <p style="color:${BRAND.colors.muted};margin:0 0 20px;font-size:15px">${escapeHtml(params.body)}</p>
      ${note}
      <a href="${escapeHtml(params.url)}" style="display:inline-block;background:${BRAND.colors.ink};color:${BRAND.colors.paper};padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:600;font-size:15px">${escapeHtml(params.cta)}</a>
    `,
  });
  const text = [params.title, params.body, params.note ? `«${params.note}»` : '', params.url].filter(Boolean).join('\n\n');
  return { subject: params.title, html, text };
}
