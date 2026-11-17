'use server';

import { cookies } from 'next/headers';
import { deleteUserAccount, getDb } from '@one/db';
import { getSessionUser } from '@/lib/session';
import { SESSION_HINT_COOKIE } from '@/lib/session-hint';

/**
 * Borrado de cuenta (RGPD art. 17 · LFPDPPP cancelación). Se confirma escribiendo el propio correo.
 * Además de borrar en la base, elimina las cookies: la caché de sesión firmada seguiría valiendo unos minutos.
 */
export async function deleteMyAccount(confirmEmail: string): Promise<{ ok: true } | { ok: false; error: 'unauthorized' | 'mismatch' }> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };
  if (confirmEmail.trim().toLowerCase() !== user.email.toLowerCase()) return { ok: false, error: 'mismatch' };
  await deleteUserAccount(getDb(), user.id);
  const jar = await cookies();
  for (const cookie of jar.getAll()) {
    if (/^(__Secure-)?better-auth\./.test(cookie.name) || cookie.name === SESSION_HINT_COOKIE) jar.delete(cookie.name);
  }
  return { ok: true };
}
