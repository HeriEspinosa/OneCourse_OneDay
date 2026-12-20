'use client';

import { useEffect } from 'react';
import { reportClientError } from '@/lib/report-client-error';

/** Último recurso: el layout raíz falló, así que esta página trae su propio <html> y estilos mínimos. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => reportClientError('global', error), [error]);
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'system-ui, sans-serif',
          background: '#FAF9F6',
          color: '#0E0E10',
          textAlign: 'center',
          padding: 16,
        }}
      >
        <main>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#FF5B14',
              margin: '0 auto',
            }}
          />
          <h1 style={{ fontSize: 28, margin: '24px 0 8px' }}>Algo falló · Something went wrong</h1>
          <p style={{ color: '#5c5c66', margin: 0 }}>
            Prueba de nuevo en unos minutos · Please try again in a few minutes.
          </p>
          {error.digest ? (
            <p style={{ fontFamily: 'monospace', fontSize: 12, color: '#5c5c66' }}>
              ref: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              padding: '12px 22px',
              borderRadius: 999,
              border: 0,
              background: '#0E0E10',
              color: '#FAF9F6',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reintentar · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
