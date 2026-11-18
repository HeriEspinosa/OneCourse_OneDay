'use server';

import { getDb } from '@one/db';
import { getCertificates } from '@/lib/services';
import { getSessionUser } from '@/lib/session';

/**
 * Emite los certificados ONE que el estudiante ya ganó (idempotente).
 * Normalmente se emiten solos al aprobar; esto cubre a quien terminó antes de existir la certificación
 * o a quien acaba de poner su nombre.
 */
export async function claimMyCertificates(): Promise<
  | { ok: true; issued: Array<{ code: string; kind: 'PATH' | 'SPECIALIZATION' }> }
  | { ok: false; error: 'unauthorized' }
> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };
  const issued = await getCertificates().issueEligible(user.id);
  return { ok: true, issued: issued.map(({ code, kind }) => ({ code, kind })) };
}

/** Nombre que aparecerá en los certificados (es público: se valida y se limpia). */
export async function setCertificateName(
  raw: string,
): Promise<{ ok: true } | { ok: false; error: 'unauthorized' | 'invalid' }> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };
  const name = String(raw ?? '')
    .normalize('NFC')
    .replace(/[\p{Cc}<>]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (name.length < 2 || name.length > 80 || name.includes('@'))
    return { ok: false, error: 'invalid' };
  await getDb().user.update({ where: { id: user.id }, data: { name } });
  return { ok: true };
}
