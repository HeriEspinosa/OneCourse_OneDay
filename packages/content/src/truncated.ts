/**
 * Detecta textos cortados por una coma sin comillas en los YAML de contenido.
 *
 * En un mapa de una sola línea, `{ description: Ventas, gestión y más }` no guarda la frase completa: YAML
 * termina el valor en la primera coma y crea la clave «gestión y más» sin valor. El archivo es válido, así
 * que el error pasa inadvertido hasta que la página muestra solo «Ventas». Una clave sin valor dentro de una
 * traducción delata el problema; la solución es escribir el texto entre comillas.
 */
export interface TranslatedEntry {
  key: string;
  translations?: Partial<Record<string, object | null>>;
}

export function findTruncatedTexts(entries: readonly TranslatedEntry[]): string[] {
  return entries.flatMap((entry) =>
    Object.entries(entry.translations ?? {}).flatMap(([locale, translation]) =>
      Object.entries(translation ?? {})
        .filter(([, value]) => value === null)
        .map(([fragment]) => `${entry.key} (${locale}): «${fragment}» quedó fuera del texto`),
    ),
  );
}
