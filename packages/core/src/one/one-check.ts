import { isValidSlug, type PracticeType } from '../domain';
import type { Locale, Localized } from '../locales';
import { ONE_LAWS, type OneLaws } from './laws';
import { evaluateObjective } from './objective';

/**
 * ONE Check: el validador de publicación.
 * Un curso que incumple la filosofía ONE no se puede publicar.
 * También agrupa las reglas de SEO, accesibilidad e idiomas que protegen el alcance del curso.
 */

export type OneCheckCategory = 'one' | 'graph' | 'practice' | 'content' | 'a11y' | 'seo' | 'i18n';
export type OneCheckSeverity = 'error' | 'warning';

export interface OneCheckIssue {
  code: string;
  category: OneCheckCategory;
  severity: OneCheckSeverity;
  locale?: Locale;
  /** Identificador del concepto afectado (id o clave de carpeta). */
  concept?: string;
  conceptIndex?: number;
  params?: Record<string, string | number>;
}

export interface OneCheckReport {
  ok: boolean;
  errors: number;
  warnings: number;
  totalMinutes: number;
  issues: OneCheckIssue[];
}

/** Incidencia producida por el pipeline de contenido (ver `@one/content`). */
export interface ContentIssueLike {
  code: string;
  severity: OneCheckSeverity;
  params?: Record<string, string | number>;
}

export interface OneCheckConceptTranslation {
  title: string;
  slug: string;
  objective: string;
  notion: { wordCount: number; issues: ContentIssueLike[] };
}

export interface OneCheckInput {
  /** Idiomas que se van a publicar. Cada uno debe estar completo. */
  publishLocales: Locale[];
  course: {
    translations: Localized<{
      title: string;
      slug: string;
      summary: string;
      seoTitle?: string | null;
      seoDescription?: string | null;
    }>;
    /** Cantidad de nodos del grafo (taxonomías) a los que pertenece el curso. */
    termCount: number;
  };
  concepts: Array<{
    key: string;
    estimatedMinutes: number;
    translations: Localized<OneCheckConceptTranslation>;
    practice: null | { type: PracticeType; issues: string[] };
  }>;
  laws?: Partial<OneLaws>;
}

const SEO = {
  title: { min: 15, max: 60 },
  description: { min: 70, max: 160 },
  richNotionWords: 200,
};

export function oneCheck(input: OneCheckInput): OneCheckReport {
  const laws: OneLaws = { ...ONE_LAWS, ...input.laws };
  const issues: OneCheckIssue[] = [];
  const push = (issue: OneCheckIssue) => issues.push(issue);

  // ── Ley 1 y 3: tamaño del curso ─────────────────────────────────────────
  const count = input.concepts.length;
  if (count < laws.minConcepts) {
    push({
      code: 'one.concepts.too-few',
      category: 'one',
      severity: 'error',
      params: { count, min: laws.minConcepts },
    });
  }
  if (count > laws.maxConcepts) {
    push({
      code: 'one.concepts.too-many',
      category: 'one',
      severity: 'error',
      params: { count, max: laws.maxConcepts },
    });
  }

  const totalMinutes = input.concepts.reduce((sum, c) => sum + Math.max(0, c.estimatedMinutes), 0);
  if (totalMinutes > laws.maxCourseMinutes) {
    push({
      code: 'one.course.too-long',
      category: 'one',
      severity: 'error',
      params: { minutes: totalMinutes, max: laws.maxCourseMinutes },
    });
  }

  // ── Grafo: todo debe llevar a otra cosa ─────────────────────────────────
  if (input.course.termCount === 0) {
    push({ code: 'graph.course.orphan', category: 'graph', severity: 'error' });
  }

  // ── Curso por idioma ────────────────────────────────────────────────────
  for (const locale of input.publishLocales) {
    const t = input.course.translations[locale];
    if (!t || !t.title.trim()) {
      push({ code: 'i18n.course.missing', category: 'i18n', severity: 'error', locale });
      continue;
    }
    if (!isValidSlug(t.slug)) {
      push({
        code: 'seo.slug.invalid',
        category: 'seo',
        severity: 'error',
        locale,
        params: { slug: t.slug },
      });
    }
    const title = (t.seoTitle || t.title).trim();
    if (title.length < SEO.title.min || title.length > SEO.title.max) {
      push({
        code: 'seo.title.length',
        category: 'seo',
        severity: 'warning',
        locale,
        params: { length: title.length, min: SEO.title.min, max: SEO.title.max },
      });
    }
    const description = (t.seoDescription || t.summary).trim();
    if (description.length < SEO.description.min || description.length > SEO.description.max) {
      push({
        code: 'seo.description.length',
        category: 'seo',
        severity: 'warning',
        locale,
        params: { length: description.length, min: SEO.description.min, max: SEO.description.max },
      });
    }
  }

  // ── Ciclo O·N·E en cada concepto ────────────────────────────────────────
  const slugsByLocale = new Map<Locale, Set<string>>();
  input.concepts.forEach((concept, conceptIndex) => {
    const where = { concept: concept.key, conceptIndex };

    if (!(concept.estimatedMinutes > 0)) {
      push({
        code: 'one.concept.duration-invalid',
        category: 'one',
        severity: 'error',
        ...where,
        params: { minutes: concept.estimatedMinutes },
      });
    } else if (concept.estimatedMinutes > laws.maxConceptMinutes) {
      push({
        code: 'one.concept.too-long',
        category: 'one',
        severity: 'error',
        ...where,
        params: { minutes: concept.estimatedMinutes, max: laws.maxConceptMinutes },
      });
    }

    // E — Ejecución (ley "Una práctica")
    if (!concept.practice) {
      push({ code: 'one.practice.missing', category: 'one', severity: 'error', ...where });
    } else {
      for (const detail of concept.practice.issues) {
        push({
          code: 'practice.invalid',
          category: 'practice',
          severity: 'error',
          ...where,
          params: { detail },
        });
      }
    }

    for (const locale of input.publishLocales) {
      const t = concept.translations[locale];
      if (!t || !t.title.trim()) {
        push({
          code: 'i18n.concept.missing',
          category: 'i18n',
          severity: 'error',
          locale,
          ...where,
        });
        continue;
      }

      // Slugs válidos y únicos dentro del curso
      const seen = slugsByLocale.get(locale) ?? new Set<string>();
      slugsByLocale.set(locale, seen);
      if (!isValidSlug(t.slug)) {
        push({
          code: 'seo.slug.invalid',
          category: 'seo',
          severity: 'error',
          locale,
          ...where,
          params: { slug: t.slug },
        });
      } else if (seen.has(t.slug)) {
        push({
          code: 'seo.slug.duplicate',
          category: 'seo',
          severity: 'error',
          locale,
          ...where,
          params: { slug: t.slug },
        });
      }
      seen.add(t.slug);

      // O — Objetivo
      const verdict = evaluateObjective(t.objective, locale, laws.maxObjectiveChars);
      if (!verdict.ok) {
        const map = {
          empty: { code: 'one.objective.missing', severity: 'error' },
          'vague-verb': { code: 'one.objective.vague-verb', severity: 'error' },
          'too-long': { code: 'one.objective.too-long', severity: 'error' },
          'not-action-verb': { code: 'one.objective.not-action-verb', severity: 'warning' },
        } as const;
        const rule = map[verdict.reason];
        push({
          code: rule.code,
          category: 'one',
          severity: rule.severity,
          locale,
          ...where,
          params: { verb: verdict.verb ?? '', max: laws.maxObjectiveChars },
        });
      }

      // N — Noción
      const words = t.notion.wordCount;
      if (words < laws.minNotionWords) {
        push({
          code: 'one.notion.too-short',
          category: 'one',
          severity: 'error',
          locale,
          ...where,
          params: { words, min: laws.minNotionWords },
        });
      } else if (words < SEO.richNotionWords) {
        push({
          code: 'seo.notion.thin',
          category: 'seo',
          severity: 'warning',
          locale,
          ...where,
          params: { words, min: SEO.richNotionWords },
        });
      }

      for (const issue of t.notion.issues) {
        push({
          code: `content.${issue.code}`,
          category: issue.code.startsWith('image.alt') ? 'a11y' : 'content',
          severity: issue.severity,
          locale,
          ...where,
          params: issue.params,
        });
      }
    }
  });

  const errors = issues.filter((i) => i.severity === 'error').length;
  return { ok: errors === 0, errors, warnings: issues.length - errors, totalMinutes, issues };
}
