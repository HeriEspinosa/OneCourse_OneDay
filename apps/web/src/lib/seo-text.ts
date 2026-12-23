import { BRAND } from '@one/core';

/**
 * Textos para buscadores: ajusta títulos y descripciones al espacio que muestra Google.
 *
 * Funciones puras (sin Next ni base de datos) para poder probarlas de forma aislada.
 */

/** Caracteres visibles aproximados en un resultado; son los mismos límites que usa el ONE Check. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
/** Por debajo de este largo una descripción dice muy poco y conviene completarla. */
export const DESCRIPTION_MIN = 70;

/**
 * Compone el `<title>` sin que el buscador lo recorte.
 *
 * Paso a paso (guion de video):
 * 1. Empieza por lo más importante: el nombre de la página, que nunca se recorta.
 * 2. Añade cada contexto (por ejemplo, el curso) solo si el conjunto sigue cabiendo en 60 caracteres.
 * 3. Termina con la marca, también solo si cabe: Google ya muestra el nombre del sitio aparte.
 */
export function composeTitle(title: string, context: readonly string[] = []): string {
  return [...context, BRAND.name].reduce((current, part) => {
    const next = `${current} · ${part}`;
    return next.length <= TITLE_MAX ? next : current;
  }, title);
}

/** Recorta una descripción en el último espacio que cabe, para no partir palabras. */
export function clampDescription(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= DESCRIPTION_MAX) return clean;
  const cut = clean.slice(0, DESCRIPTION_MAX - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : undefined).replace(/[\s.,;:·–-]+$/, '')}…`;
}

/** Completa una descripción demasiado corta con una frase que aporta contexto. */
export function extendDescription(text: string, extra: string): string {
  const clean = text.trim();
  if (clean.length >= DESCRIPTION_MIN) return clean;
  return `${clean} ${extra}`.trim();
}
