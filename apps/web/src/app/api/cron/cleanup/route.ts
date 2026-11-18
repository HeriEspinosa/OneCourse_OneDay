import { getDb, runMaintenance } from '@one/db';
import { reportInfo } from '@/lib/mclog';

/** Limpieza diaria (Vercel Cron, ver vercel.json). Vercel envía `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const result = await runMaintenance(getDb());
  await reportInfo('Limpieza diaria completada', { service: 'cron', ...result });
  return Response.json(result);
}
