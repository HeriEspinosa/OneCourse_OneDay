import { describe, expect, it } from 'vitest';
import { compilePractice } from '../practice';
import { generateHiddenCases, gradeCode, verifyReference } from './grader';
import { createLocalRunner } from './runners/local-runner';
import type { CodeKey, CodeSpec } from './schema';

const runner = createLocalRunner();

function exercise(language: 'javascript' | 'typescript' | 'python', reference: string) {
  const result = compilePractice({
    type: 'CODE',
    shared: {
      language,
      entry: 'sum_even',
      visibleTests: [
        { args: [[1, 2, 3, 4]], expected: 6 },
        { args: [[]], expected: 0 },
      ],
      hidden: {
        count: 6,
        args: [{ type: 'array', of: { type: 'int', min: -20, max: 20 }, maxLength: 10 }],
        edgeCases: [{ args: [[-2, -3]] }],
        reference,
      },
    },
    content: { es: { instructions: 'Suma los números pares.' } },
  });
  expect(result.issues).toEqual([]);
  return { spec: result.locales.es!.spec as CodeSpec, key: result.locales.es!.key as CodeKey };
}

const JS_REF =
  'function sum_even(xs) { return xs.filter((n) => n % 2 === 0).reduce((a, b) => a + b, 0); }';
const PY_REF = 'def sum_even(xs):\n    return sum(n for n in xs if n % 2 == 0)\n';

describe('code grader', () => {
  it('genera casos ocultos deterministas por semilla', () => {
    const { key } = exercise('javascript', JS_REF);
    expect(generateHiddenCases(key, 'a')).toEqual(generateHiddenCases(key, 'a'));
    expect(generateHiddenCases(key, 'a')).not.toEqual(generateHiddenCases(key, 'b'));
    expect(generateHiddenCases(key, 'a')[0]).toEqual({ args: [[-2, -3]] });
  });

  it('aprueba una solución correcta (JavaScript)', async () => {
    const { spec, key } = exercise('javascript', JS_REF);
    const result = await gradeCode({
      spec,
      key,
      seed: 'ok',
      runner,
      code: 'const sum_even = (xs) => xs.reduce((s, n) => (n % 2 === 0 ? s + n : s), 0);',
    });
    expect(result.compileError).toBeUndefined();
    expect(result.score).toBe(1);
    expect(result.hidden).toEqual({ passed: 7, total: 7 });
  });

  it('detecta la trampa de codificar solo los tests visibles', async () => {
    const { spec, key } = exercise('javascript', JS_REF);
    const cheat = 'function sum_even(xs) { return xs.length === 4 ? 6 : 0; }';
    const result = await gradeCode({ spec, key, seed: 'cheat', runner, code: cheat });
    expect(result.visible.every((v) => v.ok)).toBe(true);
    expect(result.hidden.passed).toBeLessThan(result.hidden.total);
    expect(result.hidden.firstFailure?.args).toBeDefined();
    // Nunca se revela la salida esperada de un caso oculto
    expect(JSON.stringify(result.hidden)).not.toContain('expected');
  });

  it('corta los bucles infinitos', async () => {
    const { spec, key } = exercise('javascript', JS_REF);
    const result = await gradeCode({
      spec,
      key: { ...key, count: 1, edgeCases: [] },
      seed: 'loop',
      runner,
      code: 'function sum_even() { while (true) {} }',
    });
    expect(result.score).toBe(0);
    expect(result.visible[0]!.error).toMatch(/Tiempo agotado/);
  }, 20_000);

  it('soporta TypeScript', async () => {
    const { spec, key } = exercise('typescript', JS_REF);
    const code =
      'function sum_even(xs: number[]): number { return xs.filter((n): boolean => n % 2 === 0).reduce((a: number, b: number) => a + b, 0); }';
    expect((await gradeCode({ spec, key, seed: 'ts', runner, code })).score).toBe(1);
  });

  it('soporta Python', async () => {
    const { spec, key } = exercise('python', PY_REF);
    expect(await verifyReference(spec, key, runner)).toEqual([]);
    const wrong = await gradeCode({
      spec,
      key,
      seed: 'py',
      runner,
      code: 'def sum_even(xs):\n    return sum(xs)\n',
    });
    expect(wrong.score).toBeLessThan(1);
  }, 30_000);

  it('informa errores de compilación sin romper', async () => {
    const { spec, key } = exercise('javascript', JS_REF);
    const result = await gradeCode({ spec, key, seed: 'x', runner, code: 'function sum_even( {' });
    expect(result.compileError).toMatch(/SyntaxError/);
    expect(result.score).toBe(0);
  });

  it('verifica que la referencia del autor pase los tests visibles', async () => {
    const { spec, key } = exercise('javascript', 'function sum_even(xs) { return 1; }');
    expect((await verifyReference(spec, key, runner))[0]).toMatch(/visibleTests\[0\]/);
  });
});
