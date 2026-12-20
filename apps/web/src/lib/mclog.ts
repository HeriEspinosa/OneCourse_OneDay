import 'server-only';
import {
  createMCLogClient,
  type MCLogClient,
  type MCLogEnvironment,
} from '@multicomputos-srl/mclog';

/**
 * Seguimiento de errores y logs con MCLog (servicio de logs centralizados).
 * Sin MCLOG_URL + MCLOG_API_KEY no hace nada: en local y en CI no se envía nada.
 * El cliente nunca lanza ni rompe la petición si MCLog no responde.
 *
 * Nunca se envían datos personales (correo, IP, cookies, query string): solo
 * rutas, identificadores internos y el detalle técnico del error.
 */

let client: MCLogClient | null | undefined;
let warned = false;

const environment = (): MCLogEnvironment =>
  process.env.VERCEL_ENV === 'production'
    ? 'production'
    : process.env.VERCEL_ENV === 'preview'
      ? 'staging'
      : 'development';

export function getMCLog(): MCLogClient | null {
  if (client !== undefined) return client;
  const baseUrl = process.env.MCLOG_URL;
  const apiKey = process.env.MCLOG_API_KEY;
  client =
    baseUrl && apiKey
      ? createMCLogClient({
          baseUrl,
          apiKey,
          application: 'onecourse-oneday',
          environment: environment(),
          service: 'web',
          host: process.env.VERCEL_REGION,
          // Commit desplegado: MCLog indica qué versión estrenó cada fallo.
          release: process.env.MCLOG_RELEASE ?? process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7),
          // En funciones serverless no se puede esperar mucho: un intento corto y un reintento.
          timeoutMs: 2500,
          maxRetries: 1,
          onError: (error) => {
            if (warned) return;
            warned = true;
            console.warn('[mclog] no disponible:', error.message);
          },
        })
      : null;
  return client;
}

/** Excepción capturada en un `catch` que no rompe el flujo (correo, IndexNow, Redis…). */
export async function reportError(
  error: unknown,
  metadata: Record<string, unknown> & { service?: string } = {},
) {
  const { service, ...rest } = metadata;
  console.error(error);
  await getMCLog()?.captureException(error, { service, metadata: rest });
}

/** Aviso operativo (degradación, configuración incompleta…). */
export async function reportWarning(
  message: string,
  metadata: Record<string, unknown> & { service?: string } = {},
) {
  const { service, ...rest } = metadata;
  console.warn(`[warn] ${message}`, rest);
  await getMCLog()?.send({ level: 'warn', message, service, metadata: rest });
}

/** Evento informativo relevante (tareas programadas, publicaciones…). */
export async function reportInfo(
  message: string,
  metadata: Record<string, unknown> & { service?: string } = {},
) {
  const { service, ...rest } = metadata;
  await getMCLog()?.send({ level: 'info', message, service, metadata: rest });
}
