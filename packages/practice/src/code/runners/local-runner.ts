import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { JS_HARNESS, PY_HARNESS } from '../harness';
import { totalBudgetMs, type CodeRunRequest, type CodeRunResult, type CodeRunner } from '../runner';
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
    run(request: CodeRunRequest): Promise<CodeRunResult> {
      // SQL: PostgreSQL en WebAssembly (aislado por diseño), igual que en producción.
      if (request.language === 'sql') return (sql ??= createSqlRunner()).run(request);
      const [cmd, args] =
        request.language === 'python'
          ? [python, ['-I', '-c', PY_HARNESS]]
          : [process.execPath, ['--no-warnings', '--input-type=module', '-e', JS_HARNESS]];
      return runProcess(cmd, args, request);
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

function runProcess(cmd: string, args: string[], request: CodeRunRequest): Promise<CodeRunResult> {
  return new Promise((resolve) => {
    // Entorno mínimo: solo variables del sistema necesarias para arrancar el intérprete.
    // Nunca se heredan secretos del servidor (DATABASE_URL, claves de API…).
    const env = Object.fromEntries(
      SAFE_ENV.flatMap((key) => (process.env[key] ? [[key, process.env[key]]] : [])),
    ) as unknown as NodeJS.ProcessEnv;
    const child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, env });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), totalBudgetMs(request));

    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ cases: [], compileError: `No se pudo ejecutar ${cmd}: ${error.message}` });
    });
    child.on('close', () => {
      clearTimeout(timer);
      try {
        resolve(JSON.parse(stdout) as CodeRunResult);
      } catch {
        resolve({
          cases: request.cases.map(() => ({
            ok: false as const,
            error: 'Ejecución interrumpida (tiempo o memoria agotados)',
            ms: 0,
          })),
          compileError: stderr.trim().split('\n').slice(-3).join('\n') || undefined,
        });
      }
    });
    child.stdin.end(JSON.stringify(request));
  });
}
