import { describe, expect, it } from 'vitest';
import {
  describeLimitExit,
  isolatedCommand,
  LIMITS_FAILED_EXIT,
  prepareCommand,
  readAsStudentCommand,
  STUDENT_USER,
  type IsolationOptions,
} from './sandbox-isolation';

const BASE: IsolationOptions = {
  limits: { cpuSeconds: 10, fileSizeKb: 4096, processes: 256 },
  output: { kind: 'discard', stderrFile: '/tmp/one/stderr.log' },
  env: { HOME: '/tmp/one/home' },
};

/** Devuelve el script de bash y los argumentos posicionales que recibe. */
function split(args: string[]) {
  const c = args.indexOf('-c');
  return { script: args[c + 1] ?? '', positional: args.slice(c + 2) };
}

describe('isolatedCommand', () => {
  it('cambia a student con no_new_privs y sin grupos antes de ejecutar nada', () => {
    const { cmd, args } = isolatedCommand('rustc', ['solution.rs'], BASE);
    expect(cmd).toBe('setpriv');
    expect(args.slice(0, 5)).toEqual([
      `--reuid=${STUDENT_USER}`,
      `--regid=${STUDENT_USER}`,
      '--clear-groups',
      '--no-new-privs',
      '--',
    ]);
    expect(args).toContain('HOME=/tmp/one/home');
    const dotnet = isolatedCommand('x', [], {
      ...BASE,
      env: { DOTNET_GCHeapHardLimit: '0x20000000' },
    });
    expect(dotnet.args).toContain('DOTNET_GCHeapHardLimit=0x20000000');
  });

  it('fija límites duros y falla cerrado si no puede fijarlos', () => {
    const { script } = split(isolatedCommand('x', [], BASE).args);
    expect(script).toContain('ulimit -c 0');
    expect(script).toContain('ulimit -t 10');
    expect(script).toContain('ulimit -f 4096');
    expect(script).toContain('ulimit -u 256');
    expect(script).not.toContain('ulimit -v');
    expect(script).toContain(`|| exit ${LIMITS_FAILED_EXIT}`);
    const withMemory = isolatedCommand('x', [], {
      ...BASE,
      limits: { ...BASE.limits, memoryKb: 1024 },
    });
    expect(split(withMemory.args).script).toContain('ulimit -v 1024');
  });

  it('pasa el comando como parámetros posicionales, nunca dentro del script', () => {
    const hostile = `'; rm -rf / #`;
    const { args } = isolatedCommand('dotnet', ['out/solution.dll', hostile], BASE);
    const { script, positional } = split(args);
    expect(script).not.toContain(hostile);
    expect(positional).toEqual(['one-sandbox', 'dotnet', 'out/solution.dll', hostile]);
  });

  it('acota la salida según la política', () => {
    const merged = split(
      isolatedCommand('go', [], { ...BASE, output: { kind: 'merged', maxBytes: 65536 } }).args,
    ).script;
    expect(merged).toContain('2>&1 | { head -c 65536; cat >/dev/null; }');
    expect(merged).toContain('PIPESTATUS[0]');
    const stdout = split(
      isolatedCommand('node', [], {
        ...BASE,
        output: { kind: 'stdout', maxBytes: 100, stderrFile: '/tmp/one/stderr.log' },
      }).args,
    ).script;
    expect(stdout).toContain(`2>'/tmp/one/stderr.log' | { head -c 100;`);
    expect(split(isolatedCommand('x', [], BASE).args).script).toContain(
      `exec "$@" >/dev/null 2>'/tmp/one/stderr.log'`,
    );
  });

  it('rechaza límites, rutas y variables inválidas', () => {
    expect(() =>
      isolatedCommand('x', [], { ...BASE, limits: { ...BASE.limits, processes: 0 } }),
    ).toThrow(/Límite/);
    expect(() =>
      isolatedCommand('x', [], { ...BASE, limits: { ...BASE.limits, cpuSeconds: 1.5 } }),
    ).toThrow(/Límite/);
    expect(() =>
      isolatedCommand('x', [], { ...BASE, output: { kind: 'discard', stderrFile: "/tmp/a'b" } }),
    ).toThrow(/Ruta/);
    expect(() =>
      isolatedCommand('x', [], {
        ...BASE,
        output: { kind: 'discard', stderrFile: '/tmp/../etc/x' },
      }),
    ).toThrow(/Ruta/);
    expect(() => isolatedCommand('x', [], { ...BASE, env: { 'A;B': '1' } })).toThrow(/Variable/);
    expect(() => isolatedCommand('x', [], { ...BASE, env: { A: 'x\ny' } })).toThrow(/Valor/);
  });
});

describe('prepareCommand', () => {
  it('entrega el directorio a student y verifica que no puede escalar', () => {
    const { cmd, args } = prepareCommand('/tmp/one');
    expect(cmd).toBe('bash');
    const { script, positional } = split(args);
    expect(positional).toEqual(['one-setup', '/tmp/one']);
    expect(script).toContain('set -eu');
    expect(script).toContain('chmod 700 "$work"');
    expect(script).toContain('--no-new-privs');
    expect(script).toContain('! sudo -n true');
  });

  it('no acepta rutas peligrosas', () => {
    expect(() => prepareCommand('/tmp/$(id)')).toThrow(/Ruta/);
  });
});

describe('readAsStudentCommand y describeLimitExit', () => {
  it('lee con los permisos de student y con tope de bytes', () => {
    const { cmd, args } = readAsStudentCommand('/tmp/one/result.json', 4096);
    expect(cmd).toBe('setpriv');
    expect(args).toContain('--no-new-privs');
    expect(args.slice(-4)).toEqual(['head', '-c', '4096', '/tmp/one/result.json']);
    expect(readAsStudentCommand('/tmp/one/stderr.log', 10, 'end').args).toContain('tail');
  });

  it('explica los límites superados y calla en salidas normales', () => {
    expect(describeLimitExit(137)).toMatch(/CPU o la memoria/);
    expect(describeLimitExit(153)).toMatch(/archivo/);
    expect(describeLimitExit(LIMITS_FAILED_EXIT)).toMatch(/aislado/);
    expect(describeLimitExit(0)).toBeUndefined();
    expect(describeLimitExit(1)).toBeUndefined();
  });
});
