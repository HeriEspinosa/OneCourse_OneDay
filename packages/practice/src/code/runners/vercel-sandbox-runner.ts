import { Sandbox } from '@vercel/sandbox';
import { JS_HARNESS, PY_HARNESS } from '../harness';
import { totalBudgetMs, type CodeRunRequest, type CodeRunResult, type CodeRunner } from '../runner';
import { createSqlRunner } from './sql-runner';

/**
 * Runner de PRODUCCIÓN: cada ejecución corre en una microVM efímera de Vercel Sandbox,
 * sin red (deny-all) y con tiempo acotado. Es la frontera de aislamiento real.
 *
 * Autenticación: en Vercel usa el token OIDC automáticamente (VERCEL_OIDC_TOKEN).
 */
export function createVercelSandboxRunner(): CodeRunner {
  let sql: CodeRunner | undefined;
  return {
    name: 'vercel-sandbox',
    isolated: true,
    async run(request: CodeRunRequest): Promise<CodeRunResult> {
      // SQL no necesita microVM: PGlite (WebAssembly) no tiene acceso al host ni a la red.
      if (request.language === 'sql') return (sql ??= createSqlRunner()).run(request);
      const python = request.language === 'python';
      const budget = totalBudgetMs(request);
      const sandbox = await Sandbox.create({
        image: python ? 'vercel/sandbox/python:3.14' : 'vercel/sandbox/node:24',
        timeout: budget + 30_000,
        resources: { vcpus: 1 },
        networkPolicy: 'deny-all',
      });
      try {
        const harness = python ? 'harness.py' : 'harness.mjs';
        await sandbox.writeFiles([
          { path: `/tmp/one/${harness}`, content: python ? PY_HARNESS : JS_HARNESS },
          { path: '/tmp/one/request.json', content: JSON.stringify(request) },
        ]);
        const result = await sandbox.runCommand({
          cmd: python ? 'python3' : 'node',
          args: python ? ['-I', `/tmp/one/${harness}`] : ['--no-warnings', `/tmp/one/${harness}`],
          env: { ONE_REQUEST_FILE: '/tmp/one/request.json' },
          signal: AbortSignal.timeout(budget),
        });
        const stdout = await result.stdout();
        try {
          return JSON.parse(stdout) as CodeRunResult;
        } catch {
          const stderr = await result.stderr();
          return {
            cases: request.cases.map(() => ({
              ok: false as const,
              error: 'Ejecución interrumpida',
              ms: 0,
            })),
            compileError:
              stderr.trim().split('\n').slice(-3).join('\n') || 'Ejecución interrumpida',
          };
        }
      } finally {
        await sandbox.stop().catch(() => undefined);
      }
    },
  };
}
