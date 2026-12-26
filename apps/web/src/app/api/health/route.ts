import { connection } from 'next/server';

/**
 * Chequeo ligero (liveness): ¿responde la aplicación?
 * No consulta PostgreSQL ni Redis, así que un monitor externo puede llamarlo con frecuencia
 * sin mantener despierta la base de datos ni gastar su cuota. Un 200 aquí NO garantiza que las
 * dependencias funcionen: eso lo comprueba el chequeo completo, `/api/health/ready`.
 */
export async function GET() {
  // Sin esto, Next.js prerenderizaría la respuesta en el build y siempre diría «ok».
  await connection();
  return Response.json(
    { status: 'ok', timestamp: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  );
}
