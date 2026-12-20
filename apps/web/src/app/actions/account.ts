'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { deleteUserAccount, getDb, updateLearnerPreferences } from '@one/db';
import { getSessionUser } from '@/lib/session';
import { SESSION_HINT_COOKIE } from '@/lib/session-hint';

/**
 * Borrado de cuenta (RGPD art. 17 · Ley 172-13 RD). Se confirma escribiendo el propio correo.
 * Además de borrar en la base, elimina las cookies: la caché de sesión firmada seguiría valiendo unos minutos.
 */
export async function deleteMyAccount(
  confirmEmail: string,
): Promise<{ ok: true } | { ok: false; error: 'unauthorized' | 'mismatch' }> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };
  if (confirmEmail.trim().toLowerCase() !== user.email.toLowerCase())
    return { ok: false, error: 'mismatch' };
  await deleteUserAccount(getDb(), user.id);
  const jar = await cookies();
  for (const cookie of jar.getAll()) {
    if (/^(__Secure-)?better-auth\./.test(cookie.name) || cookie.name === SESSION_HINT_COOKIE)
      jar.delete(cookie.name);
  }
  return { ok: true };
}

const preferencesSchema = z.object({
  emailReminders: z.boolean(),
  publicProfile: z.boolean(),
  handle: z.string().trim().max(32),
});

/** Actualiza preferencias de recordatorios (7 días ONE-E) y el portafolio público del estudiante. */
export async function updateMyPreferences(input: z.infer<typeof preferencesSchema>): Promise<
  | { ok: true; handle: string | null }
  | {
      ok: false;
      error:
        'unauthorized' | 'invalid-input' | 'invalid-handle' | 'handle-taken' | 'handle-required';
    }
> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };

  const parsed = preferencesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  if (parsed.data.publicProfile && !parsed.data.handle) {
    return { ok: false, error: 'handle-required' };
  }

  const res = await updateLearnerPreferences(getDb(), user.id, {
    emailReminders: parsed.data.emailReminders,
    publicProfile: parsed.data.publicProfile,
    handle: parsed.data.handle || null,
  });

  if (!res.ok) return res;
  revalidatePath('/es/mi-aprendizaje');
  revalidatePath('/en/my-learning');
  if (res.handle) {
    revalidatePath(`/es/perfiles/${res.handle}`);
    revalidatePath(`/en/profiles/${res.handle}`);
  }
  return { ok: true, handle: res.handle };
}
