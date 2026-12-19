import 'server-only';
import { getSessionUser, type SessionUser } from './session';

/**
 * Guardas de autorización de Studio y Administración.
 * Siempre consultan la sesión fresca en el servidor para reflejar cambios de rol al instante.
 */

export async function getStudioUser(): Promise<SessionUser | null> {
  return getSessionUser({ fresh: true });
}

/** Exige rol EDITOR o ADMIN; usado por todas las Server Actions editoriales. */
export async function requireEditor(): Promise<SessionUser> {
  const user = await getSessionUser({ fresh: true });
  if (!user || (user.role !== 'EDITOR' && user.role !== 'ADMIN')) {
    throw new Error('forbidden');
  }
  return user;
}

/** Exige rol ADMIN; usado por gestión de usuarios, certificados, sitio, API y sistema. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireEditor();
  if (user.role !== 'ADMIN') {
    throw new Error('forbidden');
  }
  return user;
}
