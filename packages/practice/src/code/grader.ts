import { createRng, type Rng } from '../rng';
import { sameOutput } from './compare';
import { runHtmlChecks, type HtmlCheckResult } from './html';
import { parseHtmlServer } from './html-server';
import type { CaseOutcome, CodeRunner } from './runner';
import type { ArgGen, CodeKey, CodeSpec } from './schema';

const DAY_MS = 86_400_000;

/** `index` = posición dentro del array que contiene al valor (para ids únicos en datasets). */
export function generateArg(gen: ArgGen, rng: Rng, index = 0): unknown {
  switch (gen.type) {
    case 'int':
      return rng.int(gen.min, gen.max);
    case 'float': {
      const decimals = gen.decimals ?? 2;
      return Number((gen.min + rng.next() * (gen.max - gen.min)).toFixed(decimals));
    }
    case 'bool':
      return rng.next() < 0.5;
    case 'pick':
      return structuredClone(rng.pick(gen.values));
    case 'string': {
      const alphabet = gen.alphabet ?? 'abcdefghijklmnopqrstuvwxyz';
      const length = rng.int(gen.minLength ?? 0, gen.maxLength);
      return Array.from({ length }, () => alphabet[rng.int(0, alphabet.length - 1)]).join('');
    }
    case 'array': {
      const length = rng.int(gen.minLength ?? 0, gen.maxLength);
      return Array.from({ length }, (_, i) => generateArg(gen.of, rng, i));
    }
    case 'object':
      return Object.fromEntries(
        Object.entries(gen.fields).map(([k, g]) => [k, generateArg(g, rng, index)]),
      );
    case 'const':
      return structuredClone(gen.value);
    case 'index':
      return index + (gen.offset ?? 1);
    case 'date': {
      const from = Date.parse(`${gen.from}T00:00:00Z`);
      const days = Math.max(0, Math.round((Date.parse(`${gen.to}T00:00:00Z`) - from) / DAY_MS));
      return new Date(from + rng.int(0, days) * DAY_MS).toISOString().slice(0, 10);
    }
  }
}

/** Casos ocultos de un intento: casos borde fijos + casos aleatorios con la semilla del intento. */
export function generateHiddenCases(key: CodeKey, seed: string): Array<{ args: unknown[] }> {
  const rng = createRng(`${seed}::hidden`);
  const random = Array.from({ length: key.count }, (_, i) => {
    const caseRng = rng.fork(`case-${i}`);
    return { args: key.args.map((g) => generateArg(g, caseRng)) };
  });
  return [...key.edgeCases, ...random];
}

export interface CodeVisibleResult {
  name?: string;
  args: unknown[];
  expected: unknown;
  ok: boolean;
  actual?: unknown;
  error?: string;
}

export interface CodeResult {
  kind: 'CODE';
  score: number;
  passed: number;
  total: number;
  compileError?: string;
  visible: CodeVisibleResult[];
  /** Solo HTML: resultado de cada comprobación visible. */
  checks?: HtmlCheckResult[];
  /**
   * De los ocultos solo se informa el conteo y, como pista, la entrada del primer fallo (nunca la salida esperada).
   * En HTML, la pista es el nombre del primer requisito oculto que no se cumple.
   */
  hidden: {
    passed: number;
    total: number;
    firstFailure?: { args: unknown[]; actual?: unknown; error?: string; check?: string };
  };
}

export class ReferenceSolutionError extends Error {}

export async function gradeCode(params: {
  spec: CodeSpec;
  key: CodeKey;
  seed: string;
  code: string;
  runner: CodeRunner;
}): Promise<CodeResult> {
  const { spec, key, seed, code, runner } = params;
  if (spec.language === 'html') return gradeHtml(spec, key, code);
  const hiddenCases = generateHiddenCases(key, seed);
  const visibleCases = spec.visibleTests.map((t) => ({ args: t.args }));
  const base = {
    language: spec.language,
    entry: spec.entry,
    timeoutMs: spec.timeoutMs,
    sql: spec.sql,
    signature: spec.signature,
  };

  const [student, reference] = await Promise.all([
    runner.run({ ...base, code, cases: [...visibleCases, ...hiddenCases] }),
    runner.run({ ...base, code: key.reference, cases: hiddenCases }),
  ]);

  const referenceFailure = reference.cases.find(
    (c): c is Extract<CaseOutcome, { ok: false }> => !c.ok,
  );
  if (reference.compileError || referenceFailure) {
    throw new ReferenceSolutionError(
      `La solución de referencia falla: ${reference.compileError ?? referenceFailure?.error}`,
    );
  }

  const total = visibleCases.length + hiddenCases.length;
  if (student.compileError) {
    return {
      kind: 'CODE',
      score: 0,
      passed: 0,
      total,
      compileError: student.compileError,
      visible: spec.visibleTests.map((t) => ({
        name: t.name,
        args: t.args,
        expected: t.expected,
        ok: false,
      })),
      hidden: { passed: 0, total: hiddenCases.length },
    };
  }

  const visible: CodeVisibleResult[] = spec.visibleTests.map((t, i) => {
    const outcome = student.cases[i];
    if (!outcome)
      return {
        name: t.name,
        args: t.args,
        expected: t.expected,
        ok: false,
        error: 'Sin resultado',
      };
    if (!outcome.ok)
      return { name: t.name, args: t.args, expected: t.expected, ok: false, error: outcome.error };
    return {
      name: t.name,
      args: t.args,
      expected: t.expected,
      ok: sameOutput(spec, outcome.value, t.expected),
      actual: outcome.value,
    };
  });

  let hiddenPassed = 0;
  let firstFailure: CodeResult['hidden']['firstFailure'];
  hiddenCases.forEach((c, i) => {
    const outcome = student.cases[visibleCases.length + i];
    const expected = reference.cases[i] as { ok: true; value: unknown };
    const ok = Boolean(outcome?.ok && sameOutput(spec, outcome.value, expected.value));
    if (ok) hiddenPassed++;
    else if (!firstFailure) {
      firstFailure = outcome?.ok
        ? { args: c.args, actual: outcome.value }
        : { args: c.args, error: outcome?.error ?? 'Sin resultado' };
    }
  });

  const passed = visible.filter((v) => v.ok).length + hiddenPassed;
  return {
    kind: 'CODE',
    score: total ? passed / total : 0,
    passed,
    total,
    visible,
    hidden: { passed: hiddenPassed, total: hiddenCases.length, firstFailure },
  };
}

/** HTML/CSS: el documento se analiza (nunca se ejecuta) y se contrasta con las comprobaciones. */
async function gradeHtml(spec: CodeSpec, key: CodeKey, code: string): Promise<CodeResult> {
  const doc = await parseHtmlServer(code);
  const checks = runHtmlChecks(doc, spec.html?.checks ?? []);
  const hidden = runHtmlChecks(doc, key.htmlChecks ?? []);
  const hiddenPassed = hidden.filter((c) => c.ok).length;
  const passed = checks.filter((c) => c.ok).length + hiddenPassed;
  const total = checks.length + hidden.length;
  const firstFailure = hidden.find((c) => !c.ok);
  return {
    kind: 'CODE',
    score: total ? passed / total : 0,
    passed,
    total,
    visible: [],
    checks,
    hidden: {
      passed: hiddenPassed,
      total: hidden.length,
      firstFailure: firstFailure ? { args: [], check: firstFailure.name } : undefined,
    },
  };
}

async function verifyHtmlReference(spec: CodeSpec, key: CodeKey): Promise<string[]> {
  const all = [...(spec.html?.checks ?? []), ...(key.htmlChecks ?? [])];
  const issues = runHtmlChecks(await parseHtmlServer(key.reference), all)
    .filter((c) => !c.ok)
    .map((c) => `hidden.reference: no cumple «${c.name}» (${JSON.stringify(c.failure)})`);
  // Si el código inicial ya lo cumple todo, el ejercicio no exige nada.
  if (runHtmlChecks(await parseHtmlServer(spec.starter), all).every((c) => c.ok))
    issues.push('starter: el código inicial ya cumple todas las comprobaciones');
  return issues;
}

/** Verificación de autoría: la referencia debe pasar los tests visibles. HTML no necesita runner. */
export async function verifyReference(
  spec: CodeSpec,
  key: CodeKey,
  runner?: CodeRunner,
): Promise<string[]> {
  if (spec.language === 'html') return verifyHtmlReference(spec, key);
  if (!runner) throw new Error(`verifyReference: ${spec.language} necesita un runner`);
  const result = await runner.run({
    language: spec.language,
    entry: spec.entry,
    timeoutMs: spec.timeoutMs,
    sql: spec.sql,
    signature: spec.signature,
    code: key.reference,
    cases: [
      ...spec.visibleTests.map((t) => ({ args: t.args })),
      ...generateHiddenCases(key, 'verify'),
    ],
  });
  if (result.compileError) return [`hidden.reference: ${result.compileError}`];
  const issues: string[] = [];
  spec.visibleTests.forEach((t, i) => {
    const outcome = result.cases[i];
    if (!outcome?.ok)
      issues.push(`visibleTests[${i}]: la referencia lanza ${outcome?.error ?? 'error'}`);
    else if (!sameOutput(spec, outcome.value, t.expected)) {
      issues.push(
        `visibleTests[${i}]: se espera ${JSON.stringify(t.expected)} pero la referencia devuelve ${JSON.stringify(outcome.value)}`,
      );
    }
  });
  result.cases.slice(spec.visibleTests.length).forEach((outcome, i) => {
    if (!outcome.ok) issues.push(`hidden[${i}]: la referencia lanza ${outcome.error}`);
  });
  return issues;
}
