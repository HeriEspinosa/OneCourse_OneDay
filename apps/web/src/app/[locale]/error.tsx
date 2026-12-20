'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { LogoMark } from '@one/ui';
import { reportClientError } from '@/lib/report-client-error';

const COPY = {
  es: {
    title: 'Algo falló de nuestro lado',
    lead: 'Ya quedó registrado. Prueba de nuevo; si sigue pasando, vuelve en unos minutos.',
    retry: 'Reintentar',
    home: 'Ir al inicio',
  },
  en: {
    title: 'Something went wrong on our side',
    lead: 'It has been logged. Try again; if it keeps happening, come back in a few minutes.',
    retry: 'Try again',
    home: 'Go home',
  },
} as const;

/** Error dentro de una página: el resto del sitio (cabecera, navegación) sigue funcionando. */
export default function PageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = useParams<{ locale: string }>();
  const t = COPY[locale === 'en' ? 'en' : 'es'];
  useEffect(() => {
    console.error(error);
    reportClientError('boundary', error);
  }, [error]);

  return (
    <main id="main" className="grid min-h-[60dvh] place-items-center px-4 text-center">
      <div className="max-w-md">
        <LogoMark className="mx-auto size-12" />
        <h1 className="mt-6 text-3xl font-extrabold">{t.title}</h1>
        <p className="mt-3 text-muted">{t.lead}</p>
        {error.digest ? (
          <p className="mt-2 font-mono text-xs text-muted">ref: {error.digest}</p>
        ) : null}
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            {t.retry}
          </button>
          <a href={`/${locale === 'en' ? 'en' : 'es'}`} className="btn btn-ghost">
            {t.home}
          </a>
        </div>
      </div>
    </main>
  );
}
