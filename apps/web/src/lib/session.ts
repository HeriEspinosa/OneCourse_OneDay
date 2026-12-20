import 'server-only';
import { headers } from 'next/headers';
import { auth } from './auth';

export type Role = 'LEARNER' | 'EDITOR' | 'ADMIN';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
}

/**
 * Sesión actual (lee cookies: llamar solo dentro de <Suspense> o en rutas dinámicas).
 * `fresh` ignora la caché de sesión: obligatorio para decisiones de permisos (rol actualizado al instante).
 */
export async function getSessionUser(
  options: { fresh?: boolean } = {},
): Promise<SessionUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: options.fresh ? { disableCookieCache: true } : undefined,
  });
  if (!session) return null;
  const user = session.user as typeof session.user & { role?: string };
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: (user.role as Role) ?? 'LEARNER',
  };
}

export function canEdit(user: SessionUser | null): boolean {
  return user?.role === 'EDITOR' || user?.role === 'ADMIN';
}
