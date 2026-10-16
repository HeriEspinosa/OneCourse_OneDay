import 'server-only';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { magicLink } from 'better-auth/plugins/magic-link';
import { getDb } from '@one/db';
import { magicLinkEmail, sendEmail } from './email';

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
    expiresIn: 60 * 60 * 24 * 30,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  socialProviders: { ...google, ...github },
  // Límite por IP (incluye 5 magic links/min). Activo en producción; local y CI no se bloquean.
  rateLimit: { enabled: process.env.NODE_ENV === 'production', window: 60, max: 100 },
  plugins: [
    magicLink({
      expiresIn: 300,
      sendMagicLink: async ({ email, url }) => {
        const locale = url.includes('/en/') || url.includes('locale=en') ? 'en' : 'es';
        const message = magicLinkEmail(url, locale);
        await sendEmail({ to: email, ...message });
      },
    }),
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
