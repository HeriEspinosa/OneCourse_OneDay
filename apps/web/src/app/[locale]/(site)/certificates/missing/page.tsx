import { notFound } from 'next/navigation';

/**
 * Destino interno del Proxy para los códigos de certificado que no existen.
 *
 * Con Cache Components una página envía primero el shell con estado 200, y un `notFound()` en tiempo de
 * petición ya no puede cambiarlo. Esta página no lee datos de la petición: llama a `notFound()` durante el
 * prerender de la compilación, así que su respuesta queda guardada con estado 404 (lo que recomienda la guía
 * de Next.js 16 en «Status codes»). La interfaz la pone `../not-found.tsx`.
 *
 * Nadie enlaza aquí: `/es/certificados/missing` también pasa por el Proxy, que lo trata como código inválido.
 */
export default function MissingCertificatePage(): never {
  notFound();
}
