'use client';

import { useSyncExternalStore } from 'react';
import { VerifyForm } from './verify-form';

type Props = Omit<React.ComponentProps<typeof VerifyForm>, 'defaultValue' | 'notFound'>;

const MAX_CODE_LENGTH = 64;

/** La URL no cambia sin recargar en esta página, así que no hay nada a lo que suscribirse. */
const subscribe = () => () => {};

/**
 * Código que la persona escribió en la URL (`/es/certificados/<código>`).
 *
 * El Proxy reescribe los códigos inexistentes a una ruta estática con estado 404, cuyo HTML se genera
 * en la compilación y no conoce el código. Por eso se lee en el navegador, de la URL visible.
 * En el servidor devuelve '' y React vuelve a renderizar al hidratar, sin errores de hidratación.
 */
function readCodeFromUrl(): string {
  const last = window.location.pathname.split('/').filter(Boolean).at(-1) ?? '';
  try {
    return decodeURIComponent(last).slice(0, MAX_CODE_LENGTH);
  } catch {
    return '';
  }
}

/** Verificador con el código no encontrado ya escrito y el aviso visible. */
export function MissingCertificateForm(props: Props) {
  const code = useSyncExternalStore(subscribe, readCodeFromUrl, () => '');
  return <VerifyForm {...props} defaultValue={code} notFound />;
}
