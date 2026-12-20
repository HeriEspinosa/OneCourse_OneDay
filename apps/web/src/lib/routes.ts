import { LOCALES, type Locale, type TaxonomyKind } from '@one/core';

/**
 * Rutas públicas localizadas. La carpeta interna del App Router usa el segmento en inglés;
 * las URLs en español se resuelven con `rewrites` estáticos (sin middleware por petición).
 */
export const SEGMENTS = {
  courses: { es: 'cursos', en: 'courses' },
  paths: { es: 'rutas', en: 'paths' },
  specializations: { es: 'especializaciones', en: 'specializations' },
  branches: { es: 'ramas', en: 'branches' },
  sections: { es: 'secciones', en: 'sections' },
  professions: { es: 'profesiones', en: 'professions' },
  industries: { es: 'industrias', en: 'industries' },
  technologies: { es: 'tecnologias', en: 'technologies' },
  method: { es: 'metodo-one', en: 'one-method' },
  certificates: { es: 'certificados', en: 'certificates' },
  search: { es: 'buscar', en: 'search' },
  signIn: { es: 'entrar', en: 'sign-in' },
  learning: { es: 'mi-aprendizaje', en: 'my-learning' },
  developers: { es: 'desarrolladores', en: 'developers' },
  privacy: { es: 'privacidad', en: 'privacy' },
  termsOfUse: { es: 'terminos', en: 'terms' },
  profiles: { es: 'perfiles', en: 'profiles' },
  teams: { es: 'equipos', en: 'teams' },
  donate: { es: 'apoyar', en: 'donate' },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof SEGMENTS;

export const TERM_ROUTE: Record<TaxonomyKind, RouteKey> = {
  BRANCH: 'branches',
  SECTION: 'sections',
  PROFESSION: 'professions',
  INDUSTRY: 'industries',
  TECHNOLOGY: 'technologies',
};

export const ROUTE_TERM: Partial<Record<RouteKey, TaxonomyKind>> = Object.fromEntries(
  Object.entries(TERM_ROUTE).map(([kind, route]) => [route, kind]),
);

const join = (...parts: Array<string | undefined>) => '/' + parts.filter(Boolean).join('/');

export const routes = {
  home: (l: Locale) => `/${l}`,
  section: (l: Locale, key: RouteKey, ...rest: string[]) => join(l, SEGMENTS[key][l], ...rest),
  courses: (l: Locale) => join(l, SEGMENTS.courses[l]),
  course: (l: Locale, slug: string) => join(l, SEGMENTS.courses[l], slug),
  concept: (l: Locale, course: string, concept: string) =>
    join(l, SEGMENTS.courses[l], course, concept),
  paths: (l: Locale) => join(l, SEGMENTS.paths[l]),
  path: (l: Locale, slug: string) => join(l, SEGMENTS.paths[l], slug),
  specializations: (l: Locale) => join(l, SEGMENTS.specializations[l]),
  specialization: (l: Locale, slug: string) => join(l, SEGMENTS.specializations[l], slug),
  terms: (l: Locale, kind: TaxonomyKind) => join(l, SEGMENTS[TERM_ROUTE[kind]][l]),
  term: (l: Locale, kind: TaxonomyKind, slug: string) =>
    join(l, SEGMENTS[TERM_ROUTE[kind]][l], slug),
  /** Intersección profesión × faceta: /es/profesiones/desarrollador-web/tecnologias/javascript */
  intersection: (l: Locale, profession: string, kind: TaxonomyKind, term: string) =>
    join(l, SEGMENTS.professions[l], profession, SEGMENTS[TERM_ROUTE[kind]][l], term),
  method: (l: Locale) => join(l, SEGMENTS.method[l]),
  certificates: (l: Locale) => join(l, SEGMENTS.certificates[l]),
  certificate: (l: Locale, code: string) => join(l, SEGMENTS.certificates[l], code),
  search: (l: Locale, q?: string) =>
    join(l, SEGMENTS.search[l]) + (q ? `?q=${encodeURIComponent(q)}` : ''),
  signIn: (l: Locale, next?: string) =>
    join(l, SEGMENTS.signIn[l]) + (next ? `?next=${encodeURIComponent(next)}` : ''),
  learning: (l: Locale) => join(l, SEGMENTS.learning[l]),
  developers: (l: Locale) => join(l, SEGMENTS.developers[l]),
  privacy: (l: Locale) => join(l, SEGMENTS.privacy[l]),
  termsOfUse: (l: Locale) => join(l, SEGMENTS.termsOfUse[l]),
  profile: (l: Locale, handle: string) => join(l, SEGMENTS.profiles[l], handle),
  teams: (l: Locale) => join(l, SEGMENTS.teams[l]),
  team: (l: Locale, slug: string) => join(l, SEGMENTS.teams[l], slug),
  donate: (l: Locale) => join(l, SEGMENTS.donate[l]),
  studio: (l: Locale, ...rest: string[]) => join(l, 'studio', ...rest),
};

/** Reescrituras: /es/cursos/... → /es/courses/... (carpeta interna). */
export function localizedRewrites() {
  return LOCALES.flatMap((locale) =>
    Object.values(SEGMENTS)
      .filter((s) => s[locale] !== s.en)
      .map((s) => ({
        source: `/${locale}/${s[locale]}/:path*`,
        destination: `/${locale}/${s.en}/:path*`,
      })),
  );
}

/** Evita contenido duplicado: /es/courses/... redirige a /es/cursos/... (301). */
export function localizedRedirects() {
  return LOCALES.flatMap((locale) =>
    Object.values(SEGMENTS)
      .filter((s) => s[locale] !== s.en)
      .map((s) => ({
        source: `/${locale}/${s.en}/:path*`,
        destination: `/${locale}/${s[locale]}/:path*`,
        permanent: true,
      })),
  );
}

/** Traduce una ruta pública a otro idioma (para el selector de idioma cuando no hay slugs). */
export function translatePathname(pathname: string, to: Locale): string {
  const [, from, segment, ...rest] = pathname.split('/');
  if (!from || !LOCALES.includes(from as Locale)) return `/${to}`;
  const entry = Object.values(SEGMENTS).find((s) => s[from as Locale] === segment);
  if (!segment) return `/${to}`;
  return join(to, entry ? entry[to] : segment, ...rest);
}
