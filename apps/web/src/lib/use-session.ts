'use client';

import { useEffect, useState } from 'react';

/**
 * Sesión ligera para páginas públicas: una sola petición compartida y ~0 KB de dependencias
 * (el cliente completo de Better Auth solo se carga en la página de entrada).
 */
export interface ClientSession {
  user: { id: string; name: string; email: string; role?: string };
}

let pending: Promise<ClientSession | null> | null = null;

function loadSession(): Promise<ClientSession | null> {
  pending ??= fetch('/api/auth/get-session', { credentials: 'include', cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: ClientSession | null) => (data?.user ? data : null))
    .catch(() => null);
  return pending;
}

export function useSession() {
  const [state, setState] = useState<{ data: ClientSession | null; isPending: boolean }>({ data: null, isPending: true });
  useEffect(() => {
    let alive = true;
    loadSession().then((data) => alive && setState({ data, isPending: false }));
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

export async function signOut() {
  await fetch('/api/auth/sign-out', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  pending = null;
}
