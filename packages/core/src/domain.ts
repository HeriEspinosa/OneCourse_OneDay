export const TAXONOMY_KINDS = ['BRANCH', 'SECTION', 'PROFESSION', 'INDUSTRY', 'TECHNOLOGY'] as const;
export type TaxonomyKind = (typeof TAXONOMY_KINDS)[number];

export const COURSE_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
export type CourseLevel = (typeof COURSE_LEVELS)[number];

export const COURSE_STATUSES = ['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED'] as const;
export type CourseStatus = (typeof COURSE_STATUSES)[number];

export const PRACTICE_TYPES = ['QUIZ', 'CODE', 'SIMULATION'] as const;
export type PracticeType = (typeof PRACTICE_TYPES)[number];

export const RELATION_TYPES = ['PREREQUISITE', 'NEXT', 'RELATED'] as const;
export type RelationType = (typeof RELATION_TYPES)[number];

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug) && slug.length <= 80;
}

/** Convierte un texto en slug (quita acentos, minúsculas, guiones). */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

/** Texto normalizado para búsqueda: sin acentos, minúsculas, espacios simples. */
export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Duración ISO 8601 (para schema.org `timeRequired`). */
export function minutesToIsoDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `PT${h ? `${h}H` : ''}${m || !h ? `${m}M` : ''}`;
}
