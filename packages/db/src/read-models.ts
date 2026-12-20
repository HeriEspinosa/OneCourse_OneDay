import type { CourseLevel, Locale, PracticeType, TaxonomyKind } from '@one/core';
import type { CompiledNotion } from '@one/content';

/**
 * Modelos de lectura PUBLICADOS. Son el contrato entre la publicación y todos
 * los lectores (sitio, API, MCP, embeds). No contienen ningún secreto.
 */

export interface TermRef {
  id: string;
  key: string;
  kind: TaxonomyKind;
  name: string;
  slug: string;
}

export interface ConceptSummary {
  id: string;
  slug: string;
  order: number;
  title: string;
  /** O — Objetivo */
  objective: string;
  minutes: number;
  practiceType: PracticeType;
}

export interface CourseReadModel {
  id: string;
  key: string;
  locale: Locale;
  slug: string;
  title: string;
  summary: string;
  outcomes: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  level: CourseLevel;
  minutes: number;
  version: number;
  publishedAt: string;
  /** Portada editorial del curso (opcional). */
  cover?: { url: string; alt: string | null } | null;
  concepts: ConceptSummary[];
  terms: TermRef[];
  /** Slug del curso en cada idioma publicado (hreflang / selector de idioma). */
  alternates: Partial<Record<Locale, string>>;
}

/** Metadatos públicos de la Ejecución (E). Las preguntas y respuestas no viajan aquí. */
export interface PracticePublicMeta {
  id: string;
  type: PracticeType;
  title?: string;
  intro?: string;
  passThreshold: number;
  maxAttemptsPerDay: number;
  strictMode: boolean;
  minTimeSec: number;
  /** Solo CODE: lenguaje del ejercicio. */
  language?: string;
  /** QUIZ: preguntas por intento · CODE: tests visibles + ocultos. */
  itemCount?: number;
}

export interface ConceptReadModel {
  id: string;
  courseId: string;
  locale: Locale;
  slug: string;
  order: number;
  title: string;
  objective: string;
  minutes: number;
  notion: Pick<
    CompiledNotion,
    'hast' | 'html' | 'headings' | 'wordCount' | 'readingMinutes' | 'videos'
  > & {
    excerpt: string;
    /** Markdown original de la Noción (formato canónico, portable para API/MCP). */
    markdown: string;
  };
  practice: PracticePublicMeta;
  alternates: Partial<Record<Locale, string>>;
}

export interface CourseCard {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: CourseLevel;
  minutes: number;
  conceptCount: number;
  terms: TermRef[];
  publishedAt: string;
  /** Portada editorial del curso (opcional). */
  cover?: { url: string; alt: string | null } | null;
}
