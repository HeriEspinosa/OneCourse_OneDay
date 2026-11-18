/**
 * Comprobación de configuración al arrancar en PRODUCCIÓN (Vercel `production`).
 * Un despliegue mal configurado debe fallar al instante y con un mensaje claro,
 * no días después cuando alguien intenta entrar o enviar una práctica.
 */

const PLACEHOLDERS = /^(change-me|changeme|todo|xxx)/i;

export interface EnvReport {
  errors: string[];
  warnings: string[];
}

export function checkProductionEnv(env: NodeJS.ProcessEnv = process.env): EnvReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const has = (name: string) => Boolean(env[name]?.trim()) && !PLACEHOLDERS.test(env[name]!.trim());
  const need = (name: string, why: string) => {
    if (!has(name)) errors.push(`${name}: ${why}`);
  };

  need('DATABASE_URL', 'sin base de datos no hay sitio');
  need('NEXT_PUBLIC_SITE_URL', 'canonical, hreflang, sitemap y enlaces de correo');
  need('BETTER_AUTH_URL', 'origen de confianza de la autenticación');
  need('BETTER_AUTH_SECRET', 'firma de sesiones (genera uno con `openssl rand -base64 32`)');
  need('REVALIDATE_SECRET', 'protege /api/revalidate');
  need('CRON_SECRET', 'protege las tareas programadas (/api/cron/*)');
  need('RESEND_API_KEY', 'sin correo no llegan los enlaces para entrar');
  need('EMAIL_FROM', 'remitente verificado en Resend');
  need('UPSTASH_REDIS_REST_URL', 'límites de uso compartidos entre instancias (anti-abuso)');
  need('UPSTASH_REDIS_REST_TOKEN', 'límites de uso compartidos entre instancias (anti-abuso)');

  if (has('BETTER_AUTH_SECRET') && env.BETTER_AUTH_SECRET!.length < 32) errors.push('BETTER_AUTH_SECRET: demasiado corto (mínimo 32 caracteres)');
  for (const name of ['NEXT_PUBLIC_SITE_URL', 'BETTER_AUTH_URL']) {
    if (has(name) && !env[name]!.startsWith('https://')) errors.push(`${name}: debe ser https:// en producción`);
  }
  if (has('NEXT_PUBLIC_SITE_URL') && has('BETTER_AUTH_URL') && new URL(env.NEXT_PUBLIC_SITE_URL!).origin !== new URL(env.BETTER_AUTH_URL!).origin) {
    errors.push('BETTER_AUTH_URL y NEXT_PUBLIC_SITE_URL deben tener el mismo origen (si no, se rechazan los inicios de sesión)');
  }
  if (env.CODE_RUNNER === 'local-unsafe') errors.push('CODE_RUNNER=local-unsafe ejecuta código de estudiantes sin aislamiento: usa vercel-sandbox');
  if (env.SMTP_URL && !env.RESEND_API_KEY) warnings.push('SMTP_URL está pensado para Mailpit en local');

  if (!has('R2_ACCOUNT_ID') || !has('R2_BUCKET') || !has('R2_PUBLIC_URL')) warnings.push('R2 sin configurar: Studio no podrá subir imágenes, PDF ni animaciones');
  if (!has('CF_STREAM_ACCOUNT_ID') || !has('CF_STREAM_API_TOKEN')) warnings.push('Cloudflare Stream sin configurar: solo videos de YouTube');
  if (!has('MCLOG_URL') || !has('MCLOG_API_KEY')) warnings.push('MCLog sin configurar: los errores de producción solo quedarán en los logs de Vercel');
  if (!has('INDEXNOW_KEY')) warnings.push('INDEXNOW_KEY sin configurar: Bing/Yandex no se enteran al publicar');

  return { errors, warnings };
}
