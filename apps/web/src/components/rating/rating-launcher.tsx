'use client';

import { useState, useSyncExternalStore } from 'react';
import { Star, X } from 'lucide-react';
import type { Locale } from '@one/core';
import { Dialog } from '@/components/studio/dialog';
import { useSession } from '@/lib/use-session';
import { PlatformRatingForm, type RatingLabels } from './platform-rating-form';
import { useMyPlatformRating } from './use-my-platform-rating';

/**
 * Botón flotante «Valorar» en todo el sitio público.
 *
 * Paso a paso (guion de video):
 * 1. Solo aparece a personas con sesión que todavía no han valorado la plataforma.
 * 2. Al pulsarlo se abre un diálogo con el formulario de estrellas.
 * 3. Tras valorar, el botón desaparece (la valoración se puede editar desde el pie de página).
 * 4. La «×» lo oculta durante 30 días en este navegador.
 */

const DISMISS_KEY = 'one.rating.dismissedAt';
const DISMISS_MS = 30 * 86_400_000;
const DISMISS_EVENT = 'one:rating-dismiss';

/** Respaldo cuando `localStorage` no está disponible. */
let hiddenInMemory = false;

function isDismissed(): boolean {
  try {
    const at = Number(window.localStorage.getItem(DISMISS_KEY));
    return at > 0 && Date.now() - at < DISMISS_MS;
  } catch {
    return false;
  }
}

function dismiss() {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    // Almacenamiento bloqueado (modo privado): se oculta solo durante esta visita.
    hiddenInMemory = true;
  }
  window.dispatchEvent(new Event(DISMISS_EVENT));
}

function subscribeDismiss(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(DISMISS_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(DISMISS_EVENT, onChange);
  };
}

export function RatingLauncher({ locale, labels }: { locale: Locale; labels: RatingLabels }) {
  const { data: session } = useSession();
  const mine = useMyPlatformRating(Boolean(session?.user));
  const dismissed = useSyncExternalStore(
    subscribeDismiss,
    () => hiddenInMemory || isDismissed(),
    () => true,
  );
  const [open, setOpen] = useState(false);

  const visible = Boolean(session?.user) && mine === null && !dismissed;
  if (!visible && !open) return null;

  return (
    <>
      {visible ? (
        <div className="fixed bottom-4 right-4 z-40 flex items-center gap-1 rounded-full border border-line bg-card p-1 shadow-one print:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-label={labels.launcherLabel}
            className="btn btn-sun px-4 py-2 text-sm"
          >
            <Star className="size-4 fill-current" aria-hidden />
            {labels.launcher}
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label={labels.dismiss}
            className="grid size-8 place-items-center rounded-full text-muted hover:bg-paper hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={labels.title}
        description={labels.lead}
        closeLabel={labels.close}
      >
        <PlatformRatingForm locale={locale} source="FLOATING" labels={labels} />
      </Dialog>
    </>
  );
}
