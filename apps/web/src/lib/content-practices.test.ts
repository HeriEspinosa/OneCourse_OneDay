import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  compilePractice,
  verifyReference,
  type CodeKey,
  type CodeSpec,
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

  // Cada práctica lanza procesos reales (node/python): en paralelo y con margen para máquinas lentas.
  it.concurrent.each(practices.map((p) => [p.name, p.authoring] as const))(
    '%s: la referencia pasa sus tests',
    async (_name, authoring) => {
      expect(await practiceIssues(compilePractice(authoring))).toEqual([]);
    },
    60_000,
  );
});
