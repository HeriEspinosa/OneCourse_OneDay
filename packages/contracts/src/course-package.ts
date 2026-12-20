import { z } from 'zod';
import { COURSE_LEVELS, RELATION_TYPES, SLUG_PATTERN } from '@one/core';

/**
 * Esquema Zod para el paquete portable de un curso (importación y exportación desde Studio).
 * Mantiene paridad exacta con `CourseDraftInput` y las relaciones del grafo.
 */

const slugString = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(SLUG_PATTERN, 'Slug inválido (solo minúsculas, números y guiones)');

const courseTranslationSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: slugString,
  summary: z.string().trim().max(600).default(''),
  outcomes: z.array(z.string().trim().min(1).max(240)).max(20).optional().default([]),
  seoTitle: z.string().trim().max(120).optional(),
  seoDescription: z.string().trim().max(300).optional(),
});

const conceptTranslationSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: slugString,
  objective: z.string().trim().max(300).default(''),
  source: z.string().max(120_000).default(''),
  sourceFormat: z.enum(['MARKDOWN', 'HTML', 'PDF']).optional(),
});

const localizedRecord = <T extends z.ZodType>(schema: T) =>
  z
    .object({
      es: schema.optional(),
      en: schema.optional(),
    })
    .refine((value) => Boolean(value.es || value.en), {
      message: 'Debe incluir al menos un idioma (es o en).',
    });

export const CoursePackageConceptSchema = z.object({
  key: slugString,
  minutes: z.number().int().min(1).max(60),
  translations: localizedRecord(conceptTranslationSchema),
  practice: z.unknown().optional(),
  practiceSource: z.string().max(120_000).optional(),
});

export const CoursePackageRelationSchema = z.object({
  type: z.enum(RELATION_TYPES),
  to: slugString,
});

export const CoursePackageSchema = z.object({
  key: slugString,
  level: z.enum(COURSE_LEVELS).default('BEGINNER'),
  terms: z.array(z.string().trim().min(1).max(120)).max(60).default([]),
  relations: z.array(CoursePackageRelationSchema).max(40).default([]),
  translations: localizedRecord(courseTranslationSchema),
  concepts: z.array(CoursePackageConceptSchema).min(1).max(24),
});

export type CoursePackage = z.infer<typeof CoursePackageSchema>;
