import { timingSafeEqual } from 'node:crypto';
import { getDb, runMaintenance } from '@one/db';
import { reportInfo } from '@/lib/mclog';

function isAuthorizedCron(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const provided = Buffer.from(header);
  const expected = Buffer.from(`Bearer ${secret}`);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

/** Limpieza diaria (Vercel Cron, ver vercel.json). Vercel envía `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request) {
  if (!isAuthorizedCron(request.headers.get('authorization')))
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  const result = await runMaintenance(getDb());
  await reportInfo('Limpieza diaria completada', { service: 'cron', ...result });
  return Response.json(result);
}
