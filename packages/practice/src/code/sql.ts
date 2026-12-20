/**
 * Ejercicios SQL: el estudiante escribe UNA consulta de lectura; se ejecuta en PostgreSQL
 * real (PGlite, compilado a WebAssembly) contra datasets aleatorios que no conoce.
 */

// Dentro de una única sentencia SELECT/WITH solo pueden aparecer estas formas de escribir datos
// (CTE que modifican datos, SELECT INTO). El resto de comandos no cabe en un SELECT.
const FORBIDDEN = [
  'insert',
  'update',
  'delete',
  'merge',
  'into',
  'copy',
  'truncate',
  'drop',
  'alter',
  'create',
  'grant',
  'revoke',
];
// Funciones de sistema o que ejecutan SQL dinámico.
const FORBIDDEN_FUNCTIONS =
  /\b(pg_[a-z_]*|lo_[a-z_]+|dblink[a-z_]*|current_setting|set_config|query_to_xml[a-z_]*|cursor_to_xml[a-z_]*|txid_[a-z_]+)\s*\(/i;

/** Quita comentarios y literales (para analizar solo la estructura de la consulta). */
function stripLiterals(sql: string): string {
  return sql
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''")
    .replace(/\$([A-Za-z_]*)\$[\s\S]*?\$\1\$/g, "''")
    .replace(/"(?:[^"]|"")*"/g, '"x"');
}

/**
 * Valida la consulta del estudiante: una sola sentencia de lectura (SELECT/WITH),
 * sin escritura, sin control de transacciones y sin funciones de sistema.
 * Devuelve el motivo del rechazo o `null` si es aceptable.
 */
export function validateStudentSql(sql: string): string | null {
  if (sql.length > 10_000) return 'La consulta es demasiado larga.';
  const bare = stripLiterals(sql).trim().replace(/;\s*$/, '');
  if (!bare) return 'Escribe una consulta.';
  if (bare.includes(';')) return 'Solo se permite una sentencia.';
  if (!/^(select|with)\b/i.test(bare)) return 'La consulta debe empezar con SELECT o WITH.';
  const words = new Set(bare.toLowerCase().match(/[a-z_]+/g) ?? []);
  const blocked = FORBIDDEN.find((w) => words.has(w));
  if (blocked)
    return `No se permite «${blocked.toUpperCase()}» en esta práctica: solo consultas de lectura.`;
  if (FORBIDDEN_FUNCTIONS.test(bare)) return 'No se permiten funciones del sistema.';
  return null;
}

/**
 * Núcleo de ejecución (código fuente compartido por el worker de Node y el del navegador).
 * Cada caso corre en su propio esquema, que se elimina al terminar.
 * `req`: { schema, code, cases: [{ args: [dataset] }] } · dataset: { tabla: [{ columna: valor }] }
 */
export const SQL_CORE = String.raw`
function __normalize(v) {
  if (v instanceof Date) {
    const iso = v.toISOString();
    return iso.endsWith('T00:00:00.000Z') ? iso.slice(0, 10) : iso;
  }
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}
function __ident(name) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) throw new Error('Identificador inválido: ' + name);
  return '"' + name + '"';
}
// Orden de inserción que respeta las claves foráneas del esquema: primero las tablas referenciadas.
// No se confía en el orden de las claves del dataset porque se guarda como jsonb, y Postgres
// reordena las claves de los objetos (las más cortas primero): «fact_sales» quedaría antes
// que «dim_products». Si hay un ciclo, se conserva el orden original y Postgres informa el error.
async function __insertOrder(db, ns, tables) {
  const res = await db.query(
    "SELECT c.relname, p.relname FROM pg_constraint k" +
      " JOIN pg_class c ON c.oid = k.conrelid JOIN pg_class p ON p.oid = k.confrelid" +
      " JOIN pg_namespace n ON n.oid = c.relnamespace WHERE k.contype = 'f' AND n.nspname = $1",
    [ns],
    { rowMode: 'array' },
  );
  const parents = new Map(tables.map((t) => [t, new Set()]));
  for (const [child, parent] of res.rows) {
    if (child !== parent && parents.has(child) && parents.has(parent)) parents.get(child).add(parent);
  }
  const ordered = [];
  const placed = new Set();
  while (ordered.length < tables.length) {
    const next =
      tables.find((t) => !placed.has(t) && [...parents.get(t)].every((p) => placed.has(p))) ??
      tables.find((t) => !placed.has(t));
    placed.add(next);
    ordered.push(next);
  }
  return ordered;
}
async function runSql(db, req) {
  const out = { cases: [] };
  const base = 'run_' + Math.random().toString(36).slice(2, 10);
  for (let i = 0; i < req.cases.length; i++) {
    const ns = base + '_' + i;
    const start = Date.now();
    try {
      await db.exec('CREATE SCHEMA ' + ns + '; SET search_path TO ' + ns + ';');
      await db.exec(req.schema);
      const data = (req.cases[i].args && req.cases[i].args[0]) || {};
      for (const table of await __insertOrder(db, ns, Object.keys(data))) {
        for (const row of data[table]) {
          const cols = Object.keys(row);
          const sql = 'INSERT INTO ' + __ident(table) + ' (' + cols.map(__ident).join(', ') + ') VALUES (' + cols.map((_, k) => '$' + (k + 1)).join(', ') + ')';
          await db.query(sql, cols.map((c) => row[c]));
        }
      }
      const res = await db.query(req.code, [], { rowMode: 'array' });
      out.cases.push({ ok: true, value: res.rows.map((r) => r.map(__normalize)), ms: Date.now() - start });
    } catch (error) {
      out.cases.push({ ok: false, error: String(error && error.message ? error.message : error), ms: Date.now() - start });
    } finally {
      try { await db.exec('SET search_path TO public; DROP SCHEMA IF EXISTS ' + ns + ' CASCADE;'); } catch (e) {}
    }
  }
  return out;
}
`;

/** Compara filas de resultado; si el orden no importa, se ordenan antes. */
export function sortRows(rows: unknown): unknown {
  if (!Array.isArray(rows)) return rows;
  return [...rows].sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
}
