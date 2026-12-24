/**
 * Aislamiento DENTRO de la microVM de Vercel Sandbox.
 *
 * La microVM (efímera, sin red) es la primera frontera. Esta es la segunda: el código del
 * estudiante nunca corre con el usuario por defecto de la imagen, que tiene sudo sin contraseña.
 *
 * Cómo funciona, paso a paso:
 *  1. Como root se prepara el usuario `student` (sin sudo ni grupos extra) y su directorio de
 *     trabajo, con permisos 700. Ese mismo paso comprueba que el cambio de usuario funciona
 *     y que `student` no puede escalar; si algo falla, no se ejecuta nada (falla cerrado).
 *  2. Cada comando del estudiante (compilar o ejecutar) arranca con `setpriv`: cambia a `student`,
 *     limpia los grupos y activa `no_new_privs`, que impide ganar privilegios con binarios
 *     setuid como sudo o su.
 *  3. Ya como `student`, bash fija límites duros (ulimit) que el proceso no puede volver a subir:
 *     tiempo de CPU, tamaño de archivo, número de procesos e hilos, memoria y volcados de núcleo.
 *  4. La salida se recorta en la propia microVM, para que un programa que imprime sin parar no
 *     llene la memoria del servidor.
 *  5. Los archivos que deja el estudiante (resultado y errores) se leen también como `student`:
 *     así un enlace simbólico hacia un archivo del sistema no sirve para leerlo.
 */

/** Usuario sin privilegios que ejecuta el código del estudiante. */
export const STUDENT_USER = 'student';

/** Límites duros por proceso. El estudiante no puede subirlos una vez fijados. */
export interface ProcessLimits {
  /** Segundos de CPU por proceso (suman todos sus hilos). */
  cpuSeconds: number;
  /** Tamaño máximo de cualquier archivo que escriba, en KiB. */
  fileSizeKb: number;
  /** Procesos e hilos simultáneos del usuario `student` (frena las «fork bombs»). */
  processes: number;
  /** Memoria virtual máxima en KiB. Solo donde el runtime lo tolera (Rust, Python). */
  memoryKb?: number;
}

/**
 * Qué hacer con la salida del programa:
 *  - `merged`: stdout y stderr juntos y recortados (compiladores).
 *  - `stdout`: stdout recortado y stderr a un archivo (intérpretes: el resultado sale por stdout).
 *  - `discard`: stdout descartado y stderr a un archivo (binarios: el resultado va a un archivo).
 */
export type OutputPolicy =
  | { kind: 'merged'; maxBytes: number }
  | { kind: 'stdout'; maxBytes: number; stderrFile: string }
  | { kind: 'discard'; stderrFile: string };

export interface IsolationOptions {
  limits: ProcessLimits;
  output: OutputPolicy;
  /** Variables que se fijan explícitamente para el proceso (HOME, TMPDIR, límites del runtime…). */
  env: Record<string, string>;
}

export interface ShellCommand {
  cmd: string;
  args: string[];
}

/** Código de salida del envoltorio cuando no se pudieron fijar los límites. */
export const LIMITS_FAILED_EXIT = 125;

const SAFE_PATH = /^\/[\w./-]+$/;
/** Nombres POSIX de variable: .NET usa mayúsculas y minúsculas (DOTNET_GCHeapHardLimit). */
const ENV_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Argumentos de `setpriv` para cambiar a `student` sin posibilidad de recuperar privilegios. */
const DROP_PRIVILEGES = [
  `--reuid=${STUDENT_USER}`,
  `--regid=${STUDENT_USER}`,
  '--clear-groups',
  '--no-new-privs',
  '--',
];

function positiveInt(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value <= 0)
    throw new Error(`Límite inválido (${name}): ${value}`);
  return value;
}

function safePath(path: string): string {
  if (!SAFE_PATH.test(path) || path.includes('..'))
    throw new Error(`Ruta no permitida en el aislamiento: ${path}`);
  return path;
}

function envArgs(env: Record<string, string>): string[] {
  return Object.entries(env).map(([key, value]) => {
    if (!ENV_KEY.test(key)) throw new Error(`Variable de entorno no permitida: ${key}`);
    if (/[\0\n\r]/.test(value)) throw new Error(`Valor no permitido en ${key}`);
    return `${key}=${value}`;
  });
}

/** Orden `ulimit` de bash. Sin -S ni -H, bash fija a la vez el límite blando y el duro. */
function limitScript(limits: ProcessLimits): string {
  const steps = [
    'ulimit -c 0',
    `ulimit -t ${positiveInt(limits.cpuSeconds, 'cpuSeconds')}`,
    `ulimit -f ${positiveInt(limits.fileSizeKb, 'fileSizeKb')}`,
    `ulimit -u ${positiveInt(limits.processes, 'processes')}`,
  ];
  if (limits.memoryKb !== undefined)
    steps.push(`ulimit -v ${positiveInt(limits.memoryKb, 'memoryKb')}`);
  return `{ ${steps.join(' && ')}; } || exit ${LIMITS_FAILED_EXIT}`;
}

/** Recorta la salida sin cortar la tubería: lo que sobra se lee y se descarta (sin SIGPIPE). */
function capped(maxBytes: number): string {
  return `{ head -c ${positiveInt(maxBytes, 'maxBytes')}; cat >/dev/null; }`;
}

function outputScript(output: OutputPolicy): string {
  switch (output.kind) {
    case 'merged':
      return `"$@" 2>&1 | ${capped(output.maxBytes)}; exit "\${PIPESTATUS[0]}"`;
    case 'stdout':
      return `"$@" 2>'${safePath(output.stderrFile)}' | ${capped(output.maxBytes)}; exit "\${PIPESTATUS[0]}"`;
    case 'discard':
      return `exec "$@" >/dev/null 2>'${safePath(output.stderrFile)}'`;
  }
}

/**
 * Envuelve un comando para ejecutarlo como `student`, con límites duros y salida acotada.
 * El comando y sus argumentos viajan como parámetros posicionales de bash ("$@"): nunca se
 * interpolan en el script, así que no hay inyección posible aunque contengan comillas o espacios.
 * Debe lanzarse como root (`sudo: true`), porque `setpriv` necesita poder cambiar de usuario.
 */
export function isolatedCommand(
  cmd: string,
  args: string[],
  options: IsolationOptions,
): ShellCommand {
  const script = `${limitScript(options.limits)}\n${outputScript(options.output)}`;
  return {
    cmd: 'setpriv',
    args: [
      ...DROP_PRIVILEGES,
      'env',
      ...envArgs(options.env),
      'bash',
      '--noprofile',
      '--norc',
      '-c',
      script,
      'one-sandbox',
      cmd,
      ...args,
    ],
  };
}

/**
 * Prepara la microVM (como root): crea `student` si la imagen no lo trae, le entrega el directorio
 * de trabajo con permisos 700 y verifica que, tras `setpriv`, el proceso no es root ni puede usar
 * sudo. Cualquier fallo termina con código distinto de 0 y el runner no ejecuta nada.
 */
export function prepareCommand(workDir: string): ShellCommand {
  const script = [
    'set -eu',
    'work="$1"',
    `if ! id -u ${STUDENT_USER} >/dev/null 2>&1; then useradd --system --create-home --shell /usr/sbin/nologin ${STUDENT_USER}; fi`,
    'mkdir -p "$work/home" "$work/tmp"',
    `chown -R ${STUDENT_USER}:${STUDENT_USER} "$work"`,
    'chmod 700 "$work"',
    `setpriv ${DROP_PRIVILEGES.join(' ')} bash --noprofile --norc -c 'test "$(id -u)" -ne 0 && ! sudo -n true >/dev/null 2>&1'`,
  ].join('\n');
  return {
    cmd: 'bash',
    args: ['--noprofile', '--norc', '-c', script, 'one-setup', safePath(workDir)],
  };
}

/**
 * Lee como `student` como máximo `maxBytes` de un archivo que pudo tocar el estudiante
 * (`from: 'end'` lee el final, útil para los errores). Si el archivo es un enlace a algo que
 * `student` no puede leer, la lectura simplemente falla.
 */
export function readAsStudentCommand(
  path: string,
  maxBytes: number,
  from: 'start' | 'end' = 'start',
): ShellCommand {
  return {
    cmd: 'setpriv',
    args: [
      ...DROP_PRIVILEGES,
      from === 'end' ? 'tail' : 'head',
      '-c',
      String(positiveInt(maxBytes, 'maxBytes')),
      safePath(path),
    ],
  };
}

/**
 * Traduce los códigos de salida típicos de un límite superado a un mensaje para el estudiante.
 * 137 = SIGKILL (CPU agotada o memoria del sistema agotada), 153 = SIGXFSZ (archivo demasiado
 * grande), 152 = SIGXCPU (CPU agotada), 125 = no se pudieron fijar los límites.
 */
export function describeLimitExit(exitCode: number): string | undefined {
  switch (exitCode) {
    case 137:
    case 152:
      return 'Ejecución detenida: superó el tiempo de CPU o la memoria permitidos.';
    case 153:
      return 'Ejecución detenida: intentó escribir un archivo más grande de lo permitido.';
    case LIMITS_FAILED_EXIT:
      return 'No se pudo preparar el entorno aislado de ejecución.';
    default:
      return undefined;
  }
}
