import type { Locale } from '@one/core';
import type { SearchHit } from '@one/db';
import { routes } from './routes';

/** URL pública de un resultado de búsqueda. */
export function hitHref(locale: Locale, hit: SearchHit): string {
  switch (hit.type) {
    case 'COURSE':
      return routes.course(locale, hit.slug);
    case 'CONCEPT':
      return routes.concept(locale, hit.parentSlug!, hit.slug);
    case 'TERM':
      return routes.term(locale, hit.termKind!, hit.slug);
    case 'PATH':
      return routes.path(locale, hit.slug);
    case 'SPECIALIZATION':
      return routes.specialization(locale, hit.slug);
  }
}
