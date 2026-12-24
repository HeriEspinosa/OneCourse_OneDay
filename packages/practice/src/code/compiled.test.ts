/**
 * Pruebas de integración de Rust, Go y C# (runner local o, con ONE_SANDBOX_IMAGE, el de producción).
 *
 * Compilan y ejecutan de verdad, así que necesitan la toolchain instalada en la máquina. Si un
 * lenguaje no compila un programa trivial (toolchain ausente o incompleta), sus pruebas se omiten
 * y el motivo queda en la salida de Vitest.
 *
 * Con ONE_SANDBOX_IMAGE (imagen de infra/sandbox-images/compiled construida en local), las mismas
 * pruebas usan el runner de producción sobre un contenedor Docker sin red, con el aislamiento real.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { CodeRunRequest, CodeRunResult } from './runner';
import { createLocalRunner } from './runners/local-runner';
import { createDockerMicroVm } from './runners/testing/docker-micro-vm';
import { createVercelSandboxRunner } from './runners/vercel-sandbox-runner';
import type { CompiledLanguage } from './signature';

const image = process.env.ONE_SANDBOX_IMAGE?.trim();
const runner = image
  ? createVercelSandboxRunner({ compiledImage: image, createVm: createDockerMicroVm })
  : createLocalRunner();

interface Fixture {
  entry: string;
  sum: string;
  panic: string;
  loop: string;
  broken: string;
  stats: string;
}

const FIXTURES: Record<CompiledLanguage, Fixture> = {
  rust: {
    entry: 'total',
    sum: 'fn total(xs: Vec<i64>) -> i64 {\n    xs.iter().sum()\n}',
    panic: 'fn total(xs: Vec<i64>) -> i64 {\n    xs[10]\n}',
    loop: 'fn total(_xs: Vec<i64>) -> i64 {\n    loop {}\n}',
    broken: 'fn total(xs: Vec<i64>) -> i64 {\n    y\n}',
    stats:
      'use std::collections::HashMap;\nfn total(groups: HashMap<String, Vec<f64>>) -> HashMap<String, f64> {\n    groups.into_iter().map(|(k, v)| (k, v.iter().sum::<f64>() / v.len() as f64)).collect()\n}',
  },
  go: {
    entry: 'total',
    sum: 'package main\n\nfunc total(xs []int) int {\n\ts := 0\n\tfor _, x := range xs {\n\t\ts += x\n\t}\n\treturn s\n}',
    panic: 'package main\n\nfunc total(xs []int) int {\n\treturn xs[10]\n}',
    loop: 'package main\n\nfunc total(xs []int) int {\n\tfor {\n\t}\n}',
    broken: 'package main\n\nfunc total(xs []int) int {\n\treturn y\n}',
    stats:
      'package main\n\nfunc total(groups map[string][]float64) map[string]float64 {\n\tout := map[string]float64{}\n\tfor k, v := range groups {\n\t\ts := 0.0\n\t\tfor _, x := range v {\n\t\t\ts += x\n\t\t}\n\t\tout[k] = s / float64(len(v))\n\t}\n\treturn out\n}',
  },
  csharp: {
    entry: 'Total',
    sum: 'using System.Collections.Generic;\npublic static class Solution\n{\n    public static long Total(List<long> xs) { long s = 0; foreach (var x in xs) s += x; return s; }\n}',
    panic:
      'using System.Collections.Generic;\npublic static class Solution\n{\n    public static long Total(List<long> xs) => xs[10];\n}',
    loop: 'using System.Collections.Generic;\npublic static class Solution\n{\n    public static long Total(List<long> xs) { while (true) { } }\n}',
    broken:
      'using System.Collections.Generic;\npublic static class Solution\n{\n    public static long Total(List<long> xs) => y;\n}',
    stats:
      'using System.Collections.Generic;\nusing System.Linq;\npublic static class Solution\n{\n    public static Dictionary<string, double> Total(Dictionary<string, List<double>> groups) => groups.ToDictionary(g => g.Key, g => g.Value.Average());\n}',
  },
};

const SUM_SIGNATURE = { params: ['int[]'], returns: 'int' };

function request(language: CompiledLanguage, code: string, cases: unknown[][]): CodeRunRequest {
  return {
    language,
    code,
    entry: FIXTURES[language].entry,
    cases: cases.map((args) => ({ args })),
    timeoutMs: 1500,
    signature: SUM_SIGNATURE,
  };
}

describe.each(['rust', 'go', 'csharp'] as const)(`runner ${runner.name}: %s`, (language) => {
  const fx = FIXTURES[language];
  let unavailable: string | undefined;

  beforeAll(async () => {
    const probe = await runner.run(request(language, fx.sum, [[[1]]]));
    if (probe.compileError) unavailable = probe.compileError.split('\n')[0];
  }, 180_000);

  const skipIfUnavailable = (ctx: { skip: (note?: string) => void }) => {
    if (unavailable) ctx.skip(`toolchain de ${language} no disponible: ${unavailable}`);
  };

  it('compila, convierte los argumentos y devuelve el resultado', async (ctx) => {
    skipIfUnavailable(ctx);
    const result = await runner.run(request(language, fx.sum, [[[1, 2, 3]], [[]], [[-5, 5]]]));
    expect(result.compileError).toBeUndefined();
    expect(result.cases.map((c) => (c.ok ? c.value : c.error))).toEqual([6, 0, 0]);
  }, 180_000);

  it('un fallo en un caso no detiene los demás', async (ctx) => {
    skipIfUnavailable(ctx);
    const result = await runner.run(
      request(language, fx.panic, [[[1, 2]], [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 42]]]),
    );
    expect(result.cases[0]?.ok).toBe(false);
    expect(result.cases[1]).toMatchObject({ ok: true, value: 42 });
  }, 180_000);

  it('corta los bucles infinitos con el tiempo máximo por caso', async (ctx) => {
    skipIfUnavailable(ctx);
    const result: CodeRunResult = await runner.run(request(language, fx.loop, [[[1]], [[2]]]));
    expect(result.cases).toHaveLength(2);
    for (const c of result.cases) {
      expect(c.ok).toBe(false);
      if (!c.ok) expect(c.error).toMatch(/Tiempo agotado|interrumpida/);
    }
  }, 180_000);

  it('devuelve el error de compilación sin rutas temporales', async (ctx) => {
    skipIfUnavailable(ctx);
    const result = await runner.run(request(language, fx.broken, [[[1]]]));
    expect(result.compileError).toMatch(/solution\.(rs|go|cs)/);
    expect(result.compileError).not.toMatch(/one-run-/);
  }, 180_000);

  it('admite mapas y listas anidadas', async (ctx) => {
    skipIfUnavailable(ctx);
    const result = await runner.run({
      ...request(language, fx.stats, [[{ a: [1, 2, 3], b: [10] }]]),
      signature: { params: ['map<float[]>'], returns: 'map<float>' },
    });
    expect(result.compileError).toBeUndefined();
    expect(result.cases[0]).toMatchObject({ ok: true, value: { a: 2, b: 10 } });
  }, 180_000);
});
