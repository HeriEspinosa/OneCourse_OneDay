import { Sandbox } from '@vercel/sandbox';
import type { MicroVm, MicroVmFactory } from './micro-vm';

/**
 * Adaptador de producción: microVM de Vercel Sandbox. La red se bloquea SIEMPRE (deny-all) y no
 * es configurable desde fuera: es una invariante de seguridad, no una opción.
 *
 * `sudo: true` ejecuta el comando como root dentro de la VM; el SDK conserva PATH y el entorno.
 */
export const createVercelMicroVm: MicroVmFactory = async (spec) => {
  const sandbox = await Sandbox.create({
    image: spec.image,
    timeout: spec.timeoutMs,
    resources: { vcpus: spec.vcpus },
    networkPolicy: 'deny-all',
  });
  const vm: MicroVm = {
    async writeFiles(files) {
      await sandbox.writeFiles(files);
    },
    async runAsRoot(command, options = {}) {
      return sandbox.runCommand({
        cmd: command.cmd,
        args: command.args,
        cwd: options.cwd,
        signal: options.signal,
        sudo: true,
      });
    },
    async stop() {
      await sandbox.stop();
    },
  };
  return vm;
};
