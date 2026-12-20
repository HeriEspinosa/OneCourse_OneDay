import { describe, expect, it } from 'vitest';
import { compilePractice } from '../practice';
import { generateHiddenCases, gradeCode, verifyReference } from './grader';
import { createSqlRunner } from './runners/sql-runner';
import type { CodeKey, CodeSpec } from './schema';
import { validateStudentSql } from './sql';

const runner = createSqlRunner();

const exercise = (
  orderMatters: boolean,
  reference = 'SELECT cliente, SUM(total) AS total FROM pedidos GROUP BY cliente ORDER BY total DESC, cliente',
) => {
  const result = compilePractice({
    type: 'CODE',
    shared: {
      language: 'sql',
      sql: {
        schema:
          'CREATE TABLE pedidos (id int PRIMARY KEY, cliente text NOT NULL, total numeric(10,2) NOT NULL, fecha date);',
        orderMatters,
      },
      visibleTests: [
        {
          name: 'Ejemplo',
          data: {
            pedidos: [
              { id: 1, cliente: 'Ana', total: 10.5, fecha: '2026-01-02' },
              { id: 2, cliente: 'Luis', total: 30, fecha: '2026-01-03' },
              { id: 3, cliente: 'Ana', total: 5, fecha: '2026-01-04' },
            ],
          },
          expected: [
            ['Luis', 30],
            ['Ana', 15.5],
          ],
        },
      ],
      hidden: {
        count: 5,
        data: {
          type: 'object',
          fields: {
            pedidos: {
              type: 'array',
              minLength: 3,
              maxLength: 12,
              of: {
                type: 'object',
                fields: {
                  id: { type: 'index' },
                  cliente: { type: 'pick', values: ['Ana', 'Luis', 'Marta', 'Diego'] },
                  total: { type: 'float', min: 1, max: 500, decimals: 2 },
                  fecha: { type: 'date', from: '2026-01-01', to: '2026-12-31' },
                },
              },
            },
          },
        },
        reference,
      },
    },
    content: { es: { instructions: 'Total gastado por cliente, de mayor a menor.' } },
  });
  expect(result.issues).toEqual([]);
  return { spec: result.locales.es!.spec as CodeSpec, key: result.locales.es!.key as CodeKey };
};

describe('validateStudentSql', () => {
  it.each([
    ['SELECT * FROM pedidos', null],
    ['  with t as (select 1) select * from t;', null],
    ["SELECT 'DROP TABLE x' AS texto", null],
    ['SELECT 1; DROP TABLE pedidos', 'Solo se permite una sentencia.'],
    ['DELETE FROM pedidos', 'La consulta debe empezar con SELECT o WITH.'],
    ['WITH x AS (DELETE FROM pedidos RETURNING *) SELECT * FROM x', /DELETE/],
    ['SELECT * INTO copia FROM pedidos', /INTO/],
    ["SELECT pg_read_file('/etc/passwd')", 'No se permiten funciones del sistema.'],
    [
      "SELECT query_to_xml('delete from pedidos', true, true, '')",
      'No se permiten funciones del sistema.',
    ],
  ])('%s', (sql, expected) => {
    const result = validateStudentSql(sql);
    if (expected === null) expect(result).toBeNull();
    else if (expected instanceof RegExp) expect(result).toMatch(expected);
    else expect(result).toBe(expected);
  });
});

describe('ejercicios SQL (PostgreSQL en WebAssembly)', () => {
  it('genera datasets ocultos deterministas con ids únicos y fechas válidas', () => {
    const { key } = exercise(true);
    const cases = generateHiddenCases(key, 'semilla');
    expect(cases).toEqual(generateHiddenCases(key, 'semilla'));
    const rows = (cases[0]!.args[0] as { pedidos: Array<{ id: number; fecha: string }> }).pedidos;
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    expect(rows.every((r) => /^2026-\d{2}-\d{2}$/.test(r.fecha))).toBe(true);
  });

  it('la referencia del autor pasa sus tests visibles', async () => {
    const { spec, key } = exercise(true);
    expect(await verifyReference(spec, key, runner)).toEqual([]);
  }, 90_000);

  it('aprueba una consulta correcta escrita de otra forma', async () => {
    const { spec, key } = exercise(true);
    const code = 'select p.cliente, sum(p.total) from pedidos p group by 1 order by 2 desc, 1';
    const result = await gradeCode({ spec, key, seed: 'ok', runner, code });
    expect(result.compileError).toBeUndefined();
    expect(result.score).toBe(1);
  });

  it('copiar el resultado del ejemplo no aprueba los datasets ocultos', async () => {
    const { spec, key } = exercise(true);
    const cheat = "SELECT * FROM (VALUES ('Luis', 30), ('Ana', 15.5)) AS t(cliente, total)";
    const result = await gradeCode({ spec, key, seed: 'cheat', runner, code: cheat });
    expect(result.visible[0]!.ok).toBe(true);
    expect(result.hidden.passed).toBeLessThan(result.hidden.total);
  });

  it('si el orden importa, olvidar ORDER BY falla; si no importa, se acepta', async () => {
    const noOrder = 'SELECT cliente, SUM(total) FROM pedidos GROUP BY cliente';
    const strict = exercise(true);
    const loose = exercise(false, 'SELECT cliente, SUM(total) FROM pedidos GROUP BY cliente');
    expect((await gradeCode({ ...strict, seed: 'o', runner, code: noOrder })).score).toBeLessThan(
      1,
    );
    expect((await gradeCode({ ...loose, seed: 'o', runner, code: noOrder })).score).toBe(1);
  });

  it('inserta primero las tablas referenciadas aunque el dataset las liste después (orden de jsonb)', async () => {
    // jsonb ordena las claves por longitud: «fact_sales» (10) queda antes que «dim_products» (12).
    const schema = [
      'CREATE TABLE dim_products (product_sk int PRIMARY KEY, category text NOT NULL);',
      'CREATE TABLE fact_sales (sale_id int PRIMARY KEY, product_sk int NOT NULL REFERENCES dim_products(product_sk), units int NOT NULL);',
      'CREATE TABLE fact_returns (return_id int PRIMARY KEY, sale_id int NOT NULL REFERENCES fact_sales(sale_id));',
    ].join('\n');
    const dataset = {
      fact_returns: [{ return_id: 1, sale_id: 2 }],
      fact_sales: [
        { sale_id: 1, product_sk: 10, units: 2 },
        { sale_id: 2, product_sk: 10, units: 3 },
      ],
      dim_products: [{ product_sk: 10, category: 'audio' }],
    };
    const result = await runner.run({
      language: 'sql',
      timeoutMs: 5000,
      entry: '',
      sql: { schema },
      code: 'SELECT p.category, SUM(f.units), (SELECT count(*) FROM fact_returns) FROM fact_sales f JOIN dim_products p USING (product_sk) GROUP BY 1',
      cases: [{ args: [dataset] }],
    });
    expect(result.compileError).toBeUndefined();
    expect(result.cases[0]).toMatchObject({ ok: true, value: [['audio', 5, 1]] });
  }, 90_000);

  it('rechaza escrituras y corta las consultas infinitas sin tumbar el motor', async () => {
    const { spec, key } = exercise(true);
    const write = await gradeCode({
      spec,
      key,
      seed: 'w',
      runner,
      code: 'WITH x AS (DELETE FROM pedidos RETURNING *) SELECT * FROM x',
    });
    expect(write.compileError).toMatch(/DELETE/);

    const slow = await gradeCode({
      spec: { ...spec, timeoutMs: 300 },
      key: { ...key, count: 1, edgeCases: [] },
      seed: 'loop',
      runner,
      code: 'SELECT count(*) FROM generate_series(1, 2000000000)',
    });
    expect(slow.visible[0]!.error).toMatch(/Tiempo agotado/);

    // El motor se recrea y sigue calificando.
    const after = await gradeCode({ spec, key, seed: 'after', runner, code: key.reference });
    expect(after.score).toBe(1);
  }, 120_000);
});
