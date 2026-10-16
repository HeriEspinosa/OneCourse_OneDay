import { parse, stringify } from 'yaml';

/** Modelo editable de una práctica (lo que se escribe en `practice.yaml`). */

export type Locale = 'es' | 'en';
export type PracticeKind = 'QUIZ' | 'CODE' | 'SIMULATION';

export interface Settings {
  passThreshold?: number;
  maxAttemptsPerDay?: number;
  cooldownSec?: number;
  strictMode?: boolean;
  minTimeSec?: number;
}

export interface PracticeDraft {
  type: PracticeKind;
  settings?: Settings;
  shared?: Record<string, unknown>;
  content: Partial<Record<Locale, Record<string, unknown>>>;
}

// ─── Quiz ────────────────────────────────────────────────────────────────

export const ITEM_KINDS = ['single', 'multiple', 'truefalse', 'order', 'fill', 'numeric'] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

export const ITEM_KIND_LABEL: Record<ItemKind, string> = {
  single: 'Opción única',
  multiple: 'Opción múltiple',
  truefalse: 'Verdadero / falso',
  order: 'Ordenar pasos',
  fill: 'Completar',
  numeric: 'Numérica con variables',
};

export interface QuizItem {
  id: string;
  kind: ItemKind;
  prompt: string;
  explanation?: string;
  options?: Array<{ text: string; correct?: boolean }>;
  answer?: boolean | string;
  steps?: string[];
  accept?: string[];
  caseSensitive?: boolean;
  vars?: Record<string, { min: number; max: number; step?: number }>;
  tolerance?: number;
  unit?: string;
}

export interface QuizContent {
  title?: string;
  intro?: string;
  itemsPerAttempt?: number;
  items: QuizItem[];
}

export function newItemId(items: Array<{ id: string }>): string {
  let n = items.length + 1;
  while (items.some((i) => i.id === `p${n}`)) n++;
  return `p${n}`;
}

/** Cambia el tipo de una pregunta conservando lo reutilizable. */
export function convertItem(item: QuizItem, kind: ItemKind): QuizItem {
  const base: QuizItem = { id: item.id, kind, prompt: item.prompt, explanation: item.explanation };
  const texts = item.options?.map((o) => o.text) ?? item.steps ?? [];
  switch (kind) {
    case 'single': {
      const options = (texts.length >= 2 ? texts : ['', '']).map((text, i) => ({ text, correct: i === 0 }));
      return { ...base, options };
    }
    case 'multiple': {
      const options = (texts.length >= 3 ? texts : [...texts, '', '', ''].slice(0, 3)).map((text, i) => ({ text, correct: item.options?.[i]?.correct ?? i === 0 }));
      return { ...base, options };
    }
    case 'truefalse':
      return { ...base, answer: true };
    case 'order':
      return { ...base, steps: texts.length >= 3 ? texts : [...texts, '', '', ''].slice(0, 3) };
    case 'fill':
      return { ...base, accept: [''], caseSensitive: false };
    case 'numeric':
      return { ...base, vars: { a: { min: 1, max: 10, step: 1 } }, answer: 'a', tolerance: 0 };
  }
}

// ─── Simulación ──────────────────────────────────────────────────────────

export interface SimChoice {
  text: string;
  next: string;
  effects?: Record<string, number>;
  feedback?: string;
}

export interface SimNode {
  text: string;
  choices?: SimChoice[];
  ending?: { title: string; text?: string; score: number };
}

export interface SimContent {
  title?: string;
  intro?: string;
  competencies?: Array<{ id: string; label: string }>;
  start: string;
  nodes: Record<string, SimNode>;
}

export function newNodeId(nodes: Record<string, unknown>, prefix = 'nodo'): string {
  let n = Object.keys(nodes).length + 1;
  while (nodes[`${prefix}_${n}`]) n++;
  return `${prefix}_${n}`;
}

/** Renombra un nodo y actualiza todas las referencias (inicio y "siguiente"). */
export function renameNode(sim: SimContent, from: string, to: string): SimContent {
  if (!to || from === to || sim.nodes[to]) return sim;
  const nodes: Record<string, SimNode> = {};
  for (const [id, node] of Object.entries(sim.nodes)) {
    nodes[id === from ? to : id] = { ...node, choices: node.choices?.map((c) => (c.next === from ? { ...c, next: to } : c)) };
  }
  return { ...sim, start: sim.start === from ? to : sim.start, nodes };
}

export function removeNode(sim: SimContent, id: string): SimContent {
  const nodes = Object.fromEntries(
    Object.entries(sim.nodes)
      .filter(([key]) => key !== id)
      .map(([key, node]) => [key, { ...node, choices: node.choices?.map((c) => (c.next === id ? { ...c, next: '' } : c)) }]),
  );
  return { ...sim, nodes, start: sim.start === id ? (Object.keys(nodes)[0] ?? '') : sim.start };
}

// ─── Serialización ───────────────────────────────────────────────────────

export type ParseResult = { ok: true; draft: PracticeDraft } | { ok: false; error: string };

export function parseDraft(yaml: string): ParseResult {
  if (!yaml.trim()) return { ok: false, error: 'vacía' };
  try {
    const value = parse(yaml) as PracticeDraft;
    if (!value || typeof value !== 'object' || !value.type) return { ok: false, error: 'Falta `type` (QUIZ, CODE o SIMULATION).' };
    return { ok: true, draft: { ...value, content: value.content ?? {} } };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

/** Quita campos vacíos para que el YAML resultante sea limpio y legible. */
function clean(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v === undefined || v === null || (typeof v === 'string' && v === '' && k !== 'text' && k !== 'prompt' && k !== 'next')) continue;
      out[k] = clean(v);
    }
    return out;
  }
  return value;
}

export function stringifyDraft(draft: PracticeDraft): string {
  return stringify(clean(draft), { lineWidth: 0 });
}
