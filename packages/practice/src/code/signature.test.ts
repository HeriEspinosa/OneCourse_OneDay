import { describe, expect, it } from 'vitest';
import { cleanCompilerOutput, planCompiled } from './compiled';
import { codeAuthoringSchema, splitCode } from './schema';
import { checkValue, parseSignature, parseType, typeName } from './signature';

describe('parseType', () => {
  it('analiza tipos base, listas anidadas y mapas', () => {
    expect(parseType('int')).toEqual({ kind: 'int' });
    expect(parseType('string[][]')).toEqual({
      kind: 'list',
      of: { kind: 'list', of: { kind: 'string' } },
    });
    expect(parseType('map< float[] >')).toEqual({
      kind: 'map',
      of: { kind: 'list', of: { kind: 'float' } },
    });
  });

  it('rechaza tipos desconocidos con un mensaje legible', () => {
    const result = parseType('i32');
    expect(result).toHaveProperty('error');
    expect(JSON.stringify(result)).toContain('int, float, bool, string');
  });

  it('limita el anidamiento', () => {
    expect(parseType('int[][][][][][][][]')).toHaveProperty('error');
  });
});

describe('checkValue', () => {
  const sig = parseSignature({ params: ['int[]', 'map<bool>'], returns: 'float' });
  if (!sig.ok) throw new Error('firma de prueba inválida');
  const [ints, flags] = sig.value.params;

  it('acepta valores que encajan', () => {
    expect(checkValue(ints!, [1, 2, 3])).toBeNull();
    expect(checkValue(flags!, { a: true })).toBeNull();
    expect(checkValue(sig.value.returns, 2.5)).toBeNull();
  });

  it('señala la ruta del primer valor que no encaja', () => {
    expect(checkValue(ints!, [1, 2.5])).toBe('valor[1]: se esperaba un entero');
    expect(checkValue(flags!, { a: 'sí' })).toBe('valor.a: se esperaba un booleano');
    expect(checkValue(flags!, [])).toContain('se esperaba un objeto');
  });
});

describe('typeName', () => {
  const node = parseType('map<int[]>');
  if ('error' in node) throw new Error('tipo de prueba inválido');

  it('traduce el tipo a cada lenguaje', () => {
    expect(typeName('rust', node)).toBe('std::collections::HashMap<String, Vec<i64>>');
    expect(typeName('go', node)).toBe('map[string][]int');
    expect(typeName('csharp', node)).toBe(
      'System.Collections.Generic.Dictionary<string, System.Collections.Generic.List<long>>',
    );
  });
});

describe('splitCode con lenguajes compilados', () => {
  const base = {
    instructions: 'Suma los números.',
    language: 'rust',
    entry: 'total',
    signature: { params: ['int[]'], returns: 'int' },
    visibleTests: [{ args: [[1, 2, 3]], expected: 6 }],
    hidden: { reference: 'fn total(xs: Vec<i64>) -> i64 { xs.iter().sum() }' },
  };

  it('exige la firma en Rust, Go y C#', () => {
    const { signature: _omit, ...rest } = base;
    expect(codeAuthoringSchema.safeParse(rest).success).toBe(false);
  });

  it('acepta un ejercicio coherente y publica la firma en la spec', () => {
    const { spec, issues } = splitCode(codeAuthoringSchema.parse(base));
    expect(issues).toEqual([]);
    expect(spec.signature).toEqual({ params: ['int[]'], returns: 'int' });
  });

  it('detecta datos que no encajan en la firma', () => {
    const { issues } = splitCode(
      codeAuthoringSchema.parse({
        ...base,
        visibleTests: [
          { args: [[1, 2.5]], expected: 3.5 },
          { args: [[1], 2], expected: 1 },
        ],
        hidden: { ...base.hidden, edgeCases: [{ args: ['texto'] }] },
      }),
    );
    expect(issues).toEqual([
      'visibleTests[0]: argumento 1[1]: se esperaba un entero',
      'visibleTests[0]: expected: se esperaba un entero',
      'visibleTests[1]: tiene 2 argumentos y la firma declara 1',
      'hidden.edgeCases[0]: argumento 1: se esperaba una lista',
    ]);
  });

  it('informa de una firma mal escrita', () => {
    const { issues } = splitCode(
      codeAuthoringSchema.parse({ ...base, signature: { params: ['Vec<i64>'], returns: 'int' } }),
    );
    expect(issues[0]).toContain('signature.params[0]');
  });
});

describe('planCompiled', () => {
  const request = {
    code: 'func total(xs []int) int { return len(xs) }',
    entry: 'total',
    cases: [{ args: [[1, 2]] }],
    timeoutMs: 1000,
    signature: { params: ['int[]'], returns: 'int' },
  };

  it('Go: añade `package main` si falta y genera el puente en otro archivo', () => {
    const plan = planCompiled(
      'go',
      { ...request, language: 'go' },
      { dir: '/tmp/one', windows: false },
    );
    if ('error' in plan) throw new Error(plan.error);
    expect(plan.files.map((f) => f.name)).toEqual(['solution.go', 'one_harness.go']);
    expect(plan.files[0]!.content.startsWith('package main')).toBe(true);
    expect(plan.files[1]!.content).toContain('var r int = total(a0)');
    expect(JSON.parse(plan.requestJson)).toEqual({ timeoutMs: 1000, cases: [[[1, 2]]] });
  });

  it('C#: rechaza las directivas #: que alterarían el proyecto MSBuild', () => {
    for (const directive of ['#:property PreBuildEvent=id', '  #:package Foo@1.0', '#:sdk X']) {
      const plan = planCompiled(
        'csharp',
        { ...request, language: 'csharp', code: `${directive}\n${request.code}` },
        { dir: '/tmp/one', windows: false },
      );
      expect(plan).toEqual({ error: expect.stringMatching(/directivas/) });
    }
    // Un `#:` que no inicia línea (dentro de un string) no es una directiva.
    const plan = planCompiled(
      'csharp',
      { ...request, language: 'csharp', code: 'var s = "#:property";' },
      { dir: '/tmp/one', windows: false },
    );
    expect('error' in plan).toBe(false);
  });

  it('Rust y C#: el código del estudiante va primero (las líneas de error coinciden)', () => {
    for (const language of ['rust', 'csharp'] as const) {
      const code = `// línea 1 del estudiante\n${request.code}`;
      const plan = planCompiled(
        language,
        { ...request, code, language },
        { dir: 'C:\\tmp\\x', windows: true },
      );
      if ('error' in plan) throw new Error(plan.error);
      expect(plan.files[0]!.content.startsWith('// línea 1 del estudiante')).toBe(true);
    }
  });

  it('C#: genera lectores tipados sin reflexión', () => {
    const plan = planCompiled(
      'csharp',
      {
        ...request,
        language: 'csharp',
        entry: 'Stats',
        signature: { params: ['map<float[]>'], returns: 'float' },
      },
      { dir: '/tmp/one', windows: false },
    );
    if ('error' in plan) throw new Error(plan.error);
    const source = plan.files[0]!.content;
    expect(source).toContain('R_M_L_float');
    expect(source).toContain('R_L_float');
    expect(source).not.toContain('JsonSerializer');
  });

  it('sin firma no se puede generar el puente', () => {
    const { signature: _omit, ...noSignature } = request;
    expect(
      planCompiled('rust', { ...noSignature, language: 'rust' }, { dir: '/x', windows: false }),
    ).toEqual({ error: 'El ejercicio no declara su firma (signature).' });
  });
});

describe('cleanCompilerOutput', () => {
  it('quita las rutas temporales y deja solo las líneas útiles', () => {
    const output = [
      '# command-line-arguments',
      '/tmp/one/solution.go:3:9: undefined: y',
      "C:\\tmp\\run\\solution.cs(3,5): error CS0103: The name 'y' does not exist [C:\\tmp\\run\\solution.cs.csproj]",
      'error: aborting due to 1 previous error',
    ].join('\n');
    expect(cleanCompilerOutput(output, '/tmp/one')).toContain('solution.go:3:9: undefined: y');
    const cs = cleanCompilerOutput(output, 'C:\\tmp\\run');
    expect(cs).toContain("solution.cs(3,5): error CS0103: The name 'y' does not exist");
    expect(cs).not.toContain('csproj');
    expect(cs).not.toContain('aborting');
  });
});
