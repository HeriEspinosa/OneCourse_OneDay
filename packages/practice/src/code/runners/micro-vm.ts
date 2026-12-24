import type { ShellCommand } from './sandbox-isolation';

/**
 * Puerto hacia la máquina virtual efímera donde corre el código del estudiante.
 *
 * El runner solo conoce esta interfaz: en producción la implementa Vercel Sandbox
 * (vercel-micro-vm.ts) y en las pruebas de integración un contenedor Docker sin red, con la misma
 * imagen. Así el flujo completo (preparar, compilar, ejecutar, leer) se prueba en local.
 */
export interface MicroVmSpec {
  image: string;
  /** Vida máxima de la VM; al vencer se destruye con todo lo que tenga dentro. */
  timeoutMs: number;
  vcpus: number;
}

export interface VmCommandResult {
  exitCode: number;
  stdout(): Promise<string>;
  stderr(): Promise<string>;
}

export interface MicroVm {
  /** Escribe archivos con el usuario por defecto de la imagen (antes de entregarlos a `student`). */
  writeFiles(files: { path: string; content: string }[]): Promise<void>;
  /**
   * Ejecuta un comando como root. Solo se usa con comandos que se aíslan a sí mismos
   * (`setpriv` → `student`) o con la preparación del entorno.
   */
  runAsRoot(
    command: ShellCommand,
    options?: { cwd?: string; signal?: AbortSignal },
  ): Promise<VmCommandResult>;
  stop(): Promise<void>;
}

/**
 * Crea la VM. Requisito de seguridad para cualquier implementación: la VM arranca SIN red
 * y se destruye al llamar a `stop()` o al vencer `timeoutMs`.
 */
export type MicroVmFactory = (spec: MicroVmSpec) => Promise<MicroVm>;
