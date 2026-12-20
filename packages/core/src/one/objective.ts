import type { Locale } from '../locales';

/**
 * Verbos que describen estados mentales, no acciones observables.
 * Un Objetivo ONE debe decir qué serás capaz de HACER, no qué "entenderás".
 */
const VAGUE_VERBS: Record<Locale, readonly string[]> = {
  es: [
    'entender',
    'comprender',
    'conocer',
    'saber',
    'aprender',
    'familiarizarse',
    'familiarizarte',
    'apreciar',
    'descubrir',
    'ver',
  ],
  en: [
    'understand',
    'know',
    'learn',
    'appreciate',
    'discover',
    'grasp',
    'see',
    'be',
    'become',
    'get',
  ],
};

/** Verbos de acción frecuentes en inglés (taxonomía de Bloom, niveles aplicar → crear). */
const EN_ACTION_VERBS = new Set([
  'apply',
  'analyze',
  'analyse',
  'build',
  'calculate',
  'classify',
  'compare',
  'compose',
  'configure',
  'construct',
  'create',
  'debug',
  'deploy',
  'design',
  'detect',
  'diagnose',
  'draft',
  'estimate',
  'evaluate',
  'execute',
  'explain',
  'fix',
  'handle',
  'identify',
  'implement',
  'install',
  'measure',
  'model',
  'negotiate',
  'organize',
  'perform',
  'plan',
  'predict',
  'prioritize',
  'refactor',
  'resolve',
  'respond',
  'run',
  'solve',
  'structure',
  'test',
  'transform',
  'use',
  'validate',
  'write',
  'filter',
  'map',
  'reduce',
  'merge',
  'commit',
  'branch',
  'revert',
  'recover',
  'counter',
  'close',
  'present',
  'choose',
  'decide',
  'distinguish',
  'convert',
  'combine',
  'declare',
  'define',
  'describe',
  'save',
  'undo',
  'translate',
  'listen',
  'track',
  'ship',
  'draw',
  'sketch',
  'review',
  'set',
  'query',
  'summarize',
  'summarise',
  'sort',
  'join',
  'aggregate',
  'group',
  'visualize',
  'clean',
  'automate',
  'style',
  'lay',
  'markup',
  'align',
  'adapt',
]);

export type ObjectiveVerdict =
  | { ok: true; verb: string }
  | { ok: false; reason: 'empty' | 'vague-verb' | 'not-action-verb' | 'too-long'; verb?: string };

function firstWord(text: string): string {
  const cleaned = text
    .trim()
    .replace(/^[¿¡"'«(\s]+/, '')
    .toLowerCase();
  return (cleaned.split(/[\s,.;:]+/)[0] ?? '').normalize('NFC');
}

/**
 * Evalúa si el Objetivo (fase O del ciclo ONE) arranca con un verbo de acción.
 * - es: se espera un infinitivo (crear, calcular, resolver…) o imperativo de 2ª persona.
 * - en: se espera un verbo de acción de la lista de Bloom.
 */
export function evaluateObjective(
  text: string,
  locale: Locale,
  maxChars: number,
): ObjectiveVerdict {
  const value = text.trim();
  if (!value) return { ok: false, reason: 'empty' };
  if (value.length > maxChars) return { ok: false, reason: 'too-long' };

  const verb = firstWord(value);
  const base = verb.replace(/(se|te|lo|la|los|las)$/u, '');
  if (VAGUE_VERBS[locale].includes(verb) || VAGUE_VERBS[locale].includes(base)) {
    return { ok: false, reason: 'vague-verb', verb };
  }

  if (locale === 'es') {
    const isInfinitive = /(ar|er|ir|ír)$/u.test(base) || /(ar|er|ir)$/u.test(verb);
    return isInfinitive ? { ok: true, verb } : { ok: false, reason: 'not-action-verb', verb };
  }

  return EN_ACTION_VERBS.has(verb)
    ? { ok: true, verb }
    : { ok: false, reason: 'not-action-verb', verb };
}
