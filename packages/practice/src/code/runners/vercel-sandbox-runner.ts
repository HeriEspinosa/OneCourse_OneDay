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
import type { MicroVm, MicroVmFactory, VmCommandResult } from './micro-vm';
import {
  describeLimitExit,
  isolatedCommand,
  prepareCommand,
  readAsStudentCommand,
  type IsolationOptions,
} from './sandbox-isolation';
import { createSqlRunner } from './sql-runner';
import { createVercelMicroVm } from './vercel-micro-vm';

export interface VercelSandboxRunnerOptions {
  /**
   * Imagen propia (Vercel Container Registry) con rustc, Go y el SDK de .NET instalados.
   * Vercel no ofrece imágenes gestionadas para esos lenguajes: se construye con
   * `infra/sandbox-images/compiled/Dockerfile`. Sin ella, Rust, Go y C# no están disponibles.
   */
  compiledImage?: string;
  /** Fábrica de la VM. Por defecto Vercel Sandbox; las pruebas usan un contenedor sin red. */
  createVm?: MicroVmFactory;
}

/** Directorio de trabajo dentro de la microVM (propiedad de `student`, permisos 700). */
const WORK_DIR = '/tmp/one';
const REQUEST_FILE = `${WORK_DIR}/request.json`;
const RESULT_FILE = `${WORK_DIR}/result.json`;
const STDERR_FILE = `${WORK_DIR}/stderr.log`;

/** Tope del resultado que se trae de la microVM (4 MiB) y de la cola de errores que se muestra. */
const RESULT_MAX_BYTES = 4 * 1024 * 1024;
const STDERR_TAIL_BYTES = 2048;
/** Tope de la salida del compilador (64 KiB): de sobra para los primeros errores. */
const COMPILER_OUTPUT_MAX_BYTES = 64 * 1024;
const ONE_GIB_KB = 1024 * 1024;

/** Entorno común del estudiante: su propio HOME y temporales dentro del directorio aislado. */
const STUDENT_ENV = { HOME: `${WORK_DIR}/home`, TMPDIR: `${WORK_DIR}/tmp` };

/**
 * Contrato con la imagen compilada (infra/sandbox-images/compiled/Dockerfile): PATH mínimo y
 * explícito con los compiladores en /usr/local/bin, y las cachés que dejó el calentamiento.
 */
const COMPILED_IMAGE_ENV = {
  PATH: '/usr/local/bin:/usr/bin:/bin',
  GOCACHE: '/opt/go-cache',
  NUGET_PACKAGES: '/opt/nuget-packages',
  DOTNET_ROOT: '/usr/share/dotnet',
};

const COMPILE_ENV = {
  ...COMPILED_IMAGE_ENV,
  GOTOOLCHAIN: 'local',
  GOFLAGS: '-buildvcs=false',
  CGO_ENABLED: '0',
  DOTNET_CLI_TELEMETRY_OPTOUT: '1',
  DOTNET_NOLOGO: '1',
  DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1',
};

/**
 * Límites de memoria propios de cada runtime, donde `ulimit -v` no sirve porque el runtime
 * reserva mucha memoria virtual al arrancar: .NET con un tope duro del montón (512 MiB) y Go con
 * un objetivo de memoria para su recolector. Rust usa `ulimit -v` (ver `runLimits`).
 */
const RUNTIME_ENV: Record<CompiledLanguage, Record<string, string>> = {
  rust: {},
  go: { GOMEMLIMIT: '512MiB' },
  csharp: {
    DOTNET_GCHeapHardLimit: '0x20000000',
    DOTNET_CLI_TELEMETRY_OPTOUT: '1',
    DOTNET_NOLOGO: '1',
  },
};

/** Segundos de CPU por proceso: el presupuesto de reloj por cada vCPU, más un margen de arranque. */
function cpuSeconds(budgetMs: number, vcpus: number): number {
  return Math.ceil(budgetMs / 1000) * vcpus + 5;
}

/**
 * Runner de PRODUCCIÓN: cada ejecución corre en una microVM efímera de Vercel Sandbox, sin red
 * (deny-all) y con tiempo acotado. Dentro de ella, el código del estudiante corre como un usuario
 * sin privilegios y con límites duros de CPU, archivos, procesos y memoria (ver sandbox-isolation).
 *
 * Autenticación: en Vercel usa el token OIDC automáticamente (VERCEL_OIDC_TOKEN).
 */
export function createVercelSandboxRunner(options: VercelSandboxRunnerOptions = {}): CodeRunner {
  const createVm = options.createVm ?? createVercelMicroVm;
  let sql: CodeRunner | undefined;
  return {
    name: 'vercel-sandbox',
    isolated: true,
    async run(request: CodeRunRequest): Promise<CodeRunResult> {
      // SQL no necesita microVM: PGlite (WebAssembly) no tiene acceso al host ni a la red.
      if (request.language === 'sql') return (sql ??= createSqlRunner()).run(request);
      if (isCompiledLanguage(request.language))
        return runCompiled(createVm, request.language, request, options.compiledImage);
      return runInterpreted(createVm, request);
    },
  };
}

/** JavaScript, TypeScript y Python: el arnés imprime el resultado por stdout. */
async function runInterpreted(
  createVm: MicroVmFactory,
  request: CodeRunRequest,
): Promise<CodeRunResult> {
  const python = request.language === 'python';
  const budget = totalBudgetMs(request);
  const harness = `${WORK_DIR}/${python ? 'harness.py' : 'harness.mjs'}`;
  const sandbox = await createVm({
    image: python ? 'vercel/sandbox/python:3.14' : 'vercel/sandbox/node:24',
    timeoutMs: budget + 30_000,
    vcpus: 1,
  });
  try {
    await sandbox.writeFiles([
      { path: harness, content: python ? PY_HARNESS : JS_HARNESS },
      { path: REQUEST_FILE, content: JSON.stringify(request) },
    ]);
    await prepare(sandbox);
    const ran = await runIsolated(
      sandbox,
      python ? 'python3' : 'node',
      python ? ['-I', harness] : ['--no-warnings', '--max-old-space-size=512', harness],
      {
        limits: {
          cpuSeconds: cpuSeconds(budget, 1),
          fileSizeKb: 1024,
          processes: 128,
          // V8 reserva mucha memoria virtual: en Node el tope lo pone --max-old-space-size.
          memoryKb: python ? ONE_GIB_KB : undefined,
        },
        output: { kind: 'stdout', maxBytes: RESULT_MAX_BYTES, stderrFile: STDERR_FILE },
        env: { ...STUDENT_ENV, ONE_REQUEST_FILE: REQUEST_FILE },
      },
      budget,
    );
    if (!ran) return interruptedResult(request, `Tiempo agotado (${budget} ms)`);
    try {
      return JSON.parse(await ran.stdout()) as CodeRunResult;
    } catch {
      return interruptedResult(request, await failureDetail(sandbox, ran.exitCode));
    }
  } finally {
    await sandbox.stop().catch(() => undefined);
  }
}

/** Rust, Go y C#: compilar y ejecutar dentro de la misma microVM, en dos comandos separados. */
async function runCompiled(
  createVm: MicroVmFactory,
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
  const sandbox = await createVm({
    image,
    timeoutMs: compileBudget + runBudget + 30_000,
    vcpus: 2,
  });
  try {
    await sandbox.writeFiles([
      ...plan.files.map((f) => ({ path: `${WORK_DIR}/${f.name}`, content: f.content })),
      { path: REQUEST_FILE, content: plan.requestJson },
    ]);
    await prepare(sandbox);

    const compiled = await runIsolated(
      sandbox,
      plan.compile.cmd,
      plan.compile.args,
      {
        limits: {
          cpuSeconds: cpuSeconds(compileBudget, 2),
          fileSizeKb: 256 * 1024,
          processes: 512,
        },
        output: { kind: 'merged', maxBytes: COMPILER_OUTPUT_MAX_BYTES },
        env: { ...STUDENT_ENV, ...COMPILE_ENV },
      },
      compileBudget,
    );
    if (!compiled)
      return {
        cases: [],
        compileError: `La compilación superó el tiempo máximo (${compileBudget / 1000} s).`,
      };
    if (compiled.exitCode !== 0)
      return {
        cases: [],
        compileError:
          describeLimitExit(compiled.exitCode) ??
          cleanCompilerOutput(await compiled.stdout(), WORK_DIR),
      };

    const ran = await runIsolated(
      sandbox,
      plan.run.cmd,
      plan.run.args,
      {
        limits: {
          cpuSeconds: cpuSeconds(runBudget, 2),
          fileSizeKb: RESULT_MAX_BYTES / 1024,
          processes: 256,
          memoryKb: language === 'rust' ? ONE_GIB_KB : undefined,
        },
        output: { kind: 'discard', stderrFile: STDERR_FILE },
        env: {
          ...STUDENT_ENV,
          ...COMPILED_IMAGE_ENV,
          ...RUNTIME_ENV[language],
          ONE_REQUEST_FILE: REQUEST_FILE,
          ONE_RESULT_FILE: RESULT_FILE,
        },
      },
      runBudget,
    );
    // Aunque el reloj corte la ejecución, los casos ya escritos en result.json se conservan.
    const raw = await readAsStudent(sandbox, RESULT_FILE, RESULT_MAX_BYTES, 'start');
    try {
      if (raw === null) throw new Error('sin resultado');
      return completeCases(JSON.parse(raw) as CodeRunResult, request);
    } catch {
      return interruptedResult(
        request,
        ran ? await failureDetail(sandbox, ran.exitCode) : `Tiempo agotado (${runBudget} ms)`,
      );
    }
  } finally {
    await sandbox.stop().catch(() => undefined);
  }
}

/**
 * Prepara el usuario `student` y su directorio. Si no se puede garantizar el aislamiento, se
 * lanza un error y no se ejecuta código del estudiante (falla cerrado).
 */
async function prepare(sandbox: MicroVm): Promise<void> {
  const setup = await sandbox.runAsRoot(prepareCommand(WORK_DIR));
  if (setup.exitCode !== 0) {
    const detail = (await setup.stderr()).trim().split('\n').slice(-3).join(' | ');
    throw new Error(`No se pudo aislar la ejecución en la microVM: ${detail || setup.exitCode}`);
  }
}

/**
 * Ejecuta un comando como `student` con sus límites. Devuelve null si se agotó el tiempo de
 * reloj (el SDK corta el comando al abortar la señal).
 */
async function runIsolated(
  sandbox: MicroVm,
  cmd: string,
  args: string[],
  options: IsolationOptions,
  budgetMs: number,
): Promise<VmCommandResult | null> {
  const signal = AbortSignal.timeout(budgetMs);
  try {
    return await sandbox.runAsRoot(isolatedCommand(cmd, args, options), { cwd: WORK_DIR, signal });
  } catch (error) {
    if (signal.aborted) return null;
    throw error;
  }
}

/** Lee un archivo del estudiante con sus propios permisos; null si no existe o no es legible. */
async function readAsStudent(
  sandbox: MicroVm,
  path: string,
  maxBytes: number,
  from: 'start' | 'end',
): Promise<string | null> {
  const read = await sandbox.runAsRoot(readAsStudentCommand(path, maxBytes, from));
  return read.exitCode === 0 ? read.stdout() : null;
}

/** Mensaje para el estudiante cuando el programa terminó sin resultado legible. */
async function failureDetail(sandbox: MicroVm, exitCode: number): Promise<string> {
  const limit = describeLimitExit(exitCode);
  if (limit) return limit;
  const stderr = await readAsStudent(sandbox, STDERR_FILE, STDERR_TAIL_BYTES, 'end');
  return stderr?.trim().split('\n').slice(-3).join('\n') || 'Ejecución interrumpida';
}
