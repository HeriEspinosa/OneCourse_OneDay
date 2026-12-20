import { describe, expect, it } from 'vitest';
import {
  checkProductionEnv,
  getEmailTransport,
  getSocialProviders,
  isMagicLinkEnabled,
} from './env-check';

const BASE_PROD_ENV: NodeJS.ProcessEnv = {
  NODE_ENV: 'production',
  VERCEL_ENV: 'production',
  DATABASE_URL: 'postgresql://user:pass@ep-demo.neon.tech/neondb?sslmode=verify-full',
  NEXT_PUBLIC_SITE_URL: 'https://one-course-day.vercel.app',
  BETTER_AUTH_URL: 'https://one-course-day.vercel.app',
  BETTER_AUTH_SECRET: 'a-very-long-random-secret-key-with-more-than-32-chars',
  REVALIDATE_SECRET: 'revalidate-secret-value',
  CRON_SECRET: 'cron-secret-value',
  UPSTASH_REDIS_REST_URL: 'https://demo.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'upstash-token-value',
};

describe('checkProductionEnv', () => {
  it('permite arrancar sin correo ni OAuth emitiendo warning y desactivando magic links', () => {
    const report = checkProductionEnv(BASE_PROD_ENV);
    expect(report.errors).toEqual([]);
    expect(report.warnings.some((w) => w.includes('Sin correo ni OAuth'))).toBe(true);
    expect(getEmailTransport(BASE_PROD_ENV)).toBeNull();
    expect(isMagicLinkEnabled(BASE_PROD_ENV)).toBe(false);
    expect(getSocialProviders(BASE_PROD_ENV)).toEqual([]);
  });

  it('permite arrancar solo con Google OAuth sin configurar Resend ni Gmail SMTP', () => {
    const env: NodeJS.ProcessEnv = {
      ...BASE_PROD_ENV,
      GOOGLE_CLIENT_ID: 'google-client-id',
      GOOGLE_CLIENT_SECRET: 'google-client-secret',
    };
    const report = checkProductionEnv(env);
    expect(report.errors).toEqual([]);
    expect(report.warnings.some((w) => w.includes('acceso funciona vía OAuth'))).toBe(true);
    expect(getSocialProviders(env)).toEqual(['google']);
    expect(isMagicLinkEnabled(env)).toBe(false);
  });

  it('acepta Gmail mediante GMAIL_USER y GMAIL_APP_PASSWORD sin exigir EMAIL_FROM ni Resend', () => {
    const env: NodeJS.ProcessEnv = {
      ...BASE_PROD_ENV,
      GMAIL_USER: 'cuenta@gmail.com',
      GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop',
    };
    const report = checkProductionEnv(env);
    expect(report.errors).toEqual([]);
    expect(report.warnings.some((w) => w.includes('Sin correo'))).toBe(false);
    expect(getEmailTransport(env)).toBe('gmail');
    expect(isMagicLinkEnabled(env)).toBe(true);
  });

  it('acepta Resend cuando tiene RESEND_API_KEY y EMAIL_FROM, y falla si falta EMAIL_FROM', () => {
    const valid = checkProductionEnv({
      ...BASE_PROD_ENV,
      RESEND_API_KEY: 're_test_key',
      EMAIL_FROM: 'OneCourse OneDay <hola@onecourseoneday.com>',
    });
    expect(valid.errors).toEqual([]);
    expect(getEmailTransport({ ...BASE_PROD_ENV, RESEND_API_KEY: 're_test_key' })).toBe('resend');

    const missingFrom = checkProductionEnv({ ...BASE_PROD_ENV, RESEND_API_KEY: 're_test_key' });
    expect(missingFrom.errors.some((e) => e.startsWith('EMAIL_FROM:'))).toBe(true);
  });

  it('acepta SMTP externo (p. ej. smtps://smtp.gmail.com) e ignora Mailpit local en producción', () => {
    const externalSmtp: NodeJS.ProcessEnv = {
      ...BASE_PROD_ENV,
      SMTP_URL: 'smtps://cuenta%40gmail.com:app-pass@smtp.gmail.com:465',
    };
    expect(checkProductionEnv(externalSmtp).errors).toEqual([]);
    expect(getEmailTransport(externalSmtp)).toBe('smtp');
    expect(isMagicLinkEnabled(externalSmtp)).toBe(true);

    const localMailpit: NodeJS.ProcessEnv = {
      ...BASE_PROD_ENV,
      SMTP_URL: 'smtp://localhost:1026',
    };
    const localReport = checkProductionEnv(localMailpit);
    expect(localReport.errors).toEqual([]);
    expect(localReport.warnings.some((w) => w.includes('servidor local (Mailpit)'))).toBe(true);
    expect(getEmailTransport(localMailpit)).toBeNull();
    expect(isMagicLinkEnabled(localMailpit)).toBe(false);
  });

  it('marca error ante configuraciones parciales o SMTP_URL inválida', () => {
    expect(checkProductionEnv({ ...BASE_PROD_ENV, GMAIL_USER: 'solo@gmail.com' }).errors).toContain(
      'GMAIL_USER y GMAIL_APP_PASSWORD deben configurarse juntos para enviar correos con Gmail',
    );
    expect(checkProductionEnv({ ...BASE_PROD_ENV, GOOGLE_CLIENT_ID: 'solo-id' }).errors).toContain(
      'GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET deben configurarse juntos',
    );
    expect(
      checkProductionEnv({ ...BASE_PROD_ENV, STRIPE_SECRET_KEY: 'sk_test_only' }).errors,
    ).toContain(
      'STRIPE_SECRET_KEY y STRIPE_WEBHOOK_SECRET deben configurarse juntos para pagos seguros',
    );
    expect(
      checkProductionEnv({ ...BASE_PROD_ENV, SMTP_URL: 'https://no-es-smtp.com' }).errors,
    ).toContain('SMTP_URL: debe ser una URL smtp:// o smtps:// válida');
  });

  it('mantiene habilitado el enlace mágico fuera de producción para desarrollo y CI', () => {
    expect(isMagicLinkEnabled({ NODE_ENV: 'development' })).toBe(true);
    expect(isMagicLinkEnabled({ NODE_ENV: 'production', VERCEL_ENV: 'preview' })).toBe(true);
  });
});
