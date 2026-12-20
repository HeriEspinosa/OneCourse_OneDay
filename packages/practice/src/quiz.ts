import { z } from 'zod';
import { checkExpression, evaluate } from './expr';
import { createRng } from './rng';
import { normalizeAnswer, parseLooseNumber, renderTemplate } from './text';

// ─── Formato de autoría (lo que escribe el autor) ─────────────────────────

const varDef = z.object({
  min: z.number(),
  max: z.number(),
  step: z.number().positive().default(1),
});

const base = {
  id: z.string().min(1),
  prompt: z.string().min(1),
  explanation: z.string().optional(),
};

const option = z.object({ text: z.string().min(1), correct: z.boolean().default(false) });

const quizItemAuthoring = z.discriminatedUnion('kind', [
  z
    .object({
      ...base,
      kind: z.literal('single'),
      options: z.array(option).min(2),
    })
    .refine((i) => i.options.filter((o) => o.correct).length === 1, {
      message: 'una pregunta "single" necesita exactamente una opción correcta',
    }),
  z
    .object({
      ...base,
      kind: z.literal('multiple'),
      options: z.array(option).min(3),
    })
    .refine((i) => i.options.some((o) => o.correct), {
      message: 'una pregunta "multiple" necesita al menos una opción correcta',
    }),
  z.object({ ...base, kind: z.literal('truefalse'), answer: z.boolean() }),
  z.object({ ...base, kind: z.literal('order'), steps: z.array(z.string().min(1)).min(3) }),
  z.object({
    ...base,
    kind: z.literal('fill'),
    accept: z.array(z.string().min(1)).min(1),
    caseSensitive: z.boolean().default(false),
  }),
  z.object({
    ...base,
    kind: z.literal('numeric'),
    vars: z.record(z.string(), varDef).default({}),
    answer: z.string().min(1),
    tolerance: z.number().min(0).default(0.01),
    unit: z.string().optional(),
  }),
]);

export const quizAuthoringSchema = z.object({
  title: z.string().optional(),
  intro: z.string().optional(),
  itemsPerAttempt: z.number().int().positive().optional(),
  items: z.array(quizItemAuthoring).min(1),
});

export type QuizAuthoring = z.infer<typeof quizAuthoringSchema>;
type QuizItemAuthoring = QuizAuthoring['items'][number];

// ─── Spec (pública) y Key (privada) ───────────────────────────────────────

export type QuizItemSpec =
  | { id: string; kind: 'single' | 'multiple'; prompt: string; options: string[] }
  | { id: string; kind: 'truefalse'; prompt: string }
  | { id: string; kind: 'order'; prompt: string; steps: string[] }
  | { id: string; kind: 'fill'; prompt: string }
  | {
      id: string;
      kind: 'numeric';
      prompt: string;
      vars: Record<string, { min: number; max: number; step: number }>;
      unit?: string;
    };

export interface QuizSpec {
  kind: 'QUIZ';
  title?: string;
  intro?: string;
  itemsPerAttempt: number;
  items: QuizItemSpec[];
}

export type QuizItemKey =
  | { id: string; kind: 'single' | 'multiple'; correct: number[]; explanation?: string }
  | { id: string; kind: 'truefalse'; answer: boolean; explanation?: string }
  | { id: string; kind: 'order'; order: number[]; explanation?: string }
  | { id: string; kind: 'fill'; accept: string[]; caseSensitive: boolean; explanation?: string }
  | { id: string; kind: 'numeric'; answer: string; tolerance: number; explanation?: string };

export interface QuizKey {
  kind: 'QUIZ';
  items: QuizItemKey[];
}

/** Separa la autoría en lo que puede ver el sistema público (spec) y lo secreto (key). */
export function splitQuiz(authoring: QuizAuthoring): {
  spec: QuizSpec;
  key: QuizKey;
  issues: string[];
} {
  const issues: string[] = [];
  const ids = new Set<string>();
  const specItems: QuizItemSpec[] = [];
  const keyItems: QuizItemKey[] = [];

  authoring.items.forEach((item: QuizItemAuthoring, index) => {
    if (ids.has(item.id)) issues.push(`items[${index}]: id "${item.id}" repetido`);
    ids.add(item.id);
    const explanation = item.explanation;

    switch (item.kind) {
      case 'single':
      case 'multiple':
        specItems.push({
          id: item.id,
          kind: item.kind,
          prompt: item.prompt,
          options: item.options.map((o) => o.text),
        });
        keyItems.push({
          id: item.id,
          kind: item.kind,
          correct: item.options.flatMap((o, i) => (o.correct ? [i] : [])),
          explanation,
        });
        break;
      case 'truefalse':
        specItems.push({ id: item.id, kind: 'truefalse', prompt: item.prompt });
        keyItems.push({ id: item.id, kind: 'truefalse', answer: item.answer, explanation });
        break;
      case 'order': {
        // En la spec los pasos se guardan desordenados: el orden correcto solo vive en la key.
        const shuffled = createRng(`order::${item.id}`).shuffle(
          item.steps.map((text, i) => ({ text, i })),
        );
        specItems.push({
          id: item.id,
          kind: 'order',
          prompt: item.prompt,
          steps: shuffled.map((s) => s.text),
        });
        keyItems.push({
          id: item.id,
          kind: 'order',
          order: item.steps.map((_, original) => shuffled.findIndex((s) => s.i === original)),
          explanation,
        });
        break;
      }
      case 'fill':
        specItems.push({ id: item.id, kind: 'fill', prompt: item.prompt });
        keyItems.push({
          id: item.id,
          kind: 'fill',
          accept: item.accept,
          caseSensitive: item.caseSensitive,
          explanation,
        });
        break;
      case 'numeric': {
        const problem = checkExpression(item.answer, Object.keys(item.vars));
        if (problem) issues.push(`items[${index}].answer: ${problem}`);
        for (const [name, def] of Object.entries(item.vars)) {
          if (def.max < def.min) issues.push(`items[${index}].vars.${name}: max < min`);
        }
        specItems.push({
          id: item.id,
          kind: 'numeric',
          prompt: item.prompt,
          vars: item.vars,
          unit: item.unit,
        });
        keyItems.push({
          id: item.id,
          kind: 'numeric',
          answer: item.answer,
          tolerance: item.tolerance,
          explanation,
        });
        break;
      }
    }
  });

  const itemsPerAttempt = Math.min(
    authoring.itemsPerAttempt ?? authoring.items.length,
    authoring.items.length,
  );
  return {
    spec: {
      kind: 'QUIZ',
      title: authoring.title,
      intro: authoring.intro,
      itemsPerAttempt,
      items: specItems,
    },
    key: { kind: 'QUIZ', items: keyItems },
    issues,
  };
}

// ─── Variante por intento ─────────────────────────────────────────────────

/** Variante de un intento. Vive SOLO en el servidor (Attempt.variant). */
export interface QuizVariant {
  kind: 'QUIZ';
  items: Array<{
    ref: string;
    itemId: string;
    vars: Record<string, number>;
    /** id opaco → índice en la spec (opciones o pasos), en el orden presentado. */
    choices: Array<[string, number]>;
  }>;
}

/** Lo que recibe el navegador: sin respuestas, sin ids reales, sin orden original. */
export interface QuizView {
  kind: 'QUIZ';
  title?: string;
  intro?: string;
  items: Array<{
    ref: string;
    kind: QuizItemSpec['kind'];
    prompt: string;
    options?: Array<{ id: string; text: string }>;
    steps?: Array<{ id: string; text: string }>;
    unit?: string;
  }>;
}

export function createQuizVariant(spec: QuizSpec, seed: string): QuizVariant {
  const rng = createRng(seed);
  const selected = rng.shuffle(spec.items).slice(0, spec.itemsPerAttempt);
  return {
    kind: 'QUIZ',
    items: selected.map((item) => {
      const itemRng = rng.fork(item.id);
      const vars: Record<string, number> = {};
      if (item.kind === 'numeric') {
        for (const [name, def] of Object.entries(item.vars))
          vars[name] = itemRng.stepped(def.min, def.max, def.step);
      }
      const count =
        item.kind === 'single' || item.kind === 'multiple'
          ? item.options.length
          : item.kind === 'order'
            ? item.steps.length
            : 0;
      const choices = itemRng
        .shuffle(Array.from({ length: count }, (_, i) => i))
        .map((index) => [itemRng.id(6), index] as [string, number]);
      return { ref: itemRng.id(10), itemId: item.id, vars, choices };
    }),
  };
}

export function renderQuizView(spec: QuizSpec, variant: QuizVariant, locale: string): QuizView {
  const byId = new Map(spec.items.map((i) => [i.id, i]));
  return {
    kind: 'QUIZ',
    title: spec.title,
    intro: spec.intro,
    items: variant.items.map((v) => {
      const item = byId.get(v.itemId);
      if (!item) throw new Error(`Ítem ${v.itemId} no existe en la spec`);
      const prompt = renderTemplate(item.prompt, v.vars, locale);
      const mapped = (texts: string[]) =>
        v.choices.map(([id, index]) => ({
          id,
          text: renderTemplate(texts[index]!, v.vars, locale),
        }));
      return {
        ref: v.ref,
        kind: item.kind,
        prompt,
        options:
          item.kind === 'single' || item.kind === 'multiple' ? mapped(item.options) : undefined,
        steps: item.kind === 'order' ? mapped(item.steps) : undefined,
        unit: item.kind === 'numeric' ? item.unit : undefined,
      };
    }),
  };
}

// ─── Calificación (solo servidor) ─────────────────────────────────────────

export type QuizResponses = Record<string, unknown>;

export interface QuizItemResult {
  ref: string;
  correct: boolean;
  explanation?: string;
  /** Respuesta correcta en términos de la vista (ids opacos o valor). Se redacta según la política. */
  expected?: string | string[] | boolean | number;
}

export interface QuizResult {
  kind: 'QUIZ';
  score: number;
  correct: number;
  total: number;
  items: QuizItemResult[];
}

export function gradeQuiz(
  key: QuizKey,
  variant: QuizVariant,
  responses: QuizResponses,
): QuizResult {
  const keys = new Map(key.items.map((k) => [k.id, k]));
  const items = variant.items.map((v): QuizItemResult => {
    const k = keys.get(v.itemId);
    if (!k) throw new Error(`Key del ítem ${v.itemId} no encontrada`);
    const response = responses[v.ref];
    const idOf = (index: number) => v.choices.find(([, i]) => i === index)![0];
    const indexOf = new Map(v.choices);

    switch (k.kind) {
      case 'single':
      case 'multiple': {
        const picked = (Array.isArray(response) ? response : [response]).filter(
          (r): r is string => typeof r === 'string',
        );
        const pickedIdx = new Set(
          picked.map((id) => indexOf.get(id)).filter((i): i is number => i !== undefined),
        );
        const correct =
          pickedIdx.size === k.correct.length &&
          k.correct.every((i) => pickedIdx.has(i)) &&
          picked.length === pickedIdx.size;
        const expected = k.correct.map(idOf);
        return {
          ref: v.ref,
          correct,
          explanation: k.explanation,
          expected: k.kind === 'single' ? expected[0] : expected,
        };
      }
      case 'truefalse':
        return {
          ref: v.ref,
          correct: response === k.answer,
          explanation: k.explanation,
          expected: k.answer,
        };
      case 'order': {
        const given = Array.isArray(response) ? response.map((id) => indexOf.get(String(id))) : [];
        const correct =
          given.length === k.order.length &&
          k.order.every((specIndex, pos) => given[pos] === specIndex);
        return { ref: v.ref, correct, explanation: k.explanation, expected: k.order.map(idOf) };
      }
      case 'fill': {
        const value =
          typeof response === 'string'
            ? normalizeAnswer(response, { caseSensitive: k.caseSensitive })
            : null;
        const correct =
          value !== null &&
          k.accept.some((a) => normalizeAnswer(a, { caseSensitive: k.caseSensitive }) === value);
        return { ref: v.ref, correct, explanation: k.explanation, expected: k.accept[0] };
      }
      case 'numeric': {
        const expected = evaluate(k.answer, v.vars);
        const given = parseLooseNumber(response);
        const correct = given !== null && Math.abs(given - expected) <= k.tolerance + 1e-12;
        return {
          ref: v.ref,
          correct,
          explanation: k.explanation,
          expected: Number(expected.toFixed(6)),
        };
      }
    }
  });

  const correct = items.filter((i) => i.correct).length;
  return {
    kind: 'QUIZ',
    score: items.length ? correct / items.length : 0,
    correct,
    total: items.length,
    items,
  };
}

/** Aplica la política de revelado: sin respuesta correcta mientras queden intentos. */
export function redactQuizResult(result: QuizResult, reveal: boolean): QuizResult {
  if (reveal) return result;
  return { ...result, items: result.items.map(({ expected: _expected, ...rest }) => rest) };
}
