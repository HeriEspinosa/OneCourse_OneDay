import { NextResponse, type NextRequest } from 'next/server';

const LOCALES = ['es', 'en'] as const;
const DEFAULT = 'es';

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

/**
 * Solo corre en rutas SIN prefijo de idioma (ver matcher): redirige a /es o /en.
 * Las páginas con idioma no pasan por aquí, así que no añade latencia.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = `/${detect(request)}${url.pathname === '/' ? '' : url.pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ['/((?!es(?:/|$)|en(?:/|$)|api/|mcp|_next/|.*\\.[a-zA-Z0-9]+$).*)'],
};
