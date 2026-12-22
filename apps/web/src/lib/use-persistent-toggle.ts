'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * Estado abierto/cerrado de secciones de Studio que se recuerda entre visitas.
 *
 * Paso a paso (guion de video):
 * 1. Cada sección colapsable tiene un identificador estable (por ejemplo `system-audit`).
 * 2. Al plegarla o desplegarla se guarda «1» o «0» en `localStorage` con el prefijo `one.studio.open:`.
 * 3. En el servidor y durante la hidratación se usa el valor por defecto, así el HTML coincide.
 * 4. Tras hidratar, React lee el valor guardado; si el almacenamiento está bloqueado
 *    (modo privado), el estado vive en memoria y la sección sigue funcionando.
 * 5. Un cambio en otra pestaña llega por el evento `storage` y se refleja aquí.
 */

const STORAGE_PREFIX = 'one.studio.open:';
const CHANGE_EVENT = 'one:studio-toggle';

/** Respaldo en memoria por si `localStorage` no está disponible o lanza errores. */
const memory = new Map<string, boolean>();

/** Interpreta el valor guardado; cualquier valor desconocido usa el predeterminado. */
export function parseStoredToggle(raw: string | null, fallback: boolean): boolean {
  if (raw === '1') return true;
  if (raw === '0') return false;
  return fallback;
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    // Otra pestaña cambió el valor: el respaldo en memoria ya no es la fuente de verdad.
    if (event.key?.startsWith(STORAGE_PREFIX)) memory.delete(event.key);
    onChange();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Devuelve `[open, setOpen, toggle]` para la sección `id`, persistido por navegador. */
export function usePersistentToggle(
  id: string,
  defaultOpen: boolean,
): [boolean, (next: boolean) => void, () => void] {
  const key = `${STORAGE_PREFIX}${id}`;

  const getSnapshot = useCallback(
    () => memory.get(key) ?? parseStoredToggle(readStorage(key), defaultOpen),
    [key, defaultOpen],
  );
  const getServerSnapshot = useCallback(() => defaultOpen, [defaultOpen]);
  const open = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setOpen = useCallback(
    (next: boolean) => {
      memory.set(key, next);
      try {
        window.localStorage.setItem(key, next ? '1' : '0');
      } catch {
        // Sin almacenamiento persistente: basta con el respaldo en memoria.
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [key],
  );

  const toggle = useCallback(() => setOpen(!getSnapshot()), [setOpen, getSnapshot]);

  return [open, setOpen, toggle];
}
