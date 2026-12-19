import { z } from 'zod';
import { COURSE_LEVELS, LOCALES, PRACTICE_TYPES, TAXONOMY_KINDS } from '@one/core';

/**
 * Contratos públicos de distribución (API REST v1 y MCP).
 * Un solo origen de verdad: las mismas formas para OpenAPI, la API y las tools MCP.
 * Ningún contrato incluye respuestas, tests ocultos ni grafos de simulación.
 */

export const LocaleSchema = z.enum(LOCALES).describe('Idioma del contenido (es | en)');
export const TaxonomyKindSchema = z.enum(TAXONOMY_KINDS);
export const LevelSchema = z.enum(COURSE_LEVELS);
export const PracticeTypeSchema = z.enum(PRACTICE_TYPES);

export const TermDto = z.object({
  id: z.string(),
  kind: TaxonomyKindSchema,
  name: z.string(),
  slug: z.string(),
  url: z.url(),
});

export const TermDetailDto = TermDto.extend({
  description: z.string(),
  courseCount: z.number().int(),
});

export const CourseSummaryDto = z.object({
  id: z.string(),
  locale: LocaleSchema,
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  level: LevelSchema,
  minutes: z.number().int().describe('Duración total (ley "Un día": nunca supera una jornada)'),
  conceptCount: z.number().int(),
  terms: z.array(TermDto),
  url: z.url(),
  embedUrl: z.url(),
  publishedAt: z.string(),
});

export const ConceptSummaryDto = z.object({
  id: z.string(),
  slug: z.string(),
  order: z.number().int(),
  title: z.string(),
  objective: z.string().describe('O — Objetivo: lo que el estudiante podrá HACER'),
  minutes: z.number().int(),
  practiceType: PracticeTypeSchema,
  url: z.url(),
});

export const CourseDto = CourseSummaryDto.extend({
  outcomes: z.array(z.string()),
  concepts: z.array(ConceptSummaryDto),
  alternates: z.record(z.string(), z.url()).describe('URL del curso en cada idioma publicado'),
});

/** El ciclo ONE de un concepto, tal como se distribuye. */
export const OneCycleDto = z.object({
  objective: z.string().describe('O — Objetivo'),
  notion: z
    .object({
      markdown: z.string().optional(),
      html: z.string().optional().describe('HTML estándar y saneado'),
      headings: z.array(z.object({ depth: z.number().int(), text: z.string(), id: z.string() })),
      wordCount: z.number().int(),
      readingMinutes: z.number().int(),
    })
    .describe('N — Noción'),
  execution: z
    .object({
      type: PracticeTypeSchema,
      title: z.string().optional(),
      passThreshold: z.number(),
      attemptsPerDay: z.number().int(),
      practiceUrl: z.url().describe('La práctica se resuelve y califica en OneCourse OneDay'),
      embedUrl: z.url(),
    })
    .describe('E — Ejecución (sin respuestas: se califica en el servidor)'),
});

export const ConceptDto = z.object({
  id: z.string(),
  locale: LocaleSchema,
  slug: z.string(),
  order: z.number().int(),
  title: z.string(),
  minutes: z.number().int(),
  url: z.url(),
  course: z.object({ id: z.string(), slug: z.string(), title: z.string(), url: z.url() }),
  one: OneCycleDto,
});

export const PathSummaryDto = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  days: z.number().int().describe('Un curso por día'),
  minutes: z.number().int(),
  url: z.url(),
});

export const PathDto = PathSummaryDto.extend({
  courses: z.array(CourseSummaryDto.extend({ day: z.number().int() })),
});

export const SpecializationSummaryDto = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  url: z.url(),
});

export const SpecializationDto = SpecializationSummaryDto.extend({
  outcomes: z.array(z.string()),
  days: z.number().int(),
  minutes: z.number().int(),
  paths: z.array(PathDto),
});

export const SearchHitDto = z.object({
  type: z.enum(['COURSE', 'CONCEPT', 'TERM', 'PATH', 'SPECIALIZATION']),
  title: z.string(),
  summary: z.string(),
  url: z.url(),
  score: z.number(),
});

export const RecommendationDto = CourseSummaryDto.extend({
  reasons: z.array(z.enum(['path-next', 'next', 'unlocks', 'related', 'shared-terms'])),
});

export const ErrorDto = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

export const listOf = <T extends z.ZodType>(item: T) => z.object({ data: z.array(item) });

export type TermDto = z.infer<typeof TermDto>;
export type TermDetailDto = z.infer<typeof TermDetailDto>;
export type CourseSummaryDto = z.infer<typeof CourseSummaryDto>;
export type CourseDto = z.infer<typeof CourseDto>;
export type ConceptDto = z.infer<typeof ConceptDto>;
export type PathSummaryDto = z.infer<typeof PathSummaryDto>;
export type PathDto = z.infer<typeof PathDto>;
export type SpecializationSummaryDto = z.infer<typeof SpecializationSummaryDto>;
export type SpecializationDto = z.infer<typeof SpecializationDto>;
export type SearchHitDto = z.infer<typeof SearchHitDto>;
export type RecommendationDto = z.infer<typeof RecommendationDto>;
export {
  CoursePackageSchema,
  CoursePackageConceptSchema,
  CoursePackageRelationSchema,
  type CoursePackage,
} from './course-package';
