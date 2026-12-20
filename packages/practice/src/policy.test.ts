import { describe, expect, it } from 'vitest';
import { assessIntegrity, canStartAttempt, canSubmitAttempt, shouldReveal } from './policy';
import { DEFAULT_SETTINGS } from './practice';

const now = new Date('2026-10-15T12:00:00Z');
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000);
const settings = DEFAULT_SETTINGS.QUIZ;

describe('policy', () => {
  it('limita los intentos por día (ventana de 24 h)', () => {
    const history = Array.from({ length: 5 }, (_, i) => ({
      startedAt: minutesAgo(60 * (i + 1)),
      submittedAt: minutesAgo(60 * (i + 1) - 5),
      passed: true,
    }));
    const decision = canStartAttempt(settings, history, now);
    expect(decision).toMatchObject({ ok: false, reason: 'daily-limit' });
    expect(decision.ok === false && decision.retryAt.toISOString()).toBe(
      '2026-10-16T07:00:00.000Z',
    );
  });

  it('impone espera tras un intento fallido', () => {
    const decision = canStartAttempt(
      settings,
      [{ startedAt: minutesAgo(2), submittedAt: new Date(now.getTime() - 10_000), passed: false }],
      now,
    );
    expect(decision).toMatchObject({ ok: false, reason: 'cooldown' });
  });

  it('permite empezar e informa cuántos intentos quedan hoy', () => {
    expect(canStartAttempt(settings, [], now)).toEqual({ ok: true, remainingToday: 4 });
  });

  it('rechaza envíos repetidos, caducados o demasiado rápidos', () => {
    const strict = { ...settings, minTimeSec: 60 };
    expect(
      canSubmitAttempt(
        strict,
        { startedAt: minutesAgo(5), submittedAt: minutesAgo(1), passed: true },
        now,
      ),
    ).toMatchObject({ reason: 'already-submitted' });
    expect(
      canSubmitAttempt(
        strict,
        { startedAt: minutesAgo(200), submittedAt: null, passed: null },
        now,
      ),
    ).toMatchObject({ reason: 'expired' });
    expect(
      canSubmitAttempt(
        strict,
        { startedAt: new Date(now.getTime() - 20_000), submittedAt: null, passed: null },
        now,
      ),
    ).toMatchObject({ reason: 'too-fast' });
    expect(
      canSubmitAttempt(strict, { startedAt: minutesAgo(2), submittedAt: null, passed: null }, now),
    ).toEqual({ ok: true });
  });

  it('revela respuestas solo al aprobar o al agotar intentos', () => {
    expect(shouldReveal(settings, false, 3)).toBe(false);
    expect(shouldReveal(settings, true, 3)).toBe(true);
    expect(shouldReveal(settings, false, 0)).toBe(true);
  });

  it('marca patrones sospechosos sin bloquear', () => {
    expect(
      assessIntegrity({
        type: 'CODE',
        elapsedMs: 5_000,
        codeLength: 200,
        signals: { pastedChars: 190, keystrokes: 2, blurCount: 6 },
      }),
    ).toEqual(['fast-submit', 'frequent-blur', 'heavy-paste', 'no-typing']);
    expect(
      assessIntegrity({ type: 'QUIZ', itemCount: 4, elapsedMs: 120_000, signals: {} }),
    ).toEqual([]);
  });
});
