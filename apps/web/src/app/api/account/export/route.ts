import { exportUserData, getDb } from '@one/db';
import { getSessionUser } from '@/lib/session';

/** Descarga de datos personales (RGPD art. 15 y 20): un JSON con todo lo que guardamos de la persona. */
export async function GET() {
  const user = await getSessionUser({ fresh: true });
  if (!user) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const data = await exportUserData(getDb(), user.id);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="onecourse-mis-datos-${new Date().toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
