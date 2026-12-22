'use client';

import { useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@one/ui';
import { usePersistentToggle } from '@/lib/use-persistent-toggle';

export interface CollapsiblePanelProps {
  /** Identificador estable: ancla de la sección y clave para recordar si está abierta. */
  id: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Panel de Studio que se puede contraer y expandir (patrón acordeón WAI-ARIA).
 *
 * Paso a paso (guion de video):
 * 1. El título es un botón dentro del encabezado: clic, Enter o Espacio alternan la sección.
 * 2. `aria-expanded` anuncia el estado y `aria-controls` apunta al contenido.
 * 3. El contenido plegado queda en el DOM con `hidden`: los formularios conservan lo escrito.
 * 4. La preferencia se recuerda por navegador (ver `usePersistentToggle`).
 * 5. Un enlace a `#id` (por ejemplo «Nuevo curso») abre la sección automáticamente.
 * 6. Las acciones de la cabecera (contadores, botones) siguen visibles aunque esté plegada.
 */
export function CollapsiblePanel({
  id,
  title,
  description,
  actions,
  defaultOpen = true,
  className,
  children,
}: CollapsiblePanelProps) {
  const [open, setOpen, toggle] = usePersistentToggle(`panel:${id}`, defaultOpen);
  const bodyId = `${id}-body`;

  useEffect(() => {
    const openIfTargeted = () => {
      if (window.location.hash === `#${id}`) setOpen(true);
    };
    // Un clic en un enlace al mismo ancla no dispara `hashchange`: también se escucha el clic.
    const onClick = (event: MouseEvent) => {
      const anchor =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (anchor?.hash === `#${id}`) setOpen(true);
    };
    openIfTargeted();
    window.addEventListener('hashchange', openIfTargeted);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', openIfTargeted);
      document.removeEventListener('click', onClick);
    };
  }, [id, setOpen]);

  return (
    <section id={id} className={cn('card scroll-mt-20 p-5', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-bold">
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls={bodyId}
              className="group -mx-1.5 inline-flex max-w-full items-center gap-2 rounded-lg px-1.5 text-left hover:bg-paper"
            >
              <ChevronDown
                className={cn(
                  'size-4 shrink-0 text-muted transition-transform group-hover:text-ink',
                  !open && '-rotate-90',
                )}
                aria-hidden
              />
              <span className="min-w-0">{title}</span>
            </button>
          </h2>
          {description ? <p className="mt-0.5 pl-6 text-sm text-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div id={bodyId} hidden={!open} className="mt-4">
        {children}
      </div>
    </section>
  );
}
