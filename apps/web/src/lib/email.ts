import 'server-only';
import type { Transporter } from 'nodemailer';
import { BRAND } from '@one/core';
import { getEmailTransport, type EmailTransport } from './env-check';
import { absolute } from './site';

let smtpTransport: Promise<Transporter> | undefined;
let gmailTransport: Promise<Transporter> | undefined;

/** Una sola conexión SMTP reutilizable (pool): no se abre un socket nuevo por correo. */
function getSmtpTransport() {
  smtpTransport ??= import('nodemailer').then(({ createTransport }) => {
    const url = new URL(process.env.SMTP_URL!.trim());
    url.searchParams.set('pool', 'true');
    url.searchParams.set('maxConnections', '3');
    return createTransport(url.toString());
  });
  return smtpTransport;
}

/** Transporte TLS directo hacia Gmail usando contraseña de aplicación (`GMAIL_USER` + `GMAIL_APP_PASSWORD`). */
function getGmailTransport() {
  gmailTransport ??= import('nodemailer').then(({ createTransport }) =>
    createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      pool: true,
      maxConnections: 3,
      auth: {
        user: process.env.GMAIL_USER!.trim(),
        // Google muestra las contraseñas de aplicación en grupos de 4 caracteres con espacios.
        pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s+/g, ''),
      },
    }),
  );
  return gmailTransport;
}

function resolveSender(transport: EmailTransport | null): string {
  const explicit = process.env.EMAIL_FROM?.trim();
  if (explicit) return explicit;
  if (transport === 'gmail' && process.env.GMAIL_USER?.trim()) {
    return `${BRAND.name} <${process.env.GMAIL_USER.trim()}>`;
  }
  if (transport === 'smtp' && process.env.SMTP_URL?.trim()) {
    try {
      const user = decodeURIComponent(new URL(process.env.SMTP_URL.trim()).username);
      if (user.includes('@')) return `${BRAND.name} <${user}>`;
    } catch {
      // Se usa el remitente por defecto si la URL no trae usuario de correo.
    }
  }
  return `${BRAND.name} <hola@onecourseoneday.com>`;
}

/**
 * Envío de correos transaccionales.
 * Prioridad: Resend (API HTTP) → Gmail (SMTP TLS con App Password) → SMTP genérico (p. ej. Mailpit en local).
 */
export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  const transport = getEmailTransport();
  const from = resolveSender(transport);

  if (transport === 'resend') {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });
    if (!res.ok) throw new Error(`Resend respondió ${res.status}: ${await res.text()}`);
    return;
  }

  if (transport === 'gmail') {
    await (await getGmailTransport()).sendMail({ from, ...params });
    return;
  }

  if (transport === 'smtp') {
    await (await getSmtpTransport()).sendMail({ from, ...params });
    return;
  }

  // En producción nunca imprimimos cuerpos ni enlaces de acceso en los logs si no hay transporte configurado.
  if (process.env.VERCEL_ENV === 'production') return;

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
      ? {
          subject: 'Your sign-in link',
          title: 'Sign in to OneCourse OneDay',
          cta: 'Sign in',
          note: 'The link expires in 5 minutes. If you did not request it, ignore this email.',
        }
      : {
          subject: 'Tu enlace para entrar',
          title: 'Entra a OneCourse OneDay',
          cta: 'Entrar',
          note: 'El enlace caduca en 5 minutos. Si no lo pediste, ignora este correo.',
        };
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
export function noticeEmail(params: {
  title: string;
  body: string;
  note?: string | null;
  cta: string;
  url: string;
}) {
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
  const text = [params.title, params.body, params.note ? `«${params.note}»` : '', params.url]
    .filter(Boolean)
    .join('\n\n');
  return { subject: params.title, html, text };
}

/** Recordatorio de repaso espaciado (7 días) para completar la consolidación de una Especialización ONE. */
export function consolidationReminderEmail(params: {
  locale: 'es' | 'en';
  name: string;
  pathTitle: string;
  specializationTitle: string;
  url: string;
  preferencesUrl: string;
}) {
  const isEn = params.locale === 'en';
  const subject = isEn
    ? `Time for your 7-day spaced review: ${params.pathTitle}`
    : `Ya puedes hacer tu repaso de 7 días: ${params.pathTitle}`;
  const greeting = params.name
    ? isEn
      ? `Hi ${params.name},`
      : `Hola ${params.name},`
    : isEn
      ? 'Hi,'
      : 'Hola,';
  const body = isEn
    ? `It has been 7 days since you earned your "${params.pathTitle}" path certificate. Pass one fresh practice variant in this path to complete your spaced-retrieval requirement toward the "${params.specializationTitle}" Specialization certificate.`
    : `Ya pasaron 7 días desde que obtuviste tu certificado de la ruta «${params.pathTitle}». Aprueba una variante nueva de cualquier concepto de esta ruta para completar el repaso espaciado hacia tu certificado de Especialización «${params.specializationTitle}».`;
  const cta = isEn ? 'Complete spaced review' : 'Hacer repaso de consolidación';
  const unsub = isEn
    ? 'Manage email reminders in My learning'
    : 'Gestionar recordatorios en Mi aprendizaje';

  const html = emailShell({
    maxWidth: 520,
    body: `
      <h1 style="font-size:20px;line-height:1.25;margin:0 0 10px">${escapeHtml(subject)}</h1>
      <p style="margin:0 0 12px;font-size:15px">${escapeHtml(greeting)}</p>
      <p style="color:${BRAND.colors.muted};margin:0 0 24px;font-size:15px;line-height:1.5">${escapeHtml(body)}</p>
      <a href="${escapeHtml(params.url)}" style="display:inline-block;background:${BRAND.colors.sun};color:${BRAND.colors.ink};padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700;font-size:15px">${escapeHtml(cta)}</a>
      <p style="margin:24px 0 0;font-size:12px;color:${BRAND.colors.muted}"><a href="${escapeHtml(params.preferencesUrl)}" style="color:${BRAND.colors.muted}">${escapeHtml(unsub)}</a></p>
    `,
  });
  const text = `${greeting}\n\n${body}\n\n${params.url}\n\n${unsub}: ${params.preferencesUrl}`;
  return { subject, html, text };
}
