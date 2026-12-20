'use client';

import { useEffect, useState } from 'react';
import { SESSION_HINT_COOKIE } from './session-hint';

/**
 * Sesión ligera: una sola petición compartida y 0 KB de dependencias.
 * El cliente de Better Auth no viaja al navegador: estas funciones llaman a su API HTTP directamente.
 */
export interface ClientSession {
  user: { id: string; name: string; email: string; role?: string };
}

let pending: Promise<ClientSession | null> | null = null;

const hasHint = () => document.cookie.split('; ').includes(`${SESSION_HINT_COOKIE}=1`);
const clearHint = () => {
  document.cookie = `${SESSION_HINT_COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
};

function loadSession(): Promise<ClientSession | null> {
  // Visitante anónimo (sin pista): cero peticiones.
  if (!hasHint()) return Promise.resolve(null);
  pending ??= fetch('/api/auth/get-session', { credentials: 'include', cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data: ClientSession | null) => {
      if (data?.user) return data;
      clearHint(); // la sesión caducó: la pista ya no vale
      return null;
    })
    .catch(() => null);
  return pending;
}

export function useSession() {
  const [state, setState] = useState<{ data: ClientSession | null; isPending: boolean }>({
    data: null,
    isPending: true,
  });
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
  await fetch('/api/auth/sign-out', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  clearHint();
  pending = null;
}

async function post<T>(path: string, body: unknown): Promise<{ ok: boolean; data: T | null }> {
  const res = await fetch(`/api/auth/${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);
  return {
    ok: Boolean(res?.ok),
    data: res?.ok ? ((await res.json().catch(() => null)) as T | null) : null,
  };
}

/** Envía el enlace mágico. */
export async function sendMagicLink(email: string, callbackURL: string) {
  return (await post('sign-in/magic-link', { email, callbackURL })).ok;
}

/** Entrada con Google/GitHub: el servidor devuelve la URL del proveedor. */
export async function signInSocial(provider: 'google' | 'github', callbackURL: string) {
  const { data } = await post<{ url?: string }>('sign-in/social', { provider, callbackURL });
  if (data?.url) window.location.href = data.url;
}
