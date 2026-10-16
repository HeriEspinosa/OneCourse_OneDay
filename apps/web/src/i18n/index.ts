import { DEFAULT_LOCALE, isLocale, type Locale } from '@one/core';
import { en } from './messages/en';
import { es, type Messages } from './messages/es';

const DICTIONARIES: Record<Locale, Messages> = { es, en };

export type { Messages };

export function getMessages(locale: Locale): Messages {
  return DICTIONARIES[locale];
}

export function asLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Interpolación mínima: fmt('Hola {name}', { name: 'Ana' }). */
export function fmt(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}

export function formatMinutes(minutes: number, locale: Locale): string {
  const m = getMessages(locale).common;
  if (minutes < 60) return `${minutes} ${m.min}`;
  const h = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${h} ${m.hours} ${rest} ${m.min}` : `${h} ${m.hours}`;
}
