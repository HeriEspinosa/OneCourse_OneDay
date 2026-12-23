import { randomBytes } from 'node:crypto';
import type { Locale, RateLimiter } from '@one/core';
import {
  ATTEMPT_TTL_MS,
  advanceSimulation,
  assessIntegrity,
  beginAttempt,
  canStartAttempt,
  canSubmitAttempt,
  DEFAULT_SETTINGS,
  gradeCode,
  gradeQuiz,
  gradeSimulation,
  integritySignalsSchema,
  isCompiledLanguage,
  redactQuizResult,
  renderSimulationView,
  resumeView,
  shouldReveal,
  SimulationError,
  type AttemptVariant,
  type CodeKey,
  type CodeResult,
  type CodeRunResult,
  type CodeRunner,
  type CodeSpec,
  type PracticeKey,
  type PracticeSettings,
  type PracticeSpec,
  type PracticeView,
  type QuizKey,
  type QuizResult,
  type QuizVariant,
  type SimulationKey,
  type SimulationResult,
  type SimulationSpec,
  type SimulationState,
} from '@one/practice';
import type { Db } from '../client';
import type { Prisma } from '../generated/prisma/client';
import type { CourseReadModel } from '../read-models';

export type PracticeErrorCode =
  | 'not-found'
  | 'daily-limit'
  | 'cooldown'
  | 'already-submitted'
  | 'expired'
  | 'too-fast'
  | 'invalid'
  | 'rate-limited';

export class PracticeError extends Error {
  constructor(
    public readonly code: PracticeErrorCode,
    public readonly retryAt?: Date,
  ) {
    super(code);
  }
}

export type AttemptResult = QuizResult | CodeResult | SimulationResult;

export interface SubmitOutcome {
  attemptId: string;
  passed: boolean;
  score: number;
  result: AttemptResult;
  remainingToday: number;
  /** Concepto aprobado por primera vez en este envío. */
  firstPass: boolean;
  courseCompleted: boolean;
  /** Certificados ONE emitidos gracias a este envío. */
  certificates: Array<{ code: string; kind: 'PATH' | 'SPECIALIZATION' }>;
}

const json = (value: unknown) => value as Prisma.InputJsonValue;
const utcDay = (date: Date) => date.toISOString().slice(0, 10);
const DAY_MS = 86_400_000;

export interface LearningDeps {
  /** Runner aislado para los tests ocultos de código. */
  codeRunner: () => CodeRunner;
  /** Límite de envíos por usuario (anti fuerza bruta). */
  submitLimiter?: RateLimiter;
  /** Límite de «Probar» en el servidor (Rust, Go y C#): cada ejecución arranca una microVM. */
  runLimiter?: RateLimiter;
  /** Tras una aprobación: emite los certificados ONE ganados (rutas del curso y sus especializaciones). */
  issueCertificates?: (
    userId: string,
    courseId: string,
  ) => Promise<Array<{ code: string; kind: 'PATH' | 'SPECIALIZATION' }>>;
}

export function createLearning(db: Db, deps: LearningDeps) {
  async function loadPractice(conceptId: string, locale: Locale) {
    const practice = await db.practice.findUnique({
      where: { conceptId },
      select: {
        id: true,
        type: true,
        settings: true,
        conceptId: true,
        concept: { select: { courseId: true } },
        locales: { where: { locale } },
      },
    });
    const spec = practice?.locales[0]?.spec as PracticeSpec | undefined;
    if (!practice || !spec || !practice.concept) throw new PracticeError('not-found');
    const settings = {
      ...DEFAULT_SETTINGS[practice.type],
      ...(practice.settings as Partial<PracticeSettings>),
    };
    return {
      id: practice.id,
      type: practice.type,
      courseId: practice.concept.courseId,
      spec,
      settings,
    };
  }

  /** Única lectura de PracticeKey de toda la plataforma: el calificador. */
  async function loadKey(practiceId: string, locale: Locale): Promise<PracticeKey> {
    const row = await db.practiceKey.findUnique({
      where: { practiceId_locale: { practiceId, locale } },
      select: { key: true },
    });
    if (!row) throw new PracticeError('not-found');
    return row.key as unknown as PracticeKey;
  }

  async function history(userId: string, practiceId: string) {
    return db.attempt.findMany({
      where: { userId, practiceId, startedAt: { gt: new Date(Date.now() - DAY_MS) } },
      select: { startedAt: true, submittedAt: true, passed: true },
      orderBy: { startedAt: 'asc' },
    });
  }

  async function openAttempt(userId: string, attemptId: string) {
    const attempt = await db.attempt.findFirst({ where: { id: attemptId, userId } });
    if (!attempt) throw new PracticeError('not-found');
    return attempt;
  }

  async function guardSubmit(userId: string) {
    if (!deps.submitLimiter) return;
    const res = await deps.submitLimiter.limit(`submit:${userId}`);
    if (!res.success) throw new PracticeError('rate-limited', new Date(res.reset));
  }

  async function finalize(params: {
    userId: string;
    attempt: { id: string; conceptId: string; startedAt: Date; practiceId: string };
    courseId: string;
    settings: PracticeSettings;
    score: number;
    result: AttemptResult;
    integrity: Record<string, unknown>;
    variant?: AttemptVariant;
  }): Promise<SubmitOutcome> {
    const { userId, attempt, courseId, settings, score } = params;
    const passed = score >= settings.passThreshold - 1e-9;
    const now = new Date();

    const previous = await db.conceptProgress.findUnique({
      where: { userId_conceptId: { userId, conceptId: attempt.conceptId } },
    });
    const firstPass = passed && previous?.status !== 'PASSED';

    await db.$transaction(async (tx) => {
      await tx.attempt.update({
        where: { id: attempt.id },
        data: {
          status: 'SUBMITTED',
          submittedAt: now,
          score,
          passed,
          result: json(params.result),
          integrity: json(params.integrity),
          ...(params.variant ? { variant: json(params.variant) } : {}),
        },
      });
      await tx.conceptProgress.upsert({
        where: { userId_conceptId: { userId, conceptId: attempt.conceptId } },
        create: {
          userId,
          conceptId: attempt.conceptId,
          courseId,
          status: passed ? 'PASSED' : 'STARTED',
          bestScore: score,
          attempts: 1,
          passedAt: passed ? now : null,
        },
        update: {
          attempts: { increment: 1 },
          bestScore: Math.max(score, previous?.bestScore ?? 0),
          ...(firstPass ? { status: 'PASSED', passedAt: now } : {}),
        },
      });
      if (passed) {
        await tx.activityDay.upsert({
          where: { userId_day: { userId, day: utcDay(now) } },
          create: { userId, day: utcDay(now), practicesPassed: 1 },
          update: { practicesPassed: { increment: 1 } },
        });
      }
    });

    let courseCompleted = false;
    if (firstPass) {
      const [total, done] = await Promise.all([
        db.concept.count({ where: { courseId } }),
        db.conceptProgress.count({ where: { userId, courseId, status: 'PASSED' } }),
      ]);
      if (total > 0 && done >= total) {
        await db.enrollment.upsert({
          where: { userId_courseId: { userId, courseId } },
          create: { userId, courseId, completedAt: now },
          update: { completedAt: now },
        });
        courseCompleted = true;
      }
    }

    // Cualquier aprobación puede completar un requisito (días ONE, repaso de consolidación).
    // Un fallo al emitir nunca debe invalidar la calificación: se reintenta en la próxima visita a "Mi aprendizaje".
    let certificates: SubmitOutcome['certificates'] = [];
    if (passed && deps.issueCertificates) {
      certificates = await deps.issueCertificates(userId, courseId).catch(() => []);
    }

    const today = await history(userId, attempt.practiceId);
    const remainingToday = Math.max(0, settings.maxAttemptsPerDay - today.length);
    return {
      attemptId: attempt.id,
      passed,
      score,
      result: params.result,
      remainingToday,
      firstPass,
      courseCompleted,
      certificates,
    };
  }

  return {
    /** Estado de la práctica para el estudiante (sin secretos). */
    async status(userId: string, conceptId: string, locale: Locale) {
      const practice = await loadPractice(conceptId, locale);
      const [progress, past, open] = await Promise.all([
        db.conceptProgress.findUnique({
          where: { userId_conceptId: { userId, conceptId } },
          select: { status: true, bestScore: true, passedAt: true, attempts: true },
        }),
        history(userId, practice.id),
        db.attempt.findFirst({
          where: {
            userId,
            practiceId: practice.id,
            status: 'OPEN',
            startedAt: { gt: new Date(Date.now() - ATTEMPT_TTL_MS) },
          },
          orderBy: { startedAt: 'desc' },
          select: { id: true },
        }),
      ]);
      return {
        progress,
        openAttemptId: open?.id ?? null,
        attemptsToday: past.length,
        canStart: canStartAttempt(practice.settings, past),
      };
    },

    /** Inicia (o retoma) un intento. Reabrir NO genera una variante nueva: no se puede "barajar hasta que salga fácil". */
    async start(userId: string, conceptId: string, locale: Locale, channel = 'web') {
      const practice = await loadPractice(conceptId, locale);
      const open = await db.attempt.findFirst({
        where: {
          userId,
          practiceId: practice.id,
          status: 'OPEN',
          startedAt: { gt: new Date(Date.now() - ATTEMPT_TTL_MS) },
        },
        orderBy: { startedAt: 'desc' },
      });
      if (open) {
        const key = await loadKey(practice.id, open.locale);
        const spec =
          open.locale === locale
            ? practice.spec
            : (await loadPractice(conceptId, open.locale)).spec;
        return {
          attemptId: open.id,
          startedAt: open.startedAt.toISOString(),
          view: resumeView(
            spec,
            key,
            open.variant as unknown as AttemptVariant,
            open.locale,
          ) as PracticeView,
          resumed: true,
        };
      }

      const decision = canStartAttempt(practice.settings, await history(userId, practice.id));
      if (!decision.ok) throw new PracticeError(decision.reason, decision.retryAt);

      // Expira intentos abiertos viejos para que no cuenten como abiertos.
      await db.attempt.updateMany({
        where: { userId, practiceId: practice.id, status: 'OPEN' },
        data: { status: 'EXPIRED' },
      });

      const seed = randomBytes(16).toString('hex');
      const key = await loadKey(practice.id, locale);
      const { variant, view } = beginAttempt(practice.spec, key, seed, locale);
      const attempt = await db.attempt.create({
        data: {
          userId,
          practiceId: practice.id,
          conceptId,
          locale,
          seed,
          variant: json(variant),
          channel,
        },
        select: { id: true, startedAt: true },
      });
      await db.enrollment.upsert({
        where: { userId_courseId: { userId, courseId: practice.courseId } },
        create: { userId, courseId: practice.courseId },
        update: {},
      });
      return {
        attemptId: attempt.id,
        startedAt: attempt.startedAt.toISOString(),
        view,
        resumed: false,
      };
    },

    async submitQuiz(
      userId: string,
      attemptId: string,
      responses: Record<string, unknown>,
      rawSignals?: unknown,
    ): Promise<SubmitOutcome> {
      await guardSubmit(userId);
      const attempt = await openAttempt(userId, attemptId);
      const practice = await loadPractice(attempt.conceptId, attempt.locale);
      if (practice.type !== 'QUIZ') throw new PracticeError('invalid');
      const decision = canSubmitAttempt(practice.settings, attempt);
      if (!decision.ok) throw new PracticeError(decision.reason, decision.retryAt);

      const key = (await loadKey(practice.id, attempt.locale)) as QuizKey;
      const variant = attempt.variant as unknown as QuizVariant;
      const graded = gradeQuiz(key, variant, responses ?? {});
      const signals = integritySignalsSchema.catch({}).parse(rawSignals ?? {});
      const elapsedMs = Date.now() - attempt.startedAt.getTime();
      const flags = assessIntegrity({
        type: 'QUIZ',
        signals,
        elapsedMs,
        itemCount: variant.items.length,
      });

      const outcome = await finalize({
        userId,
        attempt,
        courseId: practice.courseId,
        settings: practice.settings,
        score: graded.score,
        result: graded,
        integrity: { signals, flags, elapsedMs },
      });
      const reveal = shouldReveal(practice.settings, outcome.passed, outcome.remainingToday);
      return { ...outcome, result: redactQuizResult(graded, reveal) };
    },

    async submitCode(
      userId: string,
      attemptId: string,
      code: string,
      rawSignals?: unknown,
    ): Promise<SubmitOutcome> {
      await guardSubmit(userId);
      if (typeof code !== 'string' || code.length > 20_000) throw new PracticeError('invalid');
      const attempt = await openAttempt(userId, attemptId);
      const practice = await loadPractice(attempt.conceptId, attempt.locale);
      if (practice.type !== 'CODE') throw new PracticeError('invalid');
      const decision = canSubmitAttempt(practice.settings, attempt);
      if (!decision.ok) throw new PracticeError(decision.reason, decision.retryAt);

      const key = (await loadKey(practice.id, attempt.locale)) as CodeKey;
      const result = await gradeCode({
        spec: practice.spec as CodeSpec,
        key,
        seed: attempt.seed,
        code,
        runner: deps.codeRunner(),
      });
      const signals = integritySignalsSchema.catch({}).parse(rawSignals ?? {});
      const elapsedMs = Date.now() - attempt.startedAt.getTime();
      const flags = assessIntegrity({ type: 'CODE', signals, elapsedMs, codeLength: code.length });

      return finalize({
        userId,
        attempt,
        courseId: practice.courseId,
        settings: practice.settings,
        score: result.score,
        result,
        integrity: { signals, flags, elapsedMs, codeLength: code.length },
      });
    },

    /**
     * «Probar» los tests visibles en el servidor. Solo para Rust, Go y C#, que no se pueden ejecutar
     * en el navegador (JavaScript, Python y SQL se prueban allí). No califica ni consume el intento:
     * los tests visibles ya son públicos y aquí nunca se usan la clave ni los tests ocultos.
     */
    async runVisibleCode(userId: string, attemptId: string, code: string): Promise<CodeRunResult> {
      if (deps.runLimiter) {
        const res = await deps.runLimiter.limit(`run:${userId}`);
        if (!res.success) throw new PracticeError('rate-limited', new Date(res.reset));
      }
      if (typeof code !== 'string' || code.length > 20_000) throw new PracticeError('invalid');
      const attempt = await openAttempt(userId, attemptId);
      if (attempt.submittedAt) throw new PracticeError('invalid');
      const practice = await loadPractice(attempt.conceptId, attempt.locale);
      if (practice.type !== 'CODE') throw new PracticeError('invalid');
      const spec = practice.spec as CodeSpec;
      if (!isCompiledLanguage(spec.language)) throw new PracticeError('invalid');
      return deps.codeRunner().run({
        language: spec.language,
        code,
        entry: spec.entry,
        timeoutMs: spec.timeoutMs,
        signature: spec.signature,
        cases: spec.visibleTests.map((t) => ({ args: t.args })),
      });
    },

    /** Avanza la simulación un paso. El servidor valida que la opción pertenezca al nodo actual. */
    async chooseSimulation(
      userId: string,
      attemptId: string,
      choiceId: string,
      rawSignals?: unknown,
    ) {
      await guardSubmit(userId);
      const attempt = await openAttempt(userId, attemptId);
      const practice = await loadPractice(attempt.conceptId, attempt.locale);
      if (practice.type !== 'SIMULATION') throw new PracticeError('invalid');
      const decision = canSubmitAttempt({ ...practice.settings, minTimeSec: 0 }, attempt);
      if (!decision.ok) throw new PracticeError(decision.reason, decision.retryAt);

      const key = (await loadKey(practice.id, attempt.locale)) as SimulationKey;
      const spec = practice.spec as SimulationSpec;
      let next: { state: SimulationState; consequence?: string };
      try {
        next = advanceSimulation(
          key,
          attempt.variant as unknown as SimulationState,
          String(choiceId),
        );
      } catch (error) {
        if (error instanceof SimulationError) throw new PracticeError('invalid');
        throw error;
      }

      if (!next.state.finished) {
        await db.attempt.update({ where: { id: attempt.id }, data: { variant: json(next.state) } });
        return {
          finished: false as const,
          view: renderSimulationView(spec, key, next.state, next.consequence),
        };
      }

      const result = gradeSimulation(spec, key, next.state);
      const signals = integritySignalsSchema.catch({}).parse(rawSignals ?? {});
      const elapsedMs = Date.now() - attempt.startedAt.getTime();
      const outcome = await finalize({
        userId,
        attempt,
        courseId: practice.courseId,
        settings: practice.settings,
        score: result.score,
        result,
        integrity: {
          signals,
          flags: assessIntegrity({ type: 'SIMULATION', signals, elapsedMs }),
          elapsedMs,
        },
        variant: next.state,
      });
      return {
        finished: true as const,
        view: renderSimulationView(spec, key, next.state, next.consequence),
        outcome,
      };
    },

    /** Progreso del estudiante en un curso (para el riel O·N·E). */
    async courseProgress(userId: string, courseId: string) {
      const [rows, enrollment] = await Promise.all([
        db.conceptProgress.findMany({
          where: { userId, courseId },
          select: { conceptId: true, status: true, bestScore: true },
        }),
        db.enrollment.findUnique({
          where: { userId_courseId: { userId, courseId } },
          select: { startedAt: true, completedAt: true },
        }),
      ]);
      return {
        concepts: Object.fromEntries(
          rows.map((r) => [r.conceptId, { status: r.status, bestScore: r.bestScore }]),
        ),
        startedAt: enrollment?.startedAt.toISOString() ?? null,
        completedAt: enrollment?.completedAt?.toISOString() ?? null,
      };
    },

    /** "Días ONE": racha de días consecutivos con al menos una práctica aprobada. */
    async streak(userId: string, now = new Date()) {
      const days = await db.activityDay.findMany({
        where: { userId },
        orderBy: { day: 'desc' },
        take: 400,
        select: { day: true },
      });
      const set = new Set(days.map((d) => d.day));
      let cursor = set.has(utcDay(now)) ? now : new Date(now.getTime() - DAY_MS);
      let current = 0;
      while (set.has(utcDay(cursor))) {
        current++;
        cursor = new Date(cursor.getTime() - DAY_MS);
      }
      return { current, totalDays: days.length, today: set.has(utcDay(now)) };
    },

    async myLearning(userId: string, locale: Locale) {
      const enrollments = await db.enrollment.findMany({
        where: { userId },
        orderBy: { startedAt: 'desc' },
      });
      const courseIds = enrollments.map((e) => e.courseId);
      const [courses, progress] = await Promise.all([
        db.publishedCourse.findMany({
          where: { locale, courseId: { in: courseIds } },
          select: { courseId: true, data: true },
        }),
        db.conceptProgress.groupBy({
          by: ['courseId'],
          where: { userId, courseId: { in: courseIds }, status: 'PASSED' },
          _count: { _all: true },
        }),
      ]);
      const passedBy = new Map(progress.map((p) => [p.courseId, p._count._all]));
      const dataBy = new Map(
        courses.map((c) => [c.courseId, c.data as unknown as CourseReadModel]),
      );
      return enrollments.flatMap((e) => {
        const course = dataBy.get(e.courseId);
        if (!course) return [];
        return [
          {
            course,
            passed: passedBy.get(e.courseId) ?? 0,
            total: course.concepts.length,
            startedAt: e.startedAt.toISOString(),
            completedAt: e.completedAt?.toISOString() ?? null,
          },
        ];
      });
    },
  };
}

export type Learning = ReturnType<typeof createLearning>;
