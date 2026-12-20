import { z } from 'zod';
import type { PracticeType } from '@one/core';
import type { PracticeSettings } from './practice';

/**
 * Reglas de intentos. Todas se evalúan en el servidor con la hora del servidor.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
/** Un intento abierto caduca: evita "abrir y consultar" durante horas. */
export const ATTEMPT_TTL_MS = 3 * 60 * 60 * 1000;

export interface AttemptRecord {
  startedAt: Date;
  submittedAt: Date | null;
  passed: boolean | null;
}

export type StartDecision =
  | { ok: true; remainingToday: number }
  | { ok: false; reason: 'daily-limit' | 'cooldown'; retryAt: Date };

export function canStartAttempt(
  settings: PracticeSettings,
  history: AttemptRecord[],
  now = new Date(),
): StartDecision {
  const windowStart = now.getTime() - DAY_MS;
  const today = history
    .filter((a) => a.startedAt.getTime() > windowStart)
    .sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());

  if (today.length >= settings.maxAttemptsPerDay) {
    return {
      ok: false,
      reason: 'daily-limit',
      retryAt: new Date(today[0]!.startedAt.getTime() + DAY_MS),
    };
  }

  const lastFailed = history
    .filter((a) => a.submittedAt && a.passed === false)
    .sort((a, b) => b.submittedAt!.getTime() - a.submittedAt!.getTime())[0];
  if (lastFailed && settings.cooldownSec > 0) {
    const until = lastFailed.submittedAt!.getTime() + settings.cooldownSec * 1000;
    if (until > now.getTime()) return { ok: false, reason: 'cooldown', retryAt: new Date(until) };
  }

  return { ok: true, remainingToday: settings.maxAttemptsPerDay - today.length - 1 };
}

export type SubmitDecision =
  | { ok: true }
  | { ok: false; reason: 'already-submitted' | 'expired' | 'too-fast'; retryAt?: Date };

export function canSubmitAttempt(
  settings: PracticeSettings,
  attempt: AttemptRecord,
  now = new Date(),
): SubmitDecision {
  if (attempt.submittedAt) return { ok: false, reason: 'already-submitted' };
  const elapsed = now.getTime() - attempt.startedAt.getTime();
  if (elapsed > ATTEMPT_TTL_MS) return { ok: false, reason: 'expired' };
  const minMs = settings.minTimeSec * 1000;
  if (minMs > 0 && elapsed < minMs) {
    return {
      ok: false,
      reason: 'too-fast',
      retryAt: new Date(attempt.startedAt.getTime() + minMs),
    };
  }
  return { ok: true };
}

/** El resultado (y la respuesta correcta) solo se revela según la política. */
export function shouldReveal(
  settings: PracticeSettings,
  passed: boolean,
  attemptsLeftToday: number,
): boolean {
  if (settings.revealAnswers === 'always') return true;
  if (settings.revealAnswers === 'never') return false;
  return passed || attemptsLeftToday <= 0;
}

// ─── Señales de integridad (no invasivas) ────────────────────────────────

export const integritySignalsSchema = z
  .object({
    pasteCount: z.number().int().min(0).max(10_000),
    pastedChars: z.number().int().min(0).max(1_000_000),
    blurCount: z.number().int().min(0).max(10_000),
    keystrokes: z.number().int().min(0).max(1_000_000),
    activeMs: z.number().int().min(0).max(ATTEMPT_TTL_MS),
  })
  .partial();

export type IntegritySignals = z.infer<typeof integritySignalsSchema>;

export type IntegrityFlag = 'fast-submit' | 'heavy-paste' | 'frequent-blur' | 'no-typing';

/**
 * Marca patrones sospechosos para reporte (no castiga automáticamente).
 * El tiempo transcurrido lo mide el servidor, no el cliente.
 */
export function assessIntegrity(params: {
  type: PracticeType;
  signals: IntegritySignals;
  elapsedMs: number;
  itemCount?: number;
  codeLength?: number;
}): IntegrityFlag[] {
  const { type, signals, elapsedMs } = params;
  const flags: IntegrityFlag[] = [];
  const expectedMinMs =
    type === 'QUIZ' ? (params.itemCount ?? 1) * 6_000 : type === 'CODE' ? 30_000 : 10_000;
  if (elapsedMs < expectedMinMs) flags.push('fast-submit');
  if ((signals.blurCount ?? 0) >= 5) flags.push('frequent-blur');
  if (type === 'CODE' && (params.codeLength ?? 0) > 40) {
    if ((signals.pastedChars ?? 0) > 0.6 * (params.codeLength ?? 0)) flags.push('heavy-paste');
    if ((signals.keystrokes ?? 0) < 10) flags.push('no-typing');
  }
  return flags;
}
