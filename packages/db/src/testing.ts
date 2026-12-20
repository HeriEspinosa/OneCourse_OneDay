import type { Locale } from '@one/core';
import type { Db } from './client';
import { upsertCourseDraft, type CourseDraftInput } from './services/authoring';

/**
 * Solo para tests de integración: copia el borrador de un curso semilla con otra clave,
 * otros slugs y, opcionalmente, otros términos de taxonomía.
 */
export async function cloneSeedCourse(
  db: Db,
  key: string,
  options: { suffix: string; terms?: string[] },
): Promise<string> {
  return upsertCourseDraft(db, await seedCourseInput(db, key, options));
}

/** Solo para tests de integración: el borrador de un curso semilla como entrada de `upsertCourseDraft`, con otra clave y otros slugs. */
export async function seedCourseInput(
  db: Db,
  key: string,
  options: { suffix: string; terms?: string[] },
): Promise<CourseDraftInput> {
  const { suffix } = options;
  const seed = await db.course.findUniqueOrThrow({
    where: { key },
    include: {
      translations: true,
      terms: { include: { term: true } },
      concepts: {
        orderBy: { order: 'asc' },
        include: { translations: true, practice: { include: { draft: true } } },
      },
    },
  });
  const input: CourseDraftInput = {
    key: `${key}-${suffix}`,
    level: seed.level,
    terms: options.terms ?? seed.terms.map((t) => t.term.key),
    translations: Object.fromEntries(
      seed.translations.map((t) => [
        t.locale,
        {
          title: `${t.title} ${suffix}`,
          slug: `${t.slug}-${suffix}`,
          summary: t.summary,
          outcomes: t.outcomes,
          seoTitle: t.seoTitle ?? undefined,
        },
      ]),
    ),
    concepts: seed.concepts.map((c) => ({
      key: c.key,
      minutes: c.estimatedMinutes,
      translations: Object.fromEntries(
        c.translations.map((t) => [
          t.locale as Locale,
          { title: t.title, slug: t.slug, objective: t.objective, source: t.source },
        ]),
      ),
      practice: c.practice?.draft?.authoring,
    })),
  };
  return input;
}

// ── Evidencia de aprendizaje (Certificación ONE) ─────────────────────────
// Simula lo que normalmente deja el calificador del servidor: matrícula, intentos calificados y progreso.
// La usan los tests de integración y el fixture e2e de certificados (apps/web/e2e/fixtures/certificate.ts).

export const DAY_MS = 86_400_000;

export const daysAgo = (n: number) => new Date(Date.now() - n * DAY_MS);

export interface PassOptions {
  /** Nota de cada intento (0–1). Por defecto 1. Aprueba con 0,8 o más. */
  score?: number;
  /** Señales de integridad del intento (copiar/pegar, tiempo mínimo…). Por defecto ninguna. */
  flags?: string[];
}

/** Aprueba todos los conceptos de un curso publicado, con un intento por concepto en la fecha indicada. */
export async function passCourse(
  db: Db,
  userId: string,
  courseKey: string,
  at: Date,
  options: PassOptions = {},
) {
  const score = options.score ?? 1;
  const passed = score >= 0.8;
  const course = await db.course.findUniqueOrThrow({
    where: { key: courseKey },
    select: { id: true, concepts: { select: { id: true, practice: { select: { id: true } } } } },
  });
  await db.enrollment.upsert({
    where: { userId_courseId: { userId, courseId: course.id } },
    create: { userId, courseId: course.id, startedAt: at },
    update: {},
  });
  for (const concept of course.concepts) {
    await db.attempt.create({
      data: {
        userId,
        practiceId: concept.practice!.id,
        conceptId: concept.id,
        locale: 'es',
        seed: 'test',
        variant: {},
        status: 'SUBMITTED',
        startedAt: at,
        submittedAt: at,
        score,
        passed,
        integrity: { flags: options.flags ?? [] },
      },
    });
    await db.conceptProgress.upsert({
      where: { userId_conceptId: { userId, conceptId: concept.id } },
      create: {
        userId,
        conceptId: concept.id,
        courseId: course.id,
        status: passed ? 'PASSED' : 'STARTED',
        bestScore: score,
        attempts: 1,
        passedAt: at,
      },
      update: { bestScore: score, status: passed ? 'PASSED' : 'STARTED' },
    });
  }
  return course;
}
