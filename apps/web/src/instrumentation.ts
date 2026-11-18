import type { Instrumentation } from 'next';

/** Se ejecuta una vez al arrancar cada instancia del servidor. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.VERCEL_ENV !== 'production') return;
  const { checkProductionEnv } = await import('./lib/env-check');
  const { errors, warnings } = checkProductionEnv();
  for (const warning of warnings) console.warn(`[config] ${warning}`);
  if (errors.length) {
    throw new Error(`Configuración de producción incompleta:\n- ${errors.join('\n- ')}`);
  }
}

const header = (headers: Record<string, string | string[] | undefined>, name: string) => {
  const value = headers[name];
  return Array.isArray(value) ? value[0] : value;
};

/**
 * Todo error no controlado del servidor (render, rutas, server actions, proxy) llega a MCLog.
 * El `digest` es el mismo «ref» que ve el usuario en la página de error: así se cruzan.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { getMCLog } = await import('./lib/mclog');
  const mclog = getMCLog();
  if (!mclog) return;
  const traceparent = header(request.headers, 'traceparent');
  await mclog.captureException(error, {
    service: `web:${context.routeType}`,
    traceId: traceparent?.split('-')[1] ?? header(request.headers, 'x-vercel-id'),
    metadata: {
      // Solo la ruta, sin query string (podría llevar datos personales).
      path: request.path.split('?')[0],
      method: request.method,
      route: context.routePath,
      routeType: context.routeType,
      renderSource: 'renderSource' in context ? context.renderSource : undefined,
      digest: (error as { digest?: string } | null)?.digest,
      requestId: header(request.headers, 'x-vercel-id'),
    },
  });
};
