import type { CodeRunner } from '@one/practice';
import {
  createDockerRunner,
  DEFAULT_COMPILED_IMAGE,
  dockerImageUnavailable,
} from '@one/practice/runners/docker';
import { createLocalRunner } from '@one/practice/runners/local';

export interface VerificationRunner {
  /** undefined: las soluciones de referencia no se ejecutan. */
  runner: CodeRunner | undefined;
  description: string;
}

/**
 * Elige con qué se comprueban las soluciones de referencia al publicar:
 *  - `--docker` o `--docker=<imagen>`: Rust, Go y C# en la imagen de producción; el resto, en local.
 *  - `CODE_RUNNER=local-unsafe`: todo con los compiladores e intérpretes de esta máquina.
 *  - en otro caso no se ejecutan (se validan el esquema y el contenido, no el código).
 *
 * `--docker` falla al empezar si la imagen no está, antes de escribir nada en la base de datos.
 */
export async function selectVerificationRunner(
  args: readonly string[],
  codeRunner: string | undefined,
): Promise<VerificationRunner> {
  const flag = args.find((a) => a === '--docker' || a.startsWith('--docker='));
  if (flag !== undefined) {
    const image = flag.slice('--docker='.length).trim() || DEFAULT_COMPILED_IMAGE;
    const problem = await dockerImageUnavailable(image);
    if (problem)
      throw new Error(
        `No se puede verificar con Docker: ${problem}.\n` +
          'Abre Docker Desktop y, si falta la imagen, constrúyela desde la raíz del repositorio:\n' +
          `  docker build --platform linux/amd64 -t ${DEFAULT_COMPILED_IMAGE} infra/sandbox-images/compiled`,
      );
    return {
      runner: createDockerRunner({ image, others: createLocalRunner() }),
      description: `Rust, Go y C# en Docker (${image}); el resto, en esta máquina`,
    };
  }
  if (codeRunner === 'local-unsafe')
    return { runner: createLocalRunner(), description: 'con las herramientas de esta máquina' };
  return { runner: undefined, description: 'no se ejecuta (usa --docker o CODE_RUNNER)' };
}
