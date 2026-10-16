export const LOCALES = ['es', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'es';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** Valor traducible: un registro parcial por idioma. */
export type Localized<T> = Partial<Record<Locale, T>>;

/** Devuelve la traducción pedida o, en su defecto, la del idioma por defecto. */
export function pickLocale<T>(value: Localized<T>, locale: Locale): T | undefined {
  return value[locale] ?? value[DEFAULT_LOCALE];
}

export const LOCALE_META: Record<Locale, { label: string; hreflang: string; ogLocale: string }> = {
  es: { label: 'Español', hreflang: 'es', ogLocale: 'es_ES' },
  en: { label: 'English', hreflang: 'en', ogLocale: 'en_US' },
};
