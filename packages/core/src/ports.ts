/** Puertos de infraestructura que el dominio necesita (implementados en adaptadores). */

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  /** Epoch ms en que se libera la ventana. */
  reset: number;
}

export interface RateLimiter {
  limit(key: string): Promise<RateLimitResult>;
}

/** Limitador en memoria (desarrollo y tests). Ventana fija. */
export function createMemoryRateLimiter(max: number, windowMs: number): RateLimiter {
  const hits = new Map<string, { count: number; reset: number }>();
  return {
    async limit(key) {
      const now = Date.now();
      const entry = hits.get(key);
      if (!entry || entry.reset <= now) {
        const reset = now + windowMs;
        hits.set(key, { count: 1, reset });
        return { success: true, limit: max, remaining: max - 1, reset };
      }
      entry.count += 1;
      return {
        success: entry.count <= max,
        limit: max,
        remaining: Math.max(0, max - entry.count),
        reset: entry.reset,
      };
    },
  };
}
