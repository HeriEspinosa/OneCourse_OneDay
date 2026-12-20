import type { Locale } from './locales';

/**
 * Identidad de marca: el ÚNICO lugar donde se define el nombre, la firma y la paleta canónica.
 * Cambiar la marca o el dominio empieza y termina aquí.
 */
export const BRAND = {
  name: 'OneCourse OneDay',
  shortName: 'OneCourse',
  compactName: 'ONE',
  markName: 'Impulso O·1',
  method: 'ONE',
  legalName: 'OneCourse OneDay',
  founder: 'Ing. Heri Espinosa',
  /**
   * Datos del responsable para las páginas legales.
   */
  legal: {
    controller: 'Ing. Heri Espinosa',
    contactEmail: 'hola@onecourseoneday.com',
    jurisdiction: {
      es: 'República Dominicana (Ley núm. 172-13 sobre Protección de Datos de Carácter Personal)',
      en: 'Dominican Republic (Law No. 172-13 on Personal Data Protection)',
    },
    updatedAt: '2026-12-20',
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
    sunStrong: '#C93B04',
    sunDark: '#FF7A3D',
    sky: '#2F5BFF',
    skyDark: '#7B98FF',
    sprout: '#0F8F47',
    sproutDark: '#3CCF7F',
    ink: '#0E0E10',
    inkDark: '#F3F2EE',
    paper: '#FAF9F6',
    paperDark: '#0C0C0E',
    muted: '#5C5C66',
    line: '#E6E3DC',
  },
} as const satisfies {
  tagline: Record<Locale, string>;
  description: Record<Locale, string>;
  [key: string]: unknown;
};
