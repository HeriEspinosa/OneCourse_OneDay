import { existsSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';
import { renamedConceptRedirects } from './src/lib/renamed-concepts';
import { localizedRedirects, localizedRewrites } from './src/lib/routes';

// Un solo .env en la raíz del monorepo.
const rootEnv = path.resolve(import.meta.dirname, '../../.env');
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

// CSP base sin nonces (los nonces harían dinámica cada página y romperían el shell estático):
// impide inyectar <base>, plugins y formularios hacia otros dominios, restringe orígenes de recursos
// y controla `frame-ancestors` (en `/embed` se aplica la lista blanca `Organization.domains` desde `src/proxy.ts`).
const BASE_CSP =
  "base-uri 'self'; object-src 'none'; form-action 'self'; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https:; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://customer-*.cloudflarestream.com https://iframe.videodelivery.net";

const nextConfig: NextConfig = {
  // Cache Components + Partial Prefetching: shell estático + streaming de lo personal.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // CSS como archivo (11 KB gzip, cacheado para todo el sitio). Incrustarla (`inlineCss`) la repetía en cada
  // documento y dentro del payload RSC (2× en páginas con PPR y en cada navegación): HTML −55 % sin ella.
  experimental: { inlineCss: false },
  transpilePackages: ['@one/core', '@one/content', '@one/practice', '@one/db', '@one/ui'],
  serverExternalPackages: [
    '@electric-sql/pglite',
    '@prisma/client',
    '@prisma/adapter-pg',
    'pg',
    'shiki',
    '@shikijs/rehype',
    'unpdf',
    'nodemailer',
    '@vercel/sandbox',
  ],
  // PGlite (PostgreSQL en WebAssembly) se carga desde un worker: el rastreo no lo ve, así que se incluye a mano
  // en las rutas que califican prácticas (Server Actions de conceptos y validación en Studio).
  outputFileTracingIncludes: {
    '/[locale]/courses/[course]/[concept]': ['./node_modules/@electric-sql/pglite/**/*'],
    '/[locale]/studio/courses/[id]/concepts/[conceptId]': [
      './node_modules/@electric-sql/pglite/**/*',
    ],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**.r2.dev' },
      { protocol: 'https', hostname: 'videodelivery.net' },
    ],
  },
  async rewrites() {
    return localizedRewrites();
  },
  async redirects() {
    return [...renamedConceptRedirects(), ...localizedRedirects()];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      // El reproductor embebible aplica la lista blanca `Organization.domains` en `src/proxy.ts`
      // (aquí queda `'self'` como respaldo seguro si el Proxy no interceptara la ruta).
      {
        source: '/:locale(es|en)/embed/:path*',
        headers: [{ key: 'Content-Security-Policy', value: `${BASE_CSP}; frame-ancestors 'self'` }],
      },
      {
        source: '/((?!(?:es|en)/embed/).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: `${BASE_CSP}; frame-ancestors 'self'` },
        ],
      },
    ];
  },
};

export default nextConfig;
