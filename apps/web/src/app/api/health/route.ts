import { getDb } from '@one/db';
import { Redis } from '@upstash/redis';

/**
 * Endpoint de salud del servicio para monitoreo externo (UptimeRobot, Better Stack, Vercel).
 * Comprueba la conexión a PostgreSQL y, si está configurado, el ping de Upstash Redis.
 * No expone secretos ni detalles internos de error.
 */
export async function GET() {
  const started = Date.now();
  let dbStatus: 'ok' | 'error' = 'ok';
  let redisStatus: 'ok' | 'degraded' | 'unconfigured' = 'unconfigured';

  try {
    await getDb().$queryRaw`SELECT 1`;
  } catch {
    dbStatus = 'error';
  }

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (redisUrl && redisToken) {
    try {
      const redis = new Redis({ url: redisUrl, token: redisToken });
      await redis.ping();
      redisStatus = 'ok';
    } catch {
      redisStatus = 'degraded';
    }
  }

  const healthy = dbStatus === 'ok';
  return Response.json(
    {
      status: healthy ? (redisStatus === 'degraded' ? 'degraded' : 'ok') : 'error',
      checks: { db: dbStatus, redis: redisStatus },
      latencyMs: Date.now() - started,
      timestamp: new Date().toISOString(),
    },
    {
      status: healthy ? 200 : 503,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    },
  );
}
