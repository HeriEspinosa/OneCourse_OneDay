import { Sandbox } from '@vercel/sandbox';
import { cleanCompilerOutput, planCompiled } from '../compiled';
import { JS_HARNESS, PY_HARNESS } from '../harness';
import {
  COMPILE_BUDGET_MS,
  completeCases,
  interruptedResult,
  totalBudgetMs,
  type CodeRunRequest,
  type CodeRunResult,
  type CodeRunner,
} from '../runner';
import { isCompiledLanguage, type CompiledLanguage } from '../signature';
import { createSqlRunner } from './sql-runner';

export interface VercelSandboxRunnerOptions {
  /**
   * Imagen propia (Vercel Container Registry) con rustc, Go y el SDK de .NET instalados.
   * Vercel no ofrece imágenes gestionadas para esos lenguajes: se construye con
   * `infra/sandbox-images/compiled/Dockerfile`. Sin ella, Rust, Go y C# no están disponibles.
   */
  compiledImage?: string;
}

/** Directorio de trabajo dentro de la microVM. */
const WORK_DIR = '/tmp/one';

/**
 * Runner de PRODUCCIÓN: cada ejecución corre en una microVM efímera de Vercel Sandbox,
 * sin red (deny-all) y con tiempo acotado. Es la frontera de aislamiento real.
 *
 * Autenticación: en Vercel usa el token OIDC automáticamente (VERCEL_OIDC_TOKEN).
 */
export function createVercelSandboxRunner(options: VercelSandboxRunnerOptions = {}): CodeRunner {
  let sql: CodeRunner | undefined;
  return {
    name: 'vercel-sandbox',
    isolated: true,
    async run(request: CodeRunRequest): Promise<CodeRunResult> {
      // SQL no necesita microVM: PGlite (WebAssembly) no tiene acceso al host ni a la red.
      if (request.language === 'sql') return (sql ??= createSqlRunner()).run(request);
      if (isCompiledLanguage(request.language))
        return runCompiled(request.language, request, options.compiledImage);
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
          { path: `${WORK_DIR}/${harness}`, content: python ? PY_HARNESS : JS_HARNESS },
          { path: `${WORK_DIR}/request.json`, content: JSON.stringify(request) },
        ]);
        const result = await sandbox.runCommand({
          cmd: python ? 'python3' : 'node',
          args: python
            ? ['-I', `${WORK_DIR}/${harness}`]
            : ['--no-warnings', `${WORK_DIR}/${harness}`],
          env: { ONE_REQUEST_FILE: `${WORK_DIR}/request.json` },
          signal: AbortSignal.timeout(budget),
        });
        const stdout = await result.stdout();
        try {
          return JSON.parse(stdout) as CodeRunResult;
        } catch {
          const stderr = await result.stderr();
          return interruptedResult(
            request,
            stderr.trim().split('\n').slice(-3).join('\n') || 'Ejecución interrumpida',
          );
        }
      } finally {
        await sandbox.stop().catch(() => undefined);
      }
    },
  };
}

/** Rust, Go y C#: compilar y ejecutar dentro de la misma microVM, en dos comandos separados. */
async function runCompiled(
  language: CompiledLanguage,
  request: CodeRunRequest,
  image: string | undefined,
): Promise<CodeRunResult> {
  if (!image)
    return {
      cases: [],
      compileError:
        'Este lenguaje todavía no está disponible en el entorno de ejecución (falta SANDBOX_IMAGE_COMPILED).',
    };
  const plan = planCompiled(language, request, { dir: WORK_DIR, windows: false });
  if ('error' in plan) return { cases: [], compileError: plan.error };
  const compileBudget = COMPILE_BUDGET_MS[language];
  const runBudget = totalBudgetMs(request);
  const sandbox = await Sandbox.create({
    image,
    timeout: compileBudget + runBudget + 30_000,
    resources: { vcpus: 2 },
    networkPolicy: 'deny-all',
  });
  try {
    await sandbox.writeFiles([
      ...plan.files.map((f) => ({ path: `${WORK_DIR}/${f.name}`, content: f.content })),
      { path: `${WORK_DIR}/request.json`, content: plan.requestJson },
    ]);
    const compiled = await sandbox.runCommand({
      cmd: plan.compile.cmd,
      args: plan.compile.args,
      cwd: WORK_DIR,
      env: {
        GOTOOLCHAIN: 'local',
        GOFLAGS: '-buildvcs=false',
        CGO_ENABLED: '0',
        DOTNET_CLI_TELEMETRY_OPTOUT: '1',
        DOTNET_NOLOGO: '1',
        DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1',
        CARGO_TERM_COLOR: 'never',
      },
      signal: AbortSignal.timeout(compileBudget),
    });
    if (compiled.exitCode !== 0) {
      const output = `${await compiled.stdout()}\n${await compiled.stderr()}`;
      return { cases: [], compileError: cleanCompilerOutput(output, WORK_DIR) };
    }
    const ran = await sandbox.runCommand({
      cmd: plan.run.cmd,
      args: plan.run.args,
      cwd: WORK_DIR,
      env: {
        ONE_REQUEST_FILE: `${WORK_DIR}/request.json`,
        ONE_RESULT_FILE: `${WORK_DIR}/result.json`,
        DOTNET_CLI_TELEMETRY_OPTOUT: '1',
        DOTNET_NOLOGO: '1',
      },
      signal: AbortSignal.timeout(runBudget),
    });
    const buffer = await sandbox.readFileToBuffer({ path: `${WORK_DIR}/result.json` });
    try {
      if (!buffer) throw new Error('sin resultado');
      const result = JSON.parse(buffer.toString('utf8')) as CodeRunResult;
      return completeCases(result, request);
    } catch {
      const stderr = await ran.stderr();
      return interruptedResult(request, stderr.trim().split('\n').slice(-3).join('\n'));
    }
  } finally {
    await sandbox.stop().catch(() => undefined);
  }
}
