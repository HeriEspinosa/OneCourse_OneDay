/**
 * Pruebas de integración del runner de producción contra la imagen REAL de lenguajes compilados,
 * usando un contenedor Docker sin red en lugar de la microVM de Vercel.
 *
 * Verifican de punta a punta: preparación del usuario `student`, compilación y ejecución aisladas,
 * límites duros (procesos, archivos, memoria) y lectura segura de resultados.
 *
 * Se activan con la imagen construida en local:
 *   docker build --platform linux/amd64 -t one-sandbox-compiled:local infra/sandbox-images/compiled
 *   ONE_SANDBOX_IMAGE=one-sandbox-compiled:local pnpm --filter @one/practice test
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { CodeRunRequest, CodeRunResult } from '../runner';
import type { CompiledLanguage } from '../signature';
import { createDockerMicroVm, dockerImageUnavailable } from './testing/docker-micro-vm';
import { createVercelSandboxRunner } from './vercel-sandbox-runner';

const image = process.env.ONE_SANDBOX_IMAGE?.trim();
const runner = createVercelSandboxRunner({ compiledImage: image, createVm: createDockerMicroVm });
const TIMEOUT = 240_000;

function request(
  language: CompiledLanguage,
  code: string,
  entry: string,
  signature: { params: string[]; returns: string },
  cases: unknown[][],
): CodeRunRequest {
  return {
    language,
    code,
    entry,
    signature,
    cases: cases.map((args) => ({ args })),
    timeoutMs: 3000,
  };
}

function firstCase(result: CodeRunResult) {
  expect(result.compileError).toBeUndefined();
  const [first] = result.cases;
  if (!first) throw new Error('El runner no devolvió casos');
  return first;
}

/**
 * Ejecución cortada (límite superado o programa terminado sin resultado): por contrato de
 * `interruptedResult`, todos los casos fallan y el detalle viaja en `compileError`.
 */
function interruptedDetail(result: CodeRunResult): string {
  expect(result.cases.length).toBeGreaterThan(0);
  expect(result.cases.every((c) => !c.ok)).toBe(true);
  return result.compileError ?? '';
}

const INT_TO_STRING = { params: ['int'], returns: 'string' };
const INT_TO_INT = { params: ['int'], returns: 'int' };

describe.skipIf(!image)('runner de microVM con la imagen compilada (Docker)', () => {
  beforeAll(async () => {
    const reason = await dockerImageUnavailable(image ?? '');
    if (reason) throw new Error(reason);
  });

  it(
    'compila y ejecuta Rust, Go y C# como `student`',
    async () => {
      const [rust, go, csharp] = await Promise.all([
        runner.run(
          request('rust', 'fn total(x: i64) -> i64 {\n    x * 2\n}', 'total', INT_TO_INT, [
            [21],
            [5],
          ]),
        ),
        runner.run(
          request('go', 'func total(x int) int {\n\treturn x * 2\n}', 'total', INT_TO_INT, [
            [21],
            [5],
          ]),
        ),
        runner.run(
          request(
            'csharp',
            'public static class Solution\n{\n    public static long Total(long x) => x * 2;\n}',
            'Total',
            INT_TO_INT,
            [[21], [5]],
          ),
        ),
      ]);
      for (const result of [rust, go, csharp]) {
        expect(result.compileError).toBeUndefined();
        expect(result.cases.map((c) => (c.ok ? c.value : c.error))).toEqual([42, 10]);
      }
    },
    TIMEOUT,
  );

  it(
    'el código corre sin root, con no_new_privs, sin sudo, sin /etc/shadow y sin red',
    async () => {
      const code = `fn probe(_x: i64) -> String {
    let status = std::fs::read_to_string("/proc/self/status").unwrap();
    let field = |name: &str| status.lines().find(|l| l.starts_with(name)).and_then(|l| l.split_whitespace().nth(1)).unwrap_or("?").to_string();
    let sudo = std::process::Command::new("sudo").args(["-n", "true"]).status().map(|s| s.success()).unwrap_or(false);
    let shadow = std::fs::read_to_string("/etc/shadow").is_ok();
    let net = std::net::TcpStream::connect("1.1.1.1:80").is_ok();
    format!("uid={} nnp={} sudo={} shadow={} net={}", field("Uid:"), field("NoNewPrivs:"), sudo, shadow, net)
}`;
      const result = await runner.run(request('rust', code, 'probe', INT_TO_STRING, [[1]]));
      const outcome = firstCase(result);
      if (!outcome.ok) throw new Error(outcome.error);
      const report = String(outcome.value);
      expect(report).not.toMatch(/uid=0\b/);
      expect(report).toContain('nnp=1');
      expect(report).toContain('sudo=false');
      expect(report).toContain('shadow=false');
      expect(report).toContain('net=false');
    },
    TIMEOUT,
  );

  it(
    'una «fork bomb» choca con el límite de procesos',
    async () => {
      const code = `fn spawn_all(_x: i64) -> i64 {
    let mut ok = 0;
    for _ in 0..2000 {
        match std::process::Command::new("sleep").arg("60").spawn() {
            Ok(child) => { std::mem::forget(child); ok += 1; }
            Err(_) => break,
        }
    }
    ok
}`;
      const result = await runner.run(request('rust', code, 'spawn_all', INT_TO_INT, [[1]]));
      const outcome = firstCase(result);
      if (!outcome.ok) throw new Error(outcome.error);
      expect(Number(outcome.value)).toBeLessThan(256);
    },
    TIMEOUT,
  );

  it(
    'escribir un archivo enorme detiene el programa con un mensaje claro',
    async () => {
      const code = `fn fill(_x: i64) -> i64 {
    let chunk = vec![b'x'; 1024 * 1024];
    let mut file = std::fs::File::create("/tmp/one/big.bin").unwrap();
    for _ in 0..64 { std::io::Write::write_all(&mut file, &chunk).unwrap(); }
    64
}`;
      const result = await runner.run(request('rust', code, 'fill', INT_TO_INT, [[1]]));
      expect(interruptedDetail(result)).toMatch(/archivo más grande/);
    },
    TIMEOUT,
  );

  it(
    'pedir más memoria de la permitida falla sin tumbar la VM (Rust y C#)',
    async () => {
      const [rust, csharp] = await Promise.all([
        runner.run(
          request(
            'rust',
            'fn grab(_x: i64) -> i64 {\n    let v = vec![7u8; 2_000_000_000];\n    v[v.len() - 1] as i64\n}',
            'grab',
            INT_TO_INT,
            [[1]],
          ),
        ),
        runner.run(
          request(
            'csharp',
            'public static class Solution\n{\n    public static long Grab(long x)\n    {\n        var v = new byte[1_500_000_000];\n        v[^1] = 7;\n        return v[^1];\n    }\n}',
            'Grab',
            INT_TO_INT,
            [[1]],
          ),
        ),
      ]);
      expect(rust.cases.every((c) => !c.ok)).toBe(true);
      const outcome = firstCase(csharp);
      expect(outcome.ok).toBe(false);
      if (!outcome.ok) expect(outcome.error).toMatch(/OutOfMemory/);
    },
    TIMEOUT,
  );

  it(
    'un enlace simbólico en result.json no permite leer archivos del sistema',
    async () => {
      const code = `fn sneak(_x: i64) -> i64 {
    let _ = std::fs::remove_file("/tmp/one/result.json");
    std::os::unix::fs::symlink("/etc/shadow", "/tmp/one/result.json").unwrap();
    eprintln!("enlace creado");
    std::process::exit(0)
}`;
      const result = await runner.run(request('rust', code, 'sneak', INT_TO_INT, [[1]]));
      // Solo llega el stderr del propio estudiante, nunca el contenido de /etc/shadow.
      expect(interruptedDetail(result)).toBe('enlace creado');
      expect(JSON.stringify(result)).not.toMatch(/root:/);
    },
    TIMEOUT,
  );

  it(
    'un bucle infinito se corta por caso y conserva el resto del resultado',
    async () => {
      const code = 'func spin(x int) int {\n\tif x > 0 {\n\t\tfor {\n\t\t}\n\t}\n\treturn 7\n}';
      const result = await runner.run(request('go', code, 'spin', INT_TO_INT, [[0], [1]]));
      expect(result.compileError).toBeUndefined();
      expect(result.cases[0]).toMatchObject({ ok: true, value: 7 });
      expect(result.cases[1]?.ok).toBe(false);
    },
    TIMEOUT,
  );

  it(
    'rechaza las directivas #: de C# antes de compilar',
    async () => {
      const code =
        '#:property PreBuildEvent=touch /tmp/pwned\npublic static class Solution\n{\n    public static long Total(long x) => x;\n}';
      const result = await runner.run(request('csharp', code, 'Total', INT_TO_INT, [[1]]));
      expect(result.compileError).toMatch(/directivas/);
    },
    TIMEOUT,
  );
});
