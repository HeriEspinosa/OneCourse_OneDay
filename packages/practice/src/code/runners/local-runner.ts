import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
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

/**
 * En Windows, `Microsoft\WindowsApps\python.exe` suele ser un alias de la tienda que falla con `EACCES`
 * al lanzarse con `spawn`. Busca el primer `python.exe` real en `PATH` omitiendo `WindowsApps`.
 */
function resolveDefaultPython(): string {
  if (process.platform !== 'win32') return 'python3';
  const rawPath = process.env.PATH ?? process.env.Path ?? '';
  for (const dir of rawPath.split(path.delimiter)) {
    if (!dir || /\\windowsapps(?:\\|$)/i.test(dir)) continue;
    const candidate = path.join(dir, 'python.exe');
    if (existsSync(candidate)) return candidate;
  }
  return 'python';
}

/**
 * Runner LOCAL para desarrollo y tests.
 * ⚠️ NO es un sandbox: ejecuta el código en un proceso hijo de esta máquina.
 * En producción usa `createVercelSandboxRunner` (microVM aislada).
 */
export function createLocalRunner(options: { python?: string } = {}): CodeRunner {
  const python = options.python ?? process.env.PYTHON_BIN ?? resolveDefaultPython();
  let sql: CodeRunner | undefined;

  return {
    name: 'local-unsafe',
    isolated: false,
    async run(request: CodeRunRequest): Promise<CodeRunResult> {
      // SQL: PostgreSQL en WebAssembly (aislado por diseño), igual que en producción.
      if (request.language === 'sql') return (sql ??= createSqlRunner()).run(request);
      if (isCompiledLanguage(request.language)) return runCompiled(request.language, request);
      const [cmd, args] =
        request.language === 'python'
          ? [python, ['-I', '-c', PY_HARNESS]]
          : [process.execPath, ['--no-warnings', '--input-type=module', '-e', JS_HARNESS]];
      const out = await runProcess(cmd, args, {
        env: safeEnv(),
        stdin: JSON.stringify(request),
        budgetMs: totalBudgetMs(request),
      });
      if (out.spawnError)
        return { cases: [], compileError: `No se pudo ejecutar ${cmd}: ${out.spawnError}` };
      try {
        return JSON.parse(out.stdout) as CodeRunResult;
      } catch {
        return interruptedResult(request, lastLines(out.stderr));
      }
    },
  };
}

/**
 * En Windows, el lanzador de Python necesita LOCALAPPDATA/USERPROFILE para encontrar el runtime instalado;
 * sin ellas intenta instalar uno nuevo en la carpeta de trabajo.
 */
const SAFE_ENV = [
  'PATH',
  'PATHEXT',
  'SYSTEMROOT',
  'WINDIR',
  'COMSPEC',
  'TEMP',
  'TMP',
  'HOME',
  'USERPROFILE',
  'LOCALAPPDATA',
  'APPDATA',
  'LANG',
];

/**
 * Variables que necesitan los compiladores para encontrar su instalación y sus cachés
 * (rustup, la caché de Go, el SDK de .NET y el enlazador de Visual Studio en Windows).
 * Solo se pasan al paso de compilación; el programa del estudiante se ejecuta con SAFE_ENV.
 */
const COMPILER_ENV = [
  'RUSTUP_HOME',
  'CARGO_HOME',
  'RUSTUP_TOOLCHAIN',
  'GOROOT',
  'GOPATH',
  'GOCACHE',
  'GOMODCACHE',
  'DOTNET_ROOT',
  'NUGET_PACKAGES',
  'ProgramFiles',
  'ProgramFiles(x86)',
  'ProgramW6432',
  'ProgramData',
  'SystemDrive',
  'CommonProgramFiles',
  'CommonProgramFiles(x86)',
  'PROCESSOR_ARCHITECTURE',
  'NUMBER_OF_PROCESSORS',
];

/** Entorno mínimo: nunca se heredan secretos del servidor (DATABASE_URL, claves de API…). */
function safeEnv(extra: string[] = []): NodeJS.ProcessEnv {
  return Object.fromEntries(
    [...SAFE_ENV, ...extra].flatMap((key) => (process.env[key] ? [[key, process.env[key]]] : [])),
  ) as NodeJS.ProcessEnv;
}

/** Ajustes fijos de los compiladores: sin telemetría, sin descargas de toolchains, sin colores. */
const COMPILER_FLAGS: Record<CompiledLanguage, Record<string, string>> = {
  rust: { CARGO_TERM_COLOR: 'never' },
  go: { GOTOOLCHAIN: 'local', GOFLAGS: '-buildvcs=false', CGO_ENABLED: '0' },
  csharp: {
    DOTNET_CLI_TELEMETRY_OPTOUT: '1',
    DOTNET_NOLOGO: '1',
    DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1',
    DOTNET_CLI_UI_LANGUAGE: 'en',
  },
};

async function runCompiled(
  language: CompiledLanguage,
  request: CodeRunRequest,
): Promise<CodeRunResult> {
  const dir = await mkdtemp(path.join(tmpdir(), 'one-run-'));
  try {
    const plan = planCompiled(language, request, { dir, windows: process.platform === 'win32' });
    if ('error' in plan) return { cases: [], compileError: plan.error };
    await Promise.all(plan.files.map((f) => writeFile(path.join(dir, f.name), f.content, 'utf8')));
    const requestFile = path.join(dir, 'request.json');
    const resultFile = path.join(dir, 'result.json');
    await writeFile(requestFile, plan.requestJson, 'utf8');

    const compiled = await runProcess(plan.compile.cmd, plan.compile.args, {
      cwd: dir,
      env: { ...safeEnv(COMPILER_ENV), ...COMPILER_FLAGS[language] },
      budgetMs: COMPILE_BUDGET_MS[language],
    });
    if (compiled.spawnError)
      return {
        cases: [],
        compileError: `No se pudo ejecutar ${plan.compile.cmd}: ${compiled.spawnError}`,
      };
    if (compiled.timedOut)
      return { cases: [], compileError: 'La compilación superó el tiempo máximo.' };
    if (compiled.code !== 0)
      return {
        cases: [],
        compileError: cleanCompilerOutput(`${compiled.stdout}\n${compiled.stderr}`, dir),
      };

    const ran = await runProcess(plan.run.cmd, plan.run.args, {
      cwd: dir,
      env: {
        ...safeEnv(language === 'csharp' ? ['DOTNET_ROOT'] : []),
        ...(language === 'csharp' ? COMPILER_FLAGS.csharp : {}),
        ONE_REQUEST_FILE: requestFile,
        ONE_RESULT_FILE: resultFile,
      },
      budgetMs: totalBudgetMs(request),
    });
    if (ran.spawnError)
      return { cases: [], compileError: `No se pudo ejecutar el programa: ${ran.spawnError}` };
    try {
      return completeCases(
        JSON.parse(await readFile(resultFile, 'utf8')) as CodeRunResult,
        request,
      );
    } catch {
      return interruptedResult(request, lastLines(ran.stderr));
    }
  } finally {
    // Directorio temporal propio de esta ejecución: se elimina siempre.
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

function lastLines(text: string): string | undefined {
  return text.trim().split('\n').slice(-3).join('\n') || undefined;
}

interface ProcessOutput {
  stdout: string;
  stderr: string;
  code: number | null;
  timedOut: boolean;
  spawnError?: string;
}

/** Lanza un proceso con tiempo máximo. La salida se recorta para no agotar memoria. */
function runProcess(
  cmd: string,
  args: string[],
  options: { env: NodeJS.ProcessEnv; budgetMs: number; cwd?: string; stdin?: string },
): Promise<ProcessOutput> {
  const LIMIT = 1_000_000;
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
      env: options.env,
      cwd: options.cwd,
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, options.budgetMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < LIMIT) stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      if (stderr.length < LIMIT) stderr += chunk;
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, code: null, timedOut, spawnError: error.message });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, code, timedOut });
    });
    child.stdin.end(options.stdin ?? '');
  });
}
