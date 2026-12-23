'use server';

import { isLocale, type Locale } from '@one/core';
import { PracticeError } from '@one/db';
import { getLearning } from '@/lib/services';
import { getSessionUser } from '@/lib/session';

/**
 * Server Actions de la Ejecución (E). Todas validan la sesión en el servidor y
 * devuelven únicamente vistas públicas y resultados (ya redactados según la política).
 */

export type ActionError = { error: string; retryAt?: string };
type Result<T> = ({ ok: true } & T) | ({ ok: false } & ActionError);

async function run<T>(fn: (userId: string) => Promise<T>): Promise<Result<T>> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: 'unauthorized' };
  try {
    return { ok: true, ...(await fn(user.id)) };
  } catch (error) {
    if (error instanceof PracticeError)
      return { ok: false, error: error.code, retryAt: error.retryAt?.toISOString() };
    console.error('[practice]', error);
    return { ok: false, error: 'server' };
  }
}

const loc = (value: string): Locale => (isLocale(value) ? value : 'es');

export async function practiceStatus(conceptId: string, locale: string) {
  return run(async (userId) => {
    const learning = await getLearning();
    const status = await learning.status(userId, conceptId, loc(locale));
    return {
      progress: status.progress
        ? { status: status.progress.status, bestScore: status.progress.bestScore }
        : null,
      openAttemptId: status.openAttemptId,
      attemptsToday: status.attemptsToday,
      canStart: status.canStart.ok
        ? { ok: true as const, remainingToday: status.canStart.remainingToday }
        : {
            ok: false as const,
            reason: status.canStart.reason,
            retryAt: status.canStart.retryAt.toISOString(),
          },
    };
  });
}

export async function startPractice(conceptId: string, locale: string) {
  return run(async (userId) => (await getLearning()).start(userId, conceptId, loc(locale), 'web'));
}

export async function submitQuiz(
  attemptId: string,
  responses: Record<string, unknown>,
  signals: unknown,
) {
  return run(async (userId) => ({
    outcome: await (await getLearning()).submitQuiz(userId, attemptId, responses, signals),
  }));
}

export async function submitCode(attemptId: string, code: string, signals: unknown) {
  return run(async (userId) => ({
    outcome: await (await getLearning()).submitCode(userId, attemptId, code, signals),
  }));
}

/** «Probar» en el servidor los tests visibles de Rust, Go y C# (no califica ni consume el intento). */
export async function runCode(attemptId: string, code: string) {
  return run(async (userId) => ({
    run: await (await getLearning()).runVisibleCode(userId, attemptId, code),
  }));
}

export async function chooseOption(attemptId: string, choiceId: string, signals: unknown) {
  return run(async (userId) =>
    (await getLearning()).chooseSimulation(userId, attemptId, choiceId, signals),
  );
}

export async function courseProgress(courseId: string) {
  return run(async (userId) => (await getLearning()).courseProgress(userId, courseId));
}
