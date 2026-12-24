import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  compilePractice,
  isCompiledLanguage,
  verifyReference,
  type CodeKey,
  type CodeSpec,
  type CompiledLanguage,
  type CompiledPractice,
} from '@one/practice';
import { createLocalRunner } from '@one/practice/runners/local';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

/**
 * Valida las prácticas de código de `content/` tal como las verá la plataforma, sin base de datos.
 *
 * La práctica se guarda en una columna `jsonb` y Postgres no conserva el orden de las claves de los
 * objetos. Un ejercicio cuyo resultado dependa de ese orden parece correcto en el YAML, pero el
 * ONE Check lo rechaza al importar. Aquí se reordenan las claves igual que Postgres para detectarlo antes.
 */

const coursesDir = path.resolve(import.meta.dirname, '../../../../content/courses');

/** Orden de claves de `jsonb`: primero por longitud en bytes y, si empatan, byte a byte. */
function compareJsonbKeys(a: string, b: string): number {
  return (
    Buffer.byteLength(a) - Buffer.byteLength(b) || Buffer.compare(Buffer.from(a), Buffer.from(b))
  );
}

/** Devuelve el valor como saldría de una columna `jsonb`. */
function throughJsonb(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(throughJsonb);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => compareJsonbKeys(a, b))
      .map(([key, child]) => [key, throughJsonb(child)]),
  );
}

/** Errores de la práctica: los del esquema más los de la solución de referencia en cada idioma. */
async function practiceIssues(compiled: CompiledPractice): Promise<string[]> {
  const issues = [...compiled.issues];
  const verified = new Set<string>();
  for (const [locale, entry] of Object.entries(compiled.locales)) {
    const spec = entry.spec as CodeSpec;
    const key = entry.key as CodeKey;
    // Los idiomas suelen compartir código y tests: solo se ejecuta otra vez si cambia algo que influya.
    const { title: _title, instructions: _instructions, starter, ...executable } = spec;
    const fingerprint = JSON.stringify([
      executable,
      key,
      spec.language === 'html' ? starter : null,
    ]);
    if (verified.has(fingerprint)) continue;
    verified.add(fingerprint);
    issues.push(...(await verifyReference(spec, key, runner)).map((i) => `[${locale}] ${i}`));
  }
  return issues;
}

const runner = createLocalRunner();

/** Programa mínimo por lenguaje compilado: si no compila, el problema es de la máquina, no del curso. */
const PROBES: Record<CompiledLanguage, { code: string; entry: string }> = {
  rust: { code: 'fn one(x: i64) -> i64 { x }', entry: 'one' },
  go: { code: 'func one(x int) int { return x }', entry: 'one' },
  csharp: {
    code: 'public static class Solution { public static long One(long x) => x; }',
    entry: 'One',
  },
};
const toolchains = new Map<CompiledLanguage, Promise<string | undefined>>();

/**
 * Motivo por el que la toolchain de un lenguaje compilado no funciona aquí (o undefined si funciona).
 * En CI la toolchain está fijada (ver .github/workflows/ci.yml), así que allí estas prácticas se
 * verifican siempre; en una máquina sin compilador, se omiten indicando el motivo.
 */
function toolchainProblem(language: CompiledLanguage): Promise<string | undefined> {
  let probe = toolchains.get(language);
  if (!probe) {
    probe = runner
      .run({
        language,
        ...PROBES[language],
        cases: [{ args: [1] }],
        timeoutMs: 5000,
        signature: { params: ['int'], returns: 'int' },
      })
      .then((result) => result.compileError?.split('\n')[0]);
    toolchains.set(language, probe);
  }
  return probe;
}

/** Lenguaje de una práctica CODE ya compilada (es el mismo en todos los idiomas). */
function languageOf(compiled: CompiledPractice): string | undefined {
  const [entry] = Object.values(compiled.locales);
  return entry ? (entry.spec as CodeSpec).language : undefined;
}

const practices = globSync('*/*/practice.yaml', { cwd: coursesDir })
  .map((file) => ({
    name: path.dirname(file).replaceAll('\\', '/'),
    // Ida y vuelta por JSON: lo que no es representable en JSON tampoco llega a la base.
    authoring: throughJsonb(
      JSON.parse(JSON.stringify(parse(readFileSync(path.join(coursesDir, file), 'utf8')))),
    ) as { type?: string },
  }))
  .filter(({ authoring }) => authoring.type === 'CODE')
  .sort((a, b) => a.name.localeCompare(b.name));

describe('orden de claves de jsonb', () => {
  it('ordena por longitud y después por bytes, también en objetos anidados', () => {
    const value = { modes: { light: 1, dark: 2, brand: 3 }, a: [{ bb: 1, a: 2 }] };
    expect(JSON.stringify(throughJsonb(value))).toBe(
      '{"a":[{"a":2,"bb":1}],"modes":{"dark":2,"brand":3,"light":1}}',
    );
  });
});

describe('prácticas de código de content/', () => {
  it('encuentra las prácticas del catálogo', () => {
    expect(practices.length).toBeGreaterThan(0);
  });

  // Cada práctica lanza procesos reales (node/python/compiladores): en paralelo y con margen para
  // máquinas lentas. Con tests concurrentes hay que usar el `expect` del contexto.
  it.concurrent.for(practices.map((p) => [p.name, p.authoring] as const))(
    '%s: la referencia pasa sus tests',
    { timeout: 120_000 },
    async ([, authoring], { expect: check, skip }) => {
      const compiled = compilePractice(authoring);
      const language = languageOf(compiled);
      if (language && isCompiledLanguage(language)) {
        const problem = await toolchainProblem(language);
        if (problem) skip(`toolchain de ${language} no disponible en esta máquina: ${problem}`);
      }
      check(await practiceIssues(compiled)).toEqual([]);
    },
  );
});
