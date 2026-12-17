import { NextResponse, type NextRequest } from 'next/server';
import { normalizeCertificateCode } from '@one/core';
import { createCertificates } from '@one/db/certificates';
import { getDb } from '@one/db/client';

const LOCALES = ['es', 'en'] as const;
type ProxyLocale = (typeof LOCALES)[number];
const DEFAULT = 'es';

/** Ruta pública de un certificado: /es/certificados/<código> o /en/certificates/<código>. */
const CERTIFICATE_PATH = /^\/(es|en)\/(?:certificados|certificates)\/([^/]+)\/?$/;
const CERTIFICATE_SEGMENT: Record<ProxyLocale, string> = { es: 'certificados', en: 'certificates' };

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
 * 2. Código con formato inválido o inexistente → se reescribe al verificador con estado 404 y el aviso «no encontrado».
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

  // Ruta interna del verificador (la carpeta de la app usa el segmento en inglés).
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}/certificates`;
  url.search = `?missing=${encodeURIComponent(raw.slice(0, 64))}`;
  return NextResponse.rewrite(url, { status: 404 });
}

/**
 * - Rutas SIN prefijo de idioma: redirige a /es o /en según cookie o Accept-Language.
 * - Rutas de certificado: decide 200, 308 o 404 antes de renderizar (ver `certificateGate`).
 * El resto de páginas con idioma no pasan por aquí (ver matcher), así que no añade latencia.
 */
export async function proxy(request: NextRequest) {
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
  ],
};
