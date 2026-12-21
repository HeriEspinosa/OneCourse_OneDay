'use client';

import { useEffect, useRef, type RefObject } from 'react';

/** Motivos por los que se descarta un menú o lista desplegable abierta. */
export type DismissReason = 'outside-pointer' | 'escape' | 'outside-focus' | 'navigation';

export interface DismissOnOutsideOptions {
  /** Referencia al contenedor raíz del desplegable (incluye disparador y panel). */
  containerRef: RefObject<HTMLElement | null>;
  /** Activa los listeners solo mientras la lista está abierta. */
  active: boolean;
  /** Callback que cierra la lista indicando el motivo del cierre. */
  onDismiss: (reason: DismissReason) => void;
}

/**
 * Determina si el objetivo de un evento del DOM está fuera del contenedor indicado.
 * Acepta nodos simulados en entornos de prueba sin DOM completo.
 */
export function isTargetOutside(
  container: Pick<Node, 'contains'> | null,
  target: EventTarget | null,
): boolean {
  if (!container) return false;
  if (!target || typeof target !== 'object') return true;
  if (typeof Node !== 'undefined' && !(target instanceof Node)) return true;
  return !container.contains(target as Node);
}

/**
 * Suscribe los eventos globales necesarios para cerrar un desplegable cuando el usuario:
 * - hace clic o toca fuera del contenedor (`pointerdown` en fase de captura),
 * - pulsa la tecla `Escape`,
 * - mueve el foco fuera del contenedor con el teclado (`focusin`), o
 * - navega por el historial del navegador (`popstate`).
 */
export function useDismissOnOutside({
  containerRef,
  active,
  onDismiss,
}: DismissOnOutsideOptions): void {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    if (!active) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (isTargetOutside(containerRef.current, event.target)) {
        dismissRef.current('outside-pointer');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismissRef.current('escape');
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (isTargetOutside(containerRef.current, event.target)) {
        dismissRef.current('outside-focus');
      }
    };

    const handlePopState = () => {
      dismissRef.current('navigation');
    };

    // Fase de captura en pointerdown: cierra aunque otro elemento detenga la propagación.
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [active, containerRef]);
}
