import { NextResponse, type NextRequest } from 'next/server';
import { normalizeCertificateCode } from '@one/core';
import { createCertificates } from '@one/db/certificates';
import { getDb } from '@one/db/client';
import { buildEmbedFrameAncestors } from './lib/embed-domains';

const LOCALES = ['es', 'en'] as const;
type ProxyLocale = (typeof LOCALES)[number];
const DEFAULT = 'es';

/** Ruta pública de un certificado: /es/certificados/<código> o /en/certificates/<código>. */
const CERTIFICATE_PATH = /^\/(es|en)\/(?:certificados|certificates)\/([^/]+)\/?$/;
const EMBED_PATH = /^\/(es|en)\/embed(?:\/|$)/;
const CERTIFICATE_SEGMENT: Record<ProxyLocale, string> = { es: 'certificados', en: 'certificates' };

const EMBED_BASE_CSP =
  "base-uri 'self'; object-src 'none'; form-action 'self'; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https:; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://customer-*.cloudflarestream.com https://iframe.videodelivery.net";

/** Caché en memoria (60 s) de los dominios autorizados en `Organization.domains` para embeds. */
let embedDomainsCache: { domains: string[]; expiresAt: number } | null = null;

async function getAllowedEmbedDomains(): Promise<string[]> {
  const now = Date.now();
  if (embedDomainsCache && embedDomainsCache.expiresAt > now) return embedDomainsCache.domains;
  try {
    const orgs = await getDb().organization.findMany({ select: { domains: true } });
    const domains = orgs.flatMap((o) => o.domains);
    embedDomainsCache = { domains, expiresAt: now + 60_000 };
    return domains;
  } catch {
    return embedDomainsCache?.domains ?? [];
  }
}

async function embedGate(): Promise<NextResponse> {
  const allowAny = process.env.EMBED_ALLOW_ANY === 'true';
  const domains = allowAny ? [] : await getAllowedEmbedDomains();
  const ancestors = buildEmbedFrameAncestors(domains, { allowAny });
  const response = NextResponse.next();
  response.headers.set('Content-Security-Policy', `${EMBED_BASE_CSP}; ${ancestors}`);
  return response;
}

function detect(request: NextRequest): string {
  const cookie = request.cookies.get('one-locale')?.value;
  if (cookie && (LOCALES as readonly string[]).includes(cookie)) return cookie;
  const header = request.headers.get('accept-language') ?? '';
  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=');
      return { lang: (tag ?? '').slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return ranked.find((r) => (LOCALES as readonly string[]).includes(r.lang))?.lang ?? DEFAULT;
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return '';
  }
}

/**
 * Estado HTTP real para la verificación de certificados.
 *
 * Con Cache Components la página envía primero el shell (estado 200), así que un `notFound()` dentro de ella
 * no puede cambiar el estado. La guía de Next.js 16 indica comprobarlo aquí, antes de que empiece el streaming:
 * 1. Código con formato válido pero escrito distinto (minúsculas, O por 0…) → 308 a la forma canónica.
 * 2. Código con formato inválido o inexistente → se reescribe a `certificates/missing`, una ruta que llama a
 *    `notFound()` durante el prerender: la respuesta sale con 404 real y la interfaz del verificador con el aviso.
 *    (Un `rewrite(url, { status: 404 })` no basta: en producción gana el 200 de la página destino.)
 * 3. Si la base de datos falla, se deja pasar: la página sigue mostrando la interfaz de no encontrado.
 */
async function certificateGate(request: NextRequest, locale: ProxyLocale, segment: string) {
  const raw = safeDecode(segment);
  const code = normalizeCertificateCode(raw);

  if (code && code !== raw) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/${CERTIFICATE_SEGMENT[locale]}/${code}`;
    return NextResponse.redirect(url, 308);
  }

  if (code) {
    try {
      if (await createCertificates(getDb()).exists(code)) return NextResponse.next();
    } catch {
      return NextResponse.next();
    }
  }

  // Ruta interna (la carpeta de la app usa el segmento en inglés). La URL visible no cambia:
  // la página de no encontrado lee de ella el código para mostrarlo en el formulario.
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}/certificates/missing`;
  url.search = '';
  return NextResponse.rewrite(url);
}

/**
 * - Rutas SIN prefijo de idioma: redirige a /es o /en según cookie o Accept-Language.
 * - Rutas de certificado: decide 200, 308 o 404 antes de renderizar (ver `certificateGate`).
 * El resto de páginas con idioma no pasan por aquí (ver matcher), así que no añade latencia.
 */
export async function proxy(request: NextRequest) {
  if (EMBED_PATH.test(request.nextUrl.pathname)) return embedGate();

  const certificate = CERTIFICATE_PATH.exec(request.nextUrl.pathname);
  if (certificate) return certificateGate(request, certificate[1] as ProxyLocale, certificate[2]!);

  const url = request.nextUrl.clone();
  url.pathname = `/${detect(request)}${url.pathname === '/' ? '' : url.pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: [
    '/((?!es(?:/|$)|en(?:/|$)|api/|mcp|_next/|.*\\.[a-zA-Z0-9]+$).*)',
    '/:locale(es|en)/:segment(certificados|certificates)/:code',
    '/:locale(es|en)/embed/:path*',
  ],
};
