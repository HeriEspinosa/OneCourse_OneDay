'use client';

import { X } from 'lucide-react';

/** Botón cliente mínimo para descartar el banner de anuncios sin rehidratar la barra completa. */
export function AnnouncementDismiss({ version, label }: { version: string; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        try {
          localStorage.setItem('one-announcement', version);
        } catch {
          // almacenamiento no disponible
        }
        const bar = document.getElementById('one-announcement');
        if (bar) bar.hidden = true;
      }}
      className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-card/50"
    >
      <X className="size-4" aria-hidden />
    </button>
  );
}
