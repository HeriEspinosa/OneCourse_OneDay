'use client';

import { useEffect, useRef } from 'react';

export interface IntegritySignals {
  pasteCount: number;
  pastedChars: number;
  blurCount: number;
  keystrokes: number;
  activeMs: number;
}

/**
 * Señales de integridad NO invasivas (sin cámara, sin capturas): pegados, cambios de pestaña,
 * pulsaciones y tiempo activo. El servidor las combina con su propio reloj para marcar patrones.
 */
export function useIntegrity() {
  const signals = useRef<IntegritySignals>({
    pasteCount: 0,
    pastedChars: 0,
    blurCount: 0,
    keystrokes: 0,
    activeMs: 0,
  });

  useEffect(() => {
    let last = performance.now();
    const tick = setInterval(() => {
      const now = performance.now();
      if (document.visibilityState === 'visible')
        signals.current.activeMs += Math.round(now - last);
      last = now;
    }, 1000);
    const onHide = () => {
      if (document.visibilityState === 'hidden') signals.current.blurCount += 1;
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  return {
    signals,
    onPaste(chars: number) {
      signals.current.pasteCount += 1;
      signals.current.pastedChars += chars;
    },
    onKey() {
      signals.current.keystrokes += 1;
    },
    snapshot: () => ({ ...signals.current }),
  };
}
