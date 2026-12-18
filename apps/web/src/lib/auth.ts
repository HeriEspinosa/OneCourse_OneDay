import 'server-only';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { nextCookies } from 'better-auth/next-js';
import { magicLink } from 'better-auth/plugins/magic-link';
import { getDb } from '@one/db';
import { magicLinkEmail, sendEmail } from './email';
import { reportError } from './mclog';
import { rateLimiter } from './services';
import { SESSION_HINT_COOKIE } from './session-hint';

const SESSION_SECONDS = 60 * 60 * 24 * 30;

/**
 * Límites de Better Auth: activos en producción.
 *
 * Los e2e del CI arrancan la app con `pnpm start` (producción) y entran decenas de veces desde 127.0.0.1,
 * así que agotan los 5 enlaces mágicos por minuto. El CI los apaga con `AUTH_RATE_LIMIT=off`.
 * En Vercel esa variable se ignora: el despliegue real no puede quedar sin límites por un error de configuración.
 */
function isAuthRateLimitEnabled(): boolean {
  if (process.env.NODE_ENV !== 'production') return false;
  if (process.env.VERCEL_ENV) return true;
  return process.env.AUTH_RATE_LIMIT !== 'off';
}

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
    : {};
const github =
  process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
    ? { github: { clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET } }
    : {};

export const SOCIAL_PROVIDERS = [...Object.keys(google), ...Object.keys(github)] as Array<'google' | 'github'>;

export const auth = betterAuth({
  appName: 'OneCourse OneDay',
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(getDb(), { provider: 'postgresql' }),
  user: {
    additionalFields: {
      // El rol nunca lo decide el cliente: solo la CLI o un ADMIN pueden cambiarlo.
      role: { type: 'string', defaultValue: 'LEARNER', input: false },
    },
  },
  session: {
    expiresIn: SESSION_SECONDS,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  socialProviders: { ...google, ...github },
  hooks: {
    // Anti-abuso del enlace mágico con un límite COMPARTIDO entre instancias (Upstash):
    // nadie puede usar el formulario para inundar de correos una dirección ni gastar la cuota de Resend.
    before: createAuthMiddleware(async (ctx) => {
      // Solo en Vercel (producción y previews): en local y CI los e2e entran muchas veces desde la misma IP.
      if (ctx.path !== '/sign-in/magic-link' || !process.env.VERCEL_ENV) return;
      const ip = ctx.request?.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
      const email = String((ctx.body as { email?: unknown } | undefined)?.email ?? '').trim().toLowerCase();
      const [byIp, byEmail] = await Promise.all([rateLimiter('magic-ip', 10, 600).limit(ip), rateLimiter('magic-email', 3, 600).limit(email || ip)]);
      if (!byIp.success || !byEmail.success) {
        throw new APIError('TOO_MANY_REQUESTS', { message: 'Demasiados intentos. Espera unos minutos.' });
      }
    }),
    // Pista de sesión para el navegador: se pone al entrar (enlace mágico, Google, GitHub) y se borra al salir.
    after: createAuthMiddleware(async (ctx) => {
      const secure = process.env.NODE_ENV === 'production';
      if (ctx.context.newSession) ctx.setCookie(SESSION_HINT_COOKIE, '1', { path: '/', sameSite: 'lax', httpOnly: false, secure, maxAge: SESSION_SECONDS });
      else if (ctx.path === '/sign-out') ctx.setCookie(SESSION_HINT_COOKIE, '', { path: '/', sameSite: 'lax', httpOnly: false, secure, maxAge: 0 });
    }),
  },
  // Límite por IP (el plugin de enlace mágico suma 5 peticiones/min entre envío y verificación).
  rateLimit: { enabled: isAuthRateLimitEnabled(), window: 60, max: 100 },
  plugins: [
    magicLink({
      expiresIn: 300,
      sendMagicLink: async ({ email, url }) => {
        const locale = url.includes('/en/') || url.includes('locale=en') ? 'en' : 'es';
        const message = magicLinkEmail(url, locale);
        try {
          await sendEmail({ to: email, ...message });
        } catch (error) {
          // Sin correo nadie puede entrar: es de lo primero que hay que ver en MCLog.
          await reportError(error, { service: 'email', kind: 'magic-link', locale });
          throw error;
        }
      },
    }),
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
