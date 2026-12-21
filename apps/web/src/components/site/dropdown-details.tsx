'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useDismissOnOutside, type DismissReason } from '@/lib/use-dismiss-on-outside';

interface DropdownDetailsProps {
  /** Clases CSS aplicadas al elemento `<details>` contenedor. */
  className?: string;
  /** Contenido del desplegable (`<summary>` disparador y panel de opciones). */
  children: ReactNode;
}

/**
 * Envuelve un `<details>` desplegable para cerrarlo automáticamente al hacer clic fuera,
 * pulsar Escape, mover el foco fuera con teclado o elegir un enlace interno.
 * Mantiene la mejora progresiva nativa de `<details>`/`<summary>` sin requerir JS para abrirse.
 */
export function DropdownDetails({ className, children }: DropdownDetailsProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);

  // Sincroniza el estado si el usuario abrió el desplegable antes de completarse la hidratación.
  useEffect(() => {
    if (detailsRef.current?.open) {
      setOpen(true);
    }
  }, []);

  const dismiss = useCallback((reason: DismissReason) => {
    const details = detailsRef.current;
    if (!details?.open) return;

    const shouldRestoreFocus =
      reason === 'escape' &&
      document.activeElement instanceof Node &&
      details.contains(document.activeElement);

    details.open = false;
    setOpen(false);

    if (shouldRestoreFocus) {
      details.querySelector('summary')?.focus();
    }
  }, []);

  useDismissOnOutside({
    containerRef: detailsRef,
    active: open,
    onDismiss: dismiss,
  });

  const handleToggle = (event: React.SyntheticEvent<HTMLDetailsElement>) => {
    setOpen(event.currentTarget.open);
  };

  const handleClick = (event: React.MouseEvent<HTMLDetailsElement>) => {
    const details = detailsRef.current;
    if (!details?.open) return;
    if (
      event.target instanceof Element &&
      !event.target.closest('summary') &&
      event.target.closest('a[href]')
    ) {
      details.open = false;
      setOpen(false);
    }
  };

  return (
    <details ref={detailsRef} className={className} onToggle={handleToggle} onClick={handleClick}>
      {children}
    </details>
  );
}
