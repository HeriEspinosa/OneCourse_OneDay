import 'server-only';
import { locale as rootLocale } from 'next/root-params';
import { asLocale, getMessages } from './index';

/** Idioma de la ruta actual (root param `[locale]`), disponible en cualquier Server Component. */
export async function getLocale() {
  return asLocale(await rootLocale());
}

export async function getT() {
  const locale = await getLocale();
  return { locale, t: getMessages(locale) };
}
