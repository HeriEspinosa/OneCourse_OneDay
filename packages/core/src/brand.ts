import type { Locale } from './locales';

/**
 * Identidad de marca: el ÚNICO lugar donde se define el nombre del producto.
 * Cambiar la marca o el dominio empieza y termina aquí.
 */
export const BRAND = {
  name: 'OneCourse OneDay',
  shortName: 'OneCourse',
  method: 'ONE',
  legalName: 'OneCourse OneDay',
  founder: 'Ing. Heri Espinosa',
  /**
   * Datos del responsable para las páginas legales. REVISAR antes del lanzamiento
   * (idealmente con asesoría legal): país y ley aplicable dependen de dónde se constituya el negocio.
   */
  legal: {
    controller: 'Ing. Heri Espinosa',
    contactEmail: 'hola@onecourseoneday.com',
    jurisdiction: { es: '', en: '' },
    updatedAt: '2026-11-17',
  },
  tagline: {
    es: 'Un concepto. Una práctica. Un día.',
    en: 'One concept. One practice. One day.',
  },
  description: {
    es: 'Cursos rápidos y prácticos con el Método ONE: aprendes un concepto, lo practicas tú mismo y terminas el curso en un día.',
    en: 'Fast, hands-on courses built on the ONE Method: learn one concept, practice it yourself, and finish the course in one day.',
  },
  colors: {
    sun: '#FF5B14',
    ink: '#0E0E10',
    paper: '#FAF9F6',
  },
} as const satisfies {
  tagline: Record<Locale, string>;
  description: Record<Locale, string>;
  [key: string]: unknown;
};
