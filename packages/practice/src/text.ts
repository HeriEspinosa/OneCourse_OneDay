import { evaluate } from './expr';

/** Sustituye `{var}` y `{=expresión}` en un texto con los valores del intento. */
export function renderTemplate(text: string, vars: Record<string, number>, locale = 'es'): string {
  const format = (n: number) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format(n);
  return text.replace(/\{(=?)([^{}]+)\}/g, (match, computed: string, body: string) => {
    const key = body.trim();
    if (computed) return format(evaluate(key, vars));
    return key in vars ? format(vars[key]!) : match;
  });
}

/** Normaliza una respuesta escrita: espacios, mayúsculas y acentos. */
export function normalizeAnswer(
  value: string,
  options: { caseSensitive?: boolean; accentSensitive?: boolean } = {},
) {
  let out = value.trim().replace(/\s+/g, ' ');
  if (!options.accentSensitive) out = out.normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (!options.caseSensitive) out = out.toLowerCase();
  return out;
}

/** Interpreta un número escrito por el estudiante (acepta coma decimal y separadores). */
export function parseLooseNumber(input: unknown): number | null {
  if (typeof input === 'number') return Number.isFinite(input) ? input : null;
  if (typeof input !== 'string') return null;
  let s = input.trim().replace(/[\s$€%]/g, '');
  if (!s) return null;
  // "1.234,56" → 1234.56 · "1,234.56" → 1234.56 · "12,5" → 12.5
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > lastDot) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(/,/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Igualdad profunda con tolerancia numérica (para comparar salidas de código). */
export function deepEqualTolerant(a: unknown, b: unknown, epsilon = 1e-9): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) && Number.isNaN(b)) return true;
    return Math.abs(a - b) <= epsilon * Math.max(1, Math.abs(a), Math.abs(b));
  }
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => deepEqualTolerant(item, b[i], epsilon));
  }
  const ka = Object.keys(a as object).sort();
  const kb = Object.keys(b as object).sort();
  if (ka.length !== kb.length || ka.some((k, i) => k !== kb[i])) return false;
  return ka.every((k) =>
    deepEqualTolerant(
      (a as Record<string, unknown>)[k],
      (b as Record<string, unknown>)[k],
      epsilon,
    ),
  );
}
