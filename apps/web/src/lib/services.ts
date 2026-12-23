import 'server-only';
import { createMemoryRateLimiter, type RateLimiter } from '@one/core';
import { createApiKeys, createCertificates, createLearning, getDb } from '@one/db';
import type { CodeRunner } from '@one/practice';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { reportWarning } from './mclog';

/**
 * Composición de servicios (adaptadores concretos de los puertos del dominio).
 */

let redis: Redis | null | undefined;
function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  redis =
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
      ? new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        })
      : null;
  return redis;
}

const limiters = new Map<string, RateLimiter>();
let lastRedisWarning = 0;

/** Limitador de ventana deslizante (Upstash) con respaldo en memoria si Redis no está configurado. */
export function rateLimiter(name: string, max: number, windowSec: number): RateLimiter {
  const key = `${name}:${max}:${windowSec}`;
  const existing = limiters.get(key);
  if (existing) return existing;
  const client = getRedis();
  const memory = createMemoryRateLimiter(max, windowSec * 1000);
  const rl = client
    ? new Ratelimit({
        redis: client,
        limiter: Ratelimit.slidingWindow(max, `${windowSec} s`),
        prefix: `one:${name}`,
      })
    : null;
  const limiter: RateLimiter = rl
    ? {
        async limit(id) {
          try {
            const res = await rl.limit(id);
            return {
              success: res.success,
              limit: res.limit,
              remaining: res.remaining,
              reset: res.reset,
            };
          } catch (error) {
            // Si Redis no responde, no tumbamos la plataforma: degradamos a memoria (y avisamos, como mucho 1 vez/min).
            if (Date.now() - lastRedisWarning > 60_000) {
              lastRedisWarning = Date.now();
              void reportWarning('Upstash Redis no responde: límites de uso degradados a memoria', {
                service: 'rate-limit',
                limiter: name,
                error: (error as Error).message,
              });
            }
            return memory.limit(id);
          }
        },
      }
    : memory;
  limiters.set(key, limiter);
  return limiter;
}

let runner: CodeRunner | undefined;

/** Runner de código: microVM aislada en producción, proceso local solo en desarrollo. */
export async function getCodeRunner(): Promise<CodeRunner> {
  if (runner) return runner;
  if (process.env.CODE_RUNNER === 'local-unsafe') {
    if (process.env.VERCEL_ENV === 'production')
      throw new Error('CODE_RUNNER=local-unsafe no está permitido en producción');
    const { createLocalRunner } = await import('@one/practice/runners/local');
    runner = createLocalRunner();
  } else {
    const { createVercelSandboxRunner } = await import('@one/practice/runners/vercel-sandbox');
    runner = createVercelSandboxRunner({
      compiledImage: process.env.SANDBOX_IMAGE_COMPILED?.trim() || undefined,
    });
  }
  return runner;
}

let learning: ReturnType<typeof createLearning> | undefined;
let lazyRunner: CodeRunner | undefined;

export async function getLearning() {
  lazyRunner ??= await getCodeRunner();
  learning ??= createLearning(getDb(), {
    codeRunner: () => lazyRunner!,
    submitLimiter: rateLimiter('submit', 20, 60),
    // «Probar» Rust, Go y C# arranca una microVM por ejecución: límite más estricto que los envíos.
    runLimiter: rateLimiter('run-code', 10, 60),
    issueCertificates: async (userId, courseId) => {
      const issued = await getCertificates().issueEligible(userId, { courseId });
      return issued.map(({ code, kind }) => ({ code, kind }));
    },
  });
  return learning;
}

export function getCertificates() {
  return createCertificates(getDb());
}

export function getApiKeys() {
  return createApiKeys(getDb());
}
