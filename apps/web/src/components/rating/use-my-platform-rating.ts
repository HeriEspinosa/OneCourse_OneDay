'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { getMyPlatformRatingAction, type MyPlatformRating } from '@/app/actions/platform-rating';

/**
 * Valoración propia compartida por todos los formularios de la página (botón flotante, pie y fin de curso).
 *
 * Paso a paso (guion de video):
 * 1. La primera vez que un componente la necesita, se pide UNA sola vez al servidor.
 * 2. Todos los componentes leen el mismo valor: si valoras en el pie, el botón flotante se entera al instante.
 * 3. `undefined` significa «todavía cargando»; `null`, «esta persona aún no ha valorado».
 * 4. Los visitantes sin sesión no hacen ninguna petición.
 */

type Snapshot = MyPlatformRating | null | undefined;

let current: Snapshot;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function load() {
  loading ??= getMyPlatformRatingAction()
    .then((rating) => {
      current = rating;
    })
    .catch(() => {
      // Si falla la lectura, se permite valorar igualmente: guardar es un «upsert».
      current = null;
    })
    .finally(emit);
}

/** Publica la valoración recién guardada para todos los componentes suscritos. */
export function setMyPlatformRating(rating: MyPlatformRating) {
  current = rating;
  emit();
}

/** Lee la valoración propia; solo consulta al servidor cuando `enabled` (hay sesión). */
export function useMyPlatformRating(enabled: boolean): Snapshot {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => current,
    () => undefined,
  );
  useEffect(() => {
    if (enabled) load();
  }, [enabled]);
  return enabled ? snapshot : undefined;
}
