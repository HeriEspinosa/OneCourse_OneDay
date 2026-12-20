import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  const isProduction =
    process.env.VERCEL_ENV === 'production' ||
    (!process.env.VERCEL_ENV && process.env.NODE_ENV === 'production');
  // Los previews no se indexan (evita contenido duplicado).
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production')
    return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/*/studio',
          '/*/mi-aprendizaje',
          '/*/my-learning',
          '/*/entrar',
          '/*/sign-in',
          '/*/buscar',
          '/*/search',
          '/*/embed/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: isProduction ? SITE_URL : undefined,
  };
}
