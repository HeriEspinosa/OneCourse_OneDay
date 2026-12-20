/**
 * Comprobación de configuración al arrancar en PRODUCCIÓN (Vercel `production`).
 * Un despliegue mal configurado debe fallar al instante y con un mensaje claro,
 * no días después cuando alguien intenta entrar o enviar una práctica.
 */

const PLACEHOLDERS = /^(change-me|changeme|todo|xxx)/i;
const LOCAL_SMTP_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0', 'mailpit']);

export type EmailTransport = 'resend' | 'gmail' | 'smtp';
export type SocialProvider = 'google' | 'github';

export interface EnvReport {
  errors: string[];
  warnings: string[];
}

function isConfigured(env: NodeJS.ProcessEnv, name: string): boolean {
  const value = env[name]?.trim();
  return Boolean(value) && !PLACEHOLDERS.test(value!);
}

function parseSmtpUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'smtp:' || url.protocol === 'smtps:' ? url : null;
  } catch {
    return null;
  }
}

function isLocalSmtp(url: URL): boolean {
  return LOCAL_SMTP_HOSTS.has(url.hostname.toLowerCase());
}

/**
 * Determina el transporte de correo activo según las variables de entorno.
 * Prioridad: Resend → Gmail (usuario + contraseña de aplicación) → SMTP genérico.
 * En producción se ignoran servidores SMTP locales como Mailpit.
 */
export function getEmailTransport(env: NodeJS.ProcessEnv = process.env): EmailTransport | null {
  if (isConfigured(env, 'RESEND_API_KEY')) return 'resend';
  if (isConfigured(env, 'GMAIL_USER') && isConfigured(env, 'GMAIL_APP_PASSWORD')) return 'gmail';
  if (isConfigured(env, 'SMTP_URL')) {
    const url = parseSmtpUrl(env.SMTP_URL!);
    if (!url) return null;
    if (env.VERCEL_ENV === 'production' && isLocalSmtp(url)) return null;
    return 'smtp';
  }
  return null;
}

/**
 * Indica si el inicio de sesión por enlace mágico está habilitado.
 * En desarrollo/CI siempre está activo (usa Mailpit o consola); en producción exige un transporte real.
 */
export function isMagicLinkEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL_ENV !== 'production' || getEmailTransport(env) !== null;
}

/** Proveedores OAuth completamente configurados (con ID y secreto válidos). */
export function getSocialProviders(env: NodeJS.ProcessEnv = process.env): SocialProvider[] {
  const providers: SocialProvider[] = [];
  if (isConfigured(env, 'GOOGLE_CLIENT_ID') && isConfigured(env, 'GOOGLE_CLIENT_SECRET'))
    providers.push('google');
  if (isConfigured(env, 'GITHUB_CLIENT_ID') && isConfigured(env, 'GITHUB_CLIENT_SECRET'))
    providers.push('github');
  return providers;
}

export interface ServicesStatus {
  emailTransport: EmailTransport | null;
  socialProviders: SocialProvider[];
  r2: boolean;
  stream: boolean;
  redis: boolean;
  mclog: boolean;
  indexNow: boolean;
  stripe: boolean;
  codeRunner: 'vercel-sandbox' | 'local-unsafe' | 'default';
}

/**
 * Resumen seguro de qué integraciones están configuradas en el entorno actual.
 * Devuelve únicamente booleanos y nombres de modo; nunca expone valores de secretos.
 */
export function getServicesStatus(env: NodeJS.ProcessEnv = process.env): ServicesStatus {
  const runner = env.CODE_RUNNER?.trim();
  return {
    emailTransport: getEmailTransport(env),
    socialProviders: getSocialProviders(env),
    r2:
      isConfigured(env, 'R2_ACCOUNT_ID') &&
      isConfigured(env, 'R2_BUCKET') &&
      isConfigured(env, 'R2_PUBLIC_URL'),
    stream: isConfigured(env, 'CF_STREAM_ACCOUNT_ID') && isConfigured(env, 'CF_STREAM_API_TOKEN'),
    redis:
      isConfigured(env, 'UPSTASH_REDIS_REST_URL') && isConfigured(env, 'UPSTASH_REDIS_REST_TOKEN'),
    mclog: isConfigured(env, 'MCLOG_URL') && isConfigured(env, 'MCLOG_API_KEY'),
    indexNow: isConfigured(env, 'INDEXNOW_KEY'),
    stripe: isConfigured(env, 'STRIPE_SECRET_KEY') && isConfigured(env, 'STRIPE_WEBHOOK_SECRET'),
    codeRunner:
      runner === 'vercel-sandbox'
        ? 'vercel-sandbox'
        : runner === 'local-unsafe'
          ? 'local-unsafe'
          : 'default',
  };
}

export function checkProductionEnv(env: NodeJS.ProcessEnv = process.env): EnvReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const has = (name: string) => isConfigured(env, name);
  const need = (name: string, why: string) => {
    if (!has(name)) errors.push(`${name}: ${why}`);
  };

  need('DATABASE_URL', 'sin base de datos no hay sitio');
  need('NEXT_PUBLIC_SITE_URL', 'canonical, hreflang, sitemap y enlaces de correo');
  need('BETTER_AUTH_URL', 'origen de confianza de la autenticación');
  need('BETTER_AUTH_SECRET', 'firma de sesiones (genera uno con `openssl rand -base64 32`)');
  need('REVALIDATE_SECRET', 'protege /api/revalidate');
  need('CRON_SECRET', 'protege las tareas programadas (/api/cron/*)');
  need('UPSTASH_REDIS_REST_URL', 'límites de uso compartidos entre instancias (anti-abuso)');
  need('UPSTASH_REDIS_REST_TOKEN', 'límites de uso compartidos entre instancias (anti-abuso)');

  if (has('BETTER_AUTH_SECRET') && env.BETTER_AUTH_SECRET!.length < 32)
    errors.push('BETTER_AUTH_SECRET: demasiado corto (mínimo 32 caracteres)');
  for (const name of ['NEXT_PUBLIC_SITE_URL', 'BETTER_AUTH_URL']) {
    if (has(name) && !env[name]!.startsWith('https://'))
      errors.push(`${name}: debe ser https:// en producción`);
  }
  if (
    has('NEXT_PUBLIC_SITE_URL') &&
    has('BETTER_AUTH_URL') &&
    new URL(env.NEXT_PUBLIC_SITE_URL!).origin !== new URL(env.BETTER_AUTH_URL!).origin
  ) {
    errors.push(
      'BETTER_AUTH_URL y NEXT_PUBLIC_SITE_URL deben tener el mismo origen (si no, se rechazan los inicios de sesión)',
    );
  }
  if (env.CODE_RUNNER === 'local-unsafe')
    errors.push(
      'CODE_RUNNER=local-unsafe ejecuta código de estudiantes sin aislamiento: usa vercel-sandbox',
    );

  // Consistencia de proveedores opcionales de correo (Resend, Gmail o SMTP) y OAuth (Google, GitHub).
  if (has('RESEND_API_KEY') && !has('EMAIL_FROM')) {
    errors.push(
      'EMAIL_FROM: obligatorio cuando usas RESEND_API_KEY (remitente verificado en Resend)',
    );
  }
  if (has('GMAIL_USER') !== has('GMAIL_APP_PASSWORD')) {
    errors.push(
      'GMAIL_USER y GMAIL_APP_PASSWORD deben configurarse juntos para enviar correos con Gmail',
    );
  }
  if (has('GOOGLE_CLIENT_ID') !== has('GOOGLE_CLIENT_SECRET')) {
    errors.push('GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET deben configurarse juntos');
  }
  if (has('GITHUB_CLIENT_ID') !== has('GITHUB_CLIENT_SECRET')) {
    errors.push('GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET deben configurarse juntos');
  }
  if (has('STRIPE_SECRET_KEY') !== has('STRIPE_WEBHOOK_SECRET')) {
    errors.push(
      'STRIPE_SECRET_KEY y STRIPE_WEBHOOK_SECRET deben configurarse juntos para pagos seguros',
    );
  }

  const hasResendOrGmail =
    has('RESEND_API_KEY') || (has('GMAIL_USER') && has('GMAIL_APP_PASSWORD'));
  if (has('SMTP_URL') && !hasResendOrGmail) {
    const parsed = parseSmtpUrl(env.SMTP_URL!);
    if (!parsed) errors.push('SMTP_URL: debe ser una URL smtp:// o smtps:// válida');
    else if (isLocalSmtp(parsed))
      warnings.push('SMTP_URL apunta a un servidor local (Mailpit) y se ignora en producción');
  }

  const emailTransport = getEmailTransport({ ...env, VERCEL_ENV: 'production' });
  const socialProviders = getSocialProviders(env);
  if (!emailTransport) {
    if (socialProviders.length > 0) {
      warnings.push(
        'Sin correo configurado (Resend, Gmail o SMTP): los enlaces mágicos quedan desactivados; el acceso funciona vía OAuth',
      );
    } else {
      warnings.push(
        'Sin correo ni OAuth configurados: el catálogo público funciona, pero el inicio de sesión está desactivado hasta configurar Resend, Gmail/SMTP, Google o GitHub',
      );
    }
  }

  if (!has('R2_ACCOUNT_ID') || !has('R2_BUCKET') || !has('R2_PUBLIC_URL'))
    warnings.push('R2 sin configurar: Studio no podrá subir imágenes, PDF ni animaciones');
  if (!has('CF_STREAM_ACCOUNT_ID') || !has('CF_STREAM_API_TOKEN'))
    warnings.push('Cloudflare Stream sin configurar: solo videos de YouTube');
  if (!has('MCLOG_URL') || !has('MCLOG_API_KEY'))
    warnings.push(
      'MCLog sin configurar: los errores de producción solo quedarán en los logs de Vercel',
    );
  if (!has('INDEXNOW_KEY'))
    warnings.push('INDEXNOW_KEY sin configurar: Bing/Yandex no se enteran al publicar');

  return { errors, warnings };
}
