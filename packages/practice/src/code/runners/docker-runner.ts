/**
 * Runner para VERIFICAR CONTENIDO con la imagen de producción, sin instalar compiladores.
 *
 * Reparte cada ejecución según el lenguaje:
 *  - Rust, Go y C# → contenedor Docker sin red con la imagen de infra/sandbox-images/compiled, con
 *    el mismo aislamiento que en producción;
 *  - el resto → el runner que reciba en `others` (normalmente el local).
 *
 * Es solo para las soluciones de referencia del repositorio, que son código de confianza.
 */
import type { CodeRunRequest, CodeRunResult, CodeRunner } from '../runner';
import { isCompiledLanguage } from '../signature';
import { createDockerMicroVm } from './docker-micro-vm';
import { createVercelSandboxRunner } from './vercel-sandbox-runner';

export { dockerImageUnavailable } from './docker-micro-vm';

/** Etiqueta con la que la guía de la imagen la construye en local. */
export const DEFAULT_COMPILED_IMAGE = 'one-sandbox-compiled:local';

export interface DockerRunnerOptions {
  /** Imagen local con los tres compiladores. */
  image: string;
  /** Runner para los lenguajes que no se compilan (JavaScript, TypeScript, Python y SQL). */
  others: CodeRunner;
  /** Runner de los lenguajes compilados. Solo se sustituye en las pruebas. */
  compiled?: CodeRunner;
}

export function createDockerRunner(options: DockerRunnerOptions): CodeRunner {
  const compiled =
    options.compiled ??
    createVercelSandboxRunner({ compiledImage: options.image, createVm: createDockerMicroVm });
  /** Cola de un solo turno: ver en docker-micro-vm.ts por qué no pueden ir en paralelo. */
  let turn: Promise<unknown> = Promise.resolve();
  /**
   * Resultados por petición idéntica. Una práctica comparte referencia y casos entre idiomas, así
   * que sin esto cada una se compilaría dos veces.
   */
  const results = new Map<string, Promise<CodeRunResult>>();

  return {
    name: 'docker',
    // `others` puede no estar aislado, así que el conjunto tampoco se declara aislado.
    isolated: false,
    run(request: CodeRunRequest): Promise<CodeRunResult> {
      if (!isCompiledLanguage(request.language)) return options.others.run(request);
      const key = JSON.stringify(request);
      const known = results.get(key);
      if (known) return known;
      const result = turn.then(() => compiled.run(request));
      results.set(key, result);
      // Un fallo de Docker no debe bloquear la cola ni quedarse guardado como resultado.
      turn = result.catch(() => results.delete(key));
      return result;
    },
  };
}
