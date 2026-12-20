import { z } from 'zod';
import { getMCLog } from '@/lib/mclog';
import { rateLimiter } from '@/lib/services';

/**
 * Errores del navegador → MCLog. La API key de MCLog nunca viaja al cliente: el navegador
 * informa aquí y el servidor reenvía. Limitado por IP y sin datos personales.
 */
const report = z.object({
  kind: z.enum(['boundary', 'global', 'unhandledrejection', 'error']),
  message: z.string().max(2000),
  name: z.string().max(200).optional(),
  stack: z.string().max(20_000).optional(),
  digest: z.string().max(100).optional(),
  path: z.string().max(500),
});

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 32_000) return new Response(null, { status: 413 });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!(await rateLimiter('client-log', 20, 60).limit(ip)).success)
    return new Response(null, { status: 429 });

  let parsed: z.infer<typeof report>;
  try {
    parsed = report.parse(JSON.parse(body));
  } catch {
    return new Response(null, { status: 400 });
  }
  const mclog = getMCLog();
  if (mclog) {
    await mclog.captureException(
      { name: parsed.name ?? 'Error', message: parsed.message, stack: parsed.stack },
      {
        service: `browser:${parsed.kind}`,
        metadata: {
          // Solo la ruta: la query string puede llevar datos personales.
          path: parsed.path.split('?')[0],
          digest: parsed.digest,
          userAgent: request.headers.get('user-agent')?.slice(0, 300),
        },
      },
    );
  }
  return new Response(null, { status: 204 });
}
