import { timingSafeEqual } from 'node:crypto';
import { findDueConsolidationReminders, getDb, recordReminderSent } from '@one/db';
import { consolidationReminderEmail, sendEmail } from '@/lib/email';
import { getEmailTransport } from '@/lib/env-check';
import { reportError, reportInfo } from '@/lib/mclog';
import { routes } from '@/lib/routes';
import { absolute } from '@/lib/site';

function isAuthorizedCron(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const provided = Buffer.from(header);
  const expected = Buffer.from(`Bearer ${secret}`);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

/**
 * Cron diario de retención y certificación ONE:
 * Envía recordatorios idempotentes de repaso espaciado (7 días) a estudiantes que
 * ya pueden consolidar una ruta hacia su Certificado de Especialización (`ONE-E-…`).
 */
export async function GET(request: Request) {
  if (!isAuthorizedCron(request.headers.get('authorization'))) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  if (process.env.VERCEL_ENV === 'production' && !getEmailTransport()) {
    return Response.json({ skipped: true, reason: 'no-email-transport' });
  }

  const db = getDb();
  const due = await findDueConsolidationReminders(db);
  let sent = 0;
  let failed = 0;

  for (const item of due) {
    try {
      const email = consolidationReminderEmail({
        locale: item.locale,
        name: item.name,
        pathTitle: item.pathTitle,
        specializationTitle: item.specializationTitle,
        url: absolute(routes.path(item.locale, item.pathSlug)),
        preferencesUrl: absolute(routes.learning(item.locale)),
      });
      await sendEmail({ to: item.email, ...email });
      await recordReminderSent(db, {
        userId: item.userId,
        kind: 'CONSOLIDATION_7D',
        refKey: item.refKey,
      });
      sent += 1;
    } catch (error) {
      failed += 1;
      await reportError(error, { service: 'cron:reminders', refKey: item.refKey });
    }
  }

  await reportInfo('Recordatorios ONE 7d procesados', {
    service: 'cron:reminders',
    due: due.length,
    sent,
    failed,
  });
  return Response.json({ due: due.length, sent, failed });
}
