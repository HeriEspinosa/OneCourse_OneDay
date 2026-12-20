import { z } from 'zod';
import { LOCALES, type Locale, type PracticeType } from '@one/core';
import { codeAuthoringSchema, splitCode, type CodeKey, type CodeSpec } from './code/schema';
import { quizAuthoringSchema, splitQuiz, type QuizKey, type QuizSpec } from './quiz';
import {
  simulationAuthoringSchema,
  splitSimulation,
  type SimulationKey,
  type SimulationSpec,
} from './simulation';

export type PracticeSpec = QuizSpec | CodeSpec | SimulationSpec;
export type PracticeKey = QuizKey | CodeKey | SimulationKey;

export type RevealPolicy = 'never' | 'after-pass' | 'always';

export interface PracticeSettings {
  /** Umbral de dominio (0..1). */
  passThreshold: number;
  /** Intentos permitidos en una ventana de 24 h (ley "Un día"). */
  maxAttemptsPerDay: number;
  /** Espera obligatoria tras un intento fallido. */
  cooldownSec: number;
  /** Modo estricto: sin pegar en el editor y con tiempo mínimo obligatorio. */
  strictMode: boolean;
  /** Tiempo mínimo desde que empieza el intento hasta que se acepta el envío. */
  minTimeSec: number;
  revealAnswers: RevealPolicy;
}

export const DEFAULT_SETTINGS: Record<PracticeType, PracticeSettings> = {
  QUIZ: {
    passThreshold: 0.8,
    maxAttemptsPerDay: 5,
    cooldownSec: 30,
    strictMode: false,
    minTimeSec: 0,
    revealAnswers: 'after-pass',
  },
  CODE: {
    passThreshold: 1,
    maxAttemptsPerDay: 15,
    cooldownSec: 10,
    strictMode: false,
    minTimeSec: 0,
    revealAnswers: 'never',
  },
  SIMULATION: {
    passThreshold: 0.7,
    maxAttemptsPerDay: 5,
    cooldownSec: 30,
    strictMode: false,
    minTimeSec: 0,
    revealAnswers: 'after-pass',
  },
};

const settingsSchema = z
  .object({
    passThreshold: z.number().min(0).max(1),
    maxAttemptsPerDay: z.number().int().positive(),
    cooldownSec: z.number().int().min(0),
    strictMode: z.boolean(),
    minTimeSec: z.number().int().min(0),
    revealAnswers: z.enum(['never', 'after-pass', 'always']),
  })
  .partial();

/** Formato de autoría: settings + bloque compartido + contenido por idioma. */
export const practiceAuthoringSchema = z.object({
  type: z.enum(['QUIZ', 'CODE', 'SIMULATION']),
  settings: settingsSchema.optional(),
  shared: z.record(z.string(), z.unknown()).optional(),
  content: z.partialRecord(z.enum(LOCALES), z.record(z.string(), z.unknown())),
});

export type PracticeAuthoring = z.infer<typeof practiceAuthoringSchema>;

export interface CompiledPractice {
  type: PracticeType;
  settings: PracticeSettings;
  locales: Partial<Record<Locale, { spec: PracticeSpec; key: PracticeKey }>>;
  issues: string[];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMerge(
  base: Record<string, unknown>,
  override: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override)) {
    out[k] =
      isPlainObject(v) && isPlainObject(out[k])
        ? deepMerge(out[k] as Record<string, unknown>, v)
        : v;
  }
  return out;
}

function formatZodIssues(error: z.ZodError, prefix: string): string[] {
  return error.issues.map(
    (issue) => `${prefix}${issue.path.length ? `${issue.path.join('.')}: ` : ''}${issue.message}`,
  );
}

/** Valida y separa una práctica en spec pública + key privada, por idioma. */
export function compilePractice(input: unknown): CompiledPractice {
  const parsed = practiceAuthoringSchema.safeParse(input);
  if (!parsed.success) {
    return {
      type: 'QUIZ',
      settings: DEFAULT_SETTINGS.QUIZ,
      locales: {},
      issues: formatZodIssues(parsed.error, ''),
    };
  }
  const { type, shared = {}, content } = parsed.data;
  const settings: PracticeSettings = { ...DEFAULT_SETTINGS[type], ...parsed.data.settings };
  const issues: string[] = [];
  const locales: CompiledPractice['locales'] = {};

  for (const locale of LOCALES) {
    const own = content[locale];
    if (!own) continue;
    const merged = deepMerge(shared, own);
    const prefix = `[${locale}] `;
    const result =
      type === 'QUIZ'
        ? parseWith(quizAuthoringSchema, merged, prefix, splitQuiz)
        : type === 'CODE'
          ? parseWith(codeAuthoringSchema, merged, prefix, splitCode)
          : parseWith(simulationAuthoringSchema, merged, prefix, splitSimulation);
    issues.push(...result.issues);
    if (result.compiled) locales[locale] = result.compiled;
  }

  if (!Object.keys(locales).length && !issues.length)
    issues.push('la práctica no tiene contenido en ningún idioma');
  return { type, settings, locales, issues };
}

function parseWith<
  S extends z.ZodType,
  R extends { spec: PracticeSpec; key: PracticeKey; issues: string[] },
>(
  schema: S,
  value: unknown,
  prefix: string,
  split: (data: z.infer<S>) => R,
): { compiled?: { spec: PracticeSpec; key: PracticeKey }; issues: string[] } {
  const parsed = schema.safeParse(value);
  if (!parsed.success) return { issues: formatZodIssues(parsed.error, prefix) };
  const { spec, key, issues } = split(parsed.data);
  return { compiled: { spec, key }, issues: issues.map((i) => `${prefix}${i}`) };
}
