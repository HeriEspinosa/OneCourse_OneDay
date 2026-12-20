'use client';

import { useEffect } from 'react';
import { reportClientError } from '@/lib/report-client-error';

/** Errores de JavaScript fuera de React (eventos, promesas sin capturar) → MCLog. */
export function ErrorReporter() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => reportClientError('error', event.error ?? event.message);
    const onRejection = (event: PromiseRejectionEvent) =>
      reportClientError('unhandledrejection', event.reason);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return null;
}
