import 'server-only';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { nextCookies } from 'better-auth/next-js';
import { magicLink } from 'better-auth/plugins/magic-link';
import { getDb, isSuperAdminEmail } from '@one/db';
import { magicLinkEmail, sendEmail } from './email';
import { getSocialProviders, isMagicLinkEnabled } from './env-check';
import { reportError } from './mclog';
import { rateLimiter } from './services';
import { SESSION_HINT_COOKIE, SESSION_HINT_MAX_AGE_SECONDS } from './session-hint';

/**
 * Cierre de sesión por inactividad: 5 días sin usar la plataforma.
 *
 * Cómo funciona (expiración deslizante de Better Auth):
 * 1. Al entrar, la sesión caduca a los 5 días (`expiresIn`).
 * 2. Cada vez que el usuario usa la página, si ha pasado más de `SESSION_REFRESH_SECONDS` (1 hora) desde la
 *    última renovación, Better Auth vuelve a poner la caducidad a 5 días desde ese momento, en la base de
 *    datos y en la cookie.
 * 3. Si pasan 5 días sin ninguna visita, la sesión caduca y el usuario tiene que volver a entrar.
 *
 * Por la renovación cada hora, el cierre llega entre 4 días y 23 horas y 5 días después del último uso.
 * Un margen menor obligaría a escribir en la base de datos en casi cada visita.
 */
const SESSION_IDLE_SECONDS = 60 * 60 * 24 * 5;
const SESSION_REFRESH_SECONDS = 60 * 60;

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

export const SOCIAL_PROVIDERS = getSocialProviders();
export const MAGIC_LINK_ENABLED = isMagicLinkEnabled();

const google = SOCIAL_PROVIDERS.includes('google')
  ? {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID!.trim(),
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
      },
    }
  : {};
const github = SOCIAL_PROVIDERS.includes('github')
  ? {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID!.trim(),
        clientSecret: process.env.GITHUB_CLIENT_SECRET!.trim(),
      },
    }
  : {};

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
    expiresIn: SESSION_IDLE_SECONDS,
    updateAge: SESSION_REFRESH_SECONDS,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  socialProviders: { ...google, ...github },
  databaseHooks: {
    user: {
      create: {
        // El super administrador recibe rol ADMIN automáticamente desde su primer acceso.
        before: async (user) =>
          isSuperAdminEmail(user.email) ? { data: { ...user, role: 'ADMIN' } } : undefined,
      },
    },
  },
  hooks: {
    // Anti-abuso del enlace mágico con un límite COMPARTIDO entre instancias (Upstash):
    // nadie puede usar el formulario para inundar de correos una dirección ni gastar la cuota de correo.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/sign-in/magic-link') return;
      if (!isMagicLinkEnabled()) {
        throw new APIError('SERVICE_UNAVAILABLE', {
          message: 'El acceso por correo no está configurado en este entorno.',
        });
      }
      // Solo en Vercel (producción y previews): en local y CI los e2e entran muchas veces desde la misma IP.
      if (!process.env.VERCEL_ENV) return;
      const ip = ctx.request?.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
      const email = String((ctx.body as { email?: unknown } | undefined)?.email ?? '')
        .trim()
        .toLowerCase();
      const [byIp, byEmail] = await Promise.all([
        rateLimiter('magic-ip', 10, 600).limit(ip),
        rateLimiter('magic-email', 3, 600).limit(email || ip),
      ]);
      if (!byIp.success || !byEmail.success) {
        throw new APIError('TOO_MANY_REQUESTS', {
          message: 'Demasiados intentos. Espera unos minutos.',
        });
      }
    }),
    // Pista de sesión para el navegador: se pone al entrar (enlace mágico, Google, GitHub) y se borra al salir.
    after: createAuthMiddleware(async (ctx) => {
      const secure = process.env.NODE_ENV === 'production';
      if (ctx.context.newSession) {
        if (
          isSuperAdminEmail(ctx.context.newSession.user.email) &&
          ctx.context.newSession.user.role !== 'ADMIN'
        ) {
          await getDb().user.update({
            where: { id: ctx.context.newSession.user.id },
            data: { role: 'ADMIN' },
          });
        }
        ctx.setCookie(SESSION_HINT_COOKIE, '1', {
          path: '/',
          sameSite: 'lax',
          httpOnly: false,
          secure,
          maxAge: SESSION_HINT_MAX_AGE_SECONDS,
        });
      } else if (ctx.path === '/sign-out')
        ctx.setCookie(SESSION_HINT_COOKIE, '', {
          path: '/',
          sameSite: 'lax',
          httpOnly: false,
          secure,
          maxAge: 0,
        });
    }),
  },
  // Límite por IP (el plugin de enlace mágico suma 5 peticiones/min entre envío y verificación).
  rateLimit: { enabled: isAuthRateLimitEnabled(), window: 60, max: 100 },
  plugins: [
    magicLink({
      expiresIn: 300,
      sendMagicLink: async ({ email, url }) => {
        if (!isMagicLinkEnabled())
          throw new Error('Magic link desactivado: falta proveedor de correo');
        const locale = url.includes('/en/') || url.includes('locale=en') ? 'en' : 'es';
        const message = magicLinkEmail(url, locale);
        try {
          await sendEmail({ to: email, ...message });
        } catch (error) {
          // Sin correo nadie puede entrar por enlace mágico: es de lo primero que hay que ver en MCLog.
          await reportError(error, { service: 'email', kind: 'magic-link', locale });
          throw error;
        }
      },
    }),
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
