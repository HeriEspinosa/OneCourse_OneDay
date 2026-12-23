import type { Locale } from '@one/core';
import { SEGMENTS } from './routes';

/**
 * Conceptos que cambiaron de slug después de publicarse.
 *
 * Al renombrar un concepto su URL anterior deja de existir, pero los buscadores y los enlaces externos la
 * siguen usando. Cada entrada genera una redirección permanente hacia la URL nueva, que conserva el
 * posicionamiento ganado.
 *
 * Paso a paso para renombrar un concepto (guion de video):
 * 1. Cambia el `slug` en `content/courses/<curso>/<concepto>/es.md` o `en.md`.
 * 2. Añade aquí el slug anterior y el nuevo, dentro de su idioma y su curso.
 * 3. Ejecuta las pruebas: comprueban que el destino existe y que el slug anterior ya no se usa.
 */
export const RENAMED_CONCEPTS: Record<Locale, Record<string, Record<string, string>>> = {
  es: {
    'html-css-esencial': { 'css-grid-y-diseno-responsive': 'grid-responsive' },
    'javascript-esencial': {
      'arrays-map-filter-reduce': 'arrays',
      'asincronia-promesas-async-await': 'asincronia',
    },
    'postgresql-avanzado': {
      'filter-distinct-on-y-jsonb': 'consultas-postgresql',
      'indices-y-explain': 'indices',
      'transacciones-y-concurrencia': 'transacciones',
    },
    'sql-intermedio': { 'null-coalesce-y-case': 'null-y-case' },
    'typescript-esencial': {
      'tipos-e-inferencia': 'tipos',
      'uniones-discriminadas': 'uniones',
    },
  },
  en: {
    'essential-html-css': { 'css-grid-and-responsive-design': 'grid-responsive' },
    'essential-javascript': {
      'arrays-map-filter-reduce': 'arrays',
      'asynchrony-promises-async-await': 'asynchrony',
    },
    'advanced-postgresql': {
      'filter-distinct-on-and-jsonb': 'postgresql-queries',
      'indexes-and-explain': 'indexes',
      'transactions-and-concurrency': 'transactions',
    },
    'intermediate-sql': { 'null-coalesce-and-case': 'null-and-case' },
    'essential-typescript': {
      'types-and-inference': 'types',
      'discriminated-unions': 'unions',
    },
  },
};

/** Redirecciones permanentes (308, equivalente a 301 para los buscadores) de los conceptos renombrados. */
export function renamedConceptRedirects() {
  return Object.entries(RENAMED_CONCEPTS).flatMap(([locale, courses]) =>
    Object.entries(courses).flatMap(([course, slugs]) =>
      Object.entries(slugs).map(([from, to]) => {
        const base = `/${locale}/${SEGMENTS.courses[locale as Locale]}/${course}`;
        return { source: `${base}/${from}`, destination: `${base}/${to}`, permanent: true };
      }),
    ),
  );
}
