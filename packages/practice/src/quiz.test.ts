import { describe, expect, it } from 'vitest';
import { evaluate } from './expr';
import { compilePractice } from './practice';
import {
  createQuizVariant,
  gradeQuiz,
  redactQuizResult,
  renderQuizView,
  type QuizKey,
  type QuizSpec,
} from './quiz';
import { parseLooseNumber, renderTemplate } from './text';

const authoring = {
  type: 'QUIZ',
  content: {
    es: {
      itemsPerAttempt: 4,
      items: [
        {
          id: 'map',
          kind: 'single',
          prompt: '¿Qué devuelve [1,2,3].map(x => x * 2)?',
          options: [{ text: '[2, 4, 6]', correct: true }, { text: '[1, 2, 3]' }, { text: '6' }],
          explanation: 'map crea un array nuevo transformando cada elemento.',
        },
        {
          id: 'falsy',
          kind: 'multiple',
          prompt: '¿Cuáles son falsy?',
          options: [
            { text: '0', correct: true },
            { text: '""', correct: true },
            { text: '"0"' },
            { text: '[]' },
          ],
        },
        {
          id: 'tf',
          kind: 'truefalse',
          prompt: 'const impide reasignar la variable.',
          answer: true,
        },
        {
          id: 'git',
          kind: 'order',
          prompt: 'Ordena',
          steps: ['git add', 'git commit', 'git push'],
        },
        { id: 'branch-cmd', kind: 'fill', prompt: 'git ___ crea ramas', accept: ['branch'] },
        {
          id: 'price',
          kind: 'numeric',
          prompt: 'Precio {p} con {d}% de descuento',
          vars: { p: { min: 100, max: 200, step: 10 }, d: { min: 10, max: 30, step: 5 } },
          answer: 'p * (1 - d / 100)',
          unit: 'USD',
        },
      ],
    },
  },
};

function compiled() {
  const result = compilePractice(authoring);
  expect(result.issues).toEqual([]);
  const { spec, key } = result.locales.es!;
  return { spec: spec as QuizSpec, key: key as QuizKey };
}

describe('quiz', () => {
  it('la spec no contiene respuestas y la key sí', () => {
    const { spec, key } = compiled();
    const specJson = JSON.stringify(spec);
    expect(specJson).not.toContain('correct');
    expect(specJson).not.toContain('explanation');
    expect(specJson).not.toContain('p * (1 - d / 100)');
    expect(specJson).not.toContain('accept');
    // los pasos de "order" se guardan desordenados en la spec
    const order = spec.items.find((i) => i.id === 'git');
    expect(order && 'steps' in order && order.steps).not.toEqual([
      'git add',
      'git commit',
      'git push',
    ]);
    expect(key.items).toHaveLength(6);
  });

  it('la variante es determinista por semilla y distinta entre semillas', () => {
    const { spec } = compiled();
    expect(createQuizVariant(spec, 'seed-a')).toEqual(createQuizVariant(spec, 'seed-a'));
    expect(createQuizVariant(spec, 'seed-a')).not.toEqual(createQuizVariant(spec, 'seed-b'));
    expect(createQuizVariant(spec, 'seed-a').items).toHaveLength(4);
  });

  it('la vista no expone ids reales ni respuestas', () => {
    const { spec } = compiled();
    const variant = createQuizVariant(spec, 'view');
    const view = renderQuizView(spec, variant, 'es');
    const json = JSON.stringify(view);
    for (const id of ['map', 'falsy', 'tf', 'git', 'branch-cmd', 'price'])
      expect(json).not.toContain(`"${id}"`);
    expect(json).not.toContain('correct');
    expect(json).not.toContain('{p}');
  });

  it('califica en el servidor: todo correcto → score 1', () => {
    const { spec, key } = compiled();
    for (const seed of ['s1', 's2', 's3', 's4', 's5']) {
      const variant = createQuizVariant(spec, seed);
      const perfect = redactQuizResult(gradeQuiz(key, variant, {}), true);
      // Usa las respuestas esperadas (en términos de la vista) como respuestas del estudiante.
      const responses = Object.fromEntries(perfect.items.map((i) => [i.ref, i.expected]));
      const result = gradeQuiz(key, variant, responses);
      expect(result.score).toBe(1);
    }
  });

  it('respuestas vacías o manipuladas no puntúan', () => {
    const { spec, key } = compiled();
    const variant = createQuizVariant(spec, 'tamper');
    const forged = Object.fromEntries(variant.items.map((i) => [i.ref, ['0', '1', 'map', true]]));
    expect(gradeQuiz(key, variant, forged).correct).toBe(0);
    expect(gradeQuiz(key, variant, {}).score).toBe(0);
  });

  it('las respuestas no se revelan hasta que la política lo permita', () => {
    const { spec, key } = compiled();
    const variant = createQuizVariant(spec, 'redact');
    const result = redactQuizResult(gradeQuiz(key, variant, {}), false);
    expect(result.items.every((i) => !('expected' in i))).toBe(true);
  });
});

describe('expr / text', () => {
  it('evalúa expresiones sin eval', () => {
    expect(evaluate('p * (1 - d / 100)', { p: 150, d: 20 })).toBe(120);
    expect(evaluate('-2^2')).toBe(-4);
    expect(evaluate('2^3^2')).toBe(512);
    expect(evaluate('round(10 / 3, 2) + max(1, 4)')).toBe(7.33);
    expect(() => evaluate('process.exit()')).toThrow();
    expect(() => evaluate('x + 1')).toThrow('Variable desconocida');
  });

  it('renderiza plantillas y entiende números escritos a mano', () => {
    expect(renderTemplate('Total: {=a*b} ({a}×{b})', { a: 1.5, b: 4 })).toBe('Total: 6 (1,5×4)');
    expect(parseLooseNumber('1.234,5')).toBe(1234.5);
    expect(parseLooseNumber('1,234.5')).toBe(1234.5);
    expect(parseLooseNumber('12,5')).toBe(12.5);
    expect(parseLooseNumber('$ 120')).toBe(120);
    expect(parseLooseNumber('abc')).toBeNull();
  });
});

describe('compilePractice', () => {
  it('reporta errores de autoría con ruta legible', () => {
    const bad = compilePractice({
      type: 'QUIZ',
      content: {
        es: {
          items: [
            { id: 'a', kind: 'single', prompt: 'x', options: [{ text: 'a' }, { text: 'b' }] },
          ],
        },
      },
    });
    expect(bad.issues[0]).toMatch(
      /^\[es\] items\.0: una pregunta "single" necesita exactamente una opción correcta/,
    );
  });

  it('aplica settings por defecto según el tipo', () => {
    expect(compiled() && compilePractice(authoring).settings).toMatchObject({
      passThreshold: 0.8,
      maxAttemptsPerDay: 5,
    });
  });
});
