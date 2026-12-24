import { spawn } from 'node:child_process';
import type { MicroVmFactory, VmCommandResult } from './micro-vm';

/**
 * Simula la microVM con un contenedor Docker de la misma imagen. Lo usan las pruebas de integración
 * y la verificación de contenido del CLI (`content:import --docker`). NUNCA debe ejecutar código de
 * estudiantes: en producción eso lo hace Vercel Sandbox.
 *
 * Reproduce lo que importa del entorno de producción:
 *  - sin red (`--network none`, el equivalente a deny-all);
 *  - archivos escritos con el usuario por defecto de la imagen (`ubuntu`), como la API de Vercel;
 *  - comandos «como root» con `docker exec -u 0`, como `sudo: true` (conserva el entorno);
 *  - el contenedor se destruye en `stop()` o, como máximo, al vencer `timeoutMs`.
 * No sustituye a la prueba en Vercel: el kernel y la frontera de la VM son distintos. Una diferencia
 * importante: todos los contenedores comparten kernel, y `ulimit -u` cuenta los hilos por usuario en
 * todo el kernel. Varios contenedores a la vez agotan juntos el límite de `student` y .NET falla al
 * arrancar («Stack overflow», OutOfMemory). Por eso `docker-runner.ts` los ejecuta de uno en uno.
 */
interface DockerResult {
  code: number;
  stdout: string;
  stderr: string;
}

function docker(args: string[], input?: string, signal?: AbortSignal): Promise<DockerResult> {
  return new Promise((resolve, reject) => {
    const child = spawn('docker', args, { signal, windowsHide: true });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout.on('data', (chunk: Buffer) => out.push(chunk));
    child.stderr.on('data', (chunk: Buffer) => err.push(chunk));
    child.on('error', reject);
    child.on('close', (code) =>
      resolve({
        code: code ?? 1,
        stdout: Buffer.concat(out).toString('utf8'),
        stderr: Buffer.concat(err).toString('utf8'),
      }),
    );
    child.stdin.end(input ?? '');
  });
}

function asResult(result: DockerResult): VmCommandResult {
  return {
    exitCode: result.code,
    stdout: async () => result.stdout,
    stderr: async () => result.stderr,
  };
}

/** ¿Está Docker disponible y existe la imagen? Devuelve el motivo si no se puede usar. */
export async function dockerImageUnavailable(image: string): Promise<string | undefined> {
  try {
    const inspected = await docker(['image', 'inspect', image, '--format', '{{.Id}}']);
    if (inspected.code === 0) return undefined;
    return /no such image/i.test(inspected.stderr)
      ? `la imagen ${image} no existe en Docker`
      : `Docker no responde: ${inspected.stderr.trim().split('\n')[0] ?? ''}`;
  } catch {
    return 'Docker no está instalado o no está en el PATH';
  }
}

export const createDockerMicroVm: MicroVmFactory = async (spec) => {
  const created = await docker([
    'run',
    '-d',
    '--rm',
    '--network',
    'none',
    '--platform',
    'linux/amd64',
    `--cpus=${spec.vcpus}`,
    `--memory=${spec.vcpus * 2}g`,
    spec.image,
    'sleep',
    String(Math.ceil(spec.timeoutMs / 1000)),
  ]);
  if (created.code !== 0) throw new Error(`No se pudo crear el contenedor: ${created.stderr}`);
  const id = created.stdout.trim();

  return {
    async writeFiles(files) {
      for (const file of files) {
        const written = await docker(
          [
            'exec',
            '-i',
            id,
            'sh',
            '-c',
            'mkdir -p "$(dirname "$1")" && cat > "$1"',
            'sh',
            file.path,
          ],
          file.content,
        );
        if (written.code !== 0)
          throw new Error(`No se pudo escribir ${file.path}: ${written.stderr}`);
      }
    },
    async runAsRoot(command, options = {}) {
      const cwd = options.cwd ? ['-w', options.cwd] : [];
      return asResult(
        await docker(
          ['exec', '-u', '0', ...cwd, id, command.cmd, ...command.args],
          undefined,
          options.signal,
        ),
      );
    },
    async stop() {
      await docker(['rm', '-f', id]);
    },
  };
};
