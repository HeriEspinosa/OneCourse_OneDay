import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { totalBudgetMs, type CodeRunRequest, type CodeRunResult, type CodeRunner } from '../runner';
import { SQL_CORE, validateStudentSql } from '../sql';

/**
 * Runner SQL: PostgreSQL real compilado a WebAssembly (PGlite) dentro de un worker.
 * - Aislamiento: el motor solo ve un sistema de archivos virtual en memoria (sin acceso al host ni a la red).
 * - Tiempo: PGlite no respeta `statement_timeout`, así que el límite es duro: se termina el worker.
 * - Higiene: cada caso usa un esquema propio que se elimina; si la instancia queda inconsistente, se recrea.
 * - Velocidad: el worker queda "caliente" (arrancar Postgres cuesta ~3-5 s; una consulta, milisegundos).
 */

const WORKER_CODE = `
const { parentPort, workerData } = require('node:worker_threads');
${SQL_CORE}
let dbPromise = null;
async function loadPglite() {
  // 1) por nombre (resuelve desde la app: Next, tests) · 2) ruta calculada (CLI y otros procesos)
  try { return await import(workerData.specifier); }
  catch (error) { if (!workerData.fallbackUrl) throw error; return await import(workerData.fallbackUrl); }
}
function getDb() {
  if (!dbPromise) dbPromise = loadPglite().then(({ PGlite }) => PGlite.create());
  return dbPromise;
}
parentPort.on('message', async ({ id, req }) => {
  try {
    const db = await getDb();
    if (req.ping) return parentPort.postMessage({ id, ready: true });
    const out = await runSql(db, req);
    const healthy = await db.query('SELECT 1', [], { rowMode: 'array' }).then((r) => r.rows.length === 1 && r.rows[0][0] === 1).catch(() => false);
    parentPort.postMessage({ id, out, healthy });
  } catch (error) {
    parentPort.postMessage({ id, out: { cases: [], compileError: String(error && error.message ? error.message : error) }, healthy: false });
  }
});
`;

const INIT_TIMEOUT_MS = 60_000;

const PGLITE = '@electric-sql/pglite';

function fallbackPgliteUrl(): string | null {
  try {
    // Resolución solo en tiempo de ejecución (CLI y tests bajo pnpm estricto): los empaquetadores
    // no deben analizar ni reescribir esta llamada; en Next.js el worker carga el paquete por nombre.
    return pathToFileURL(createRequire(import.meta.url).resolve(/* webpackIgnore: true */ PGLITE))
      .href;
  } catch {
    return null;
  }
}

export function createSqlRunner(options: { pgliteUrl?: string } = {}): CodeRunner {
  let worker: Worker | null = null;
  let ready: Promise<void> | null = null;
  let seq = 0;
  let queue: Promise<unknown> = Promise.resolve();
  const pending = new Map<
    number,
    (message: { out?: CodeRunResult; healthy?: boolean; ready?: boolean }) => void
  >();

  const kill = () => {
    const current = worker;
    worker = null;
    ready = null;
    for (const resolve of pending.values())
      resolve({ out: { cases: [], compileError: 'El motor SQL se reinició' }, healthy: false });
    pending.clear();
    void current?.terminate();
  };

  const send = <T>(
    req: unknown,
    timeoutMs: number,
    onTimeout: () => T,
  ): Promise<T | { out?: CodeRunResult; healthy?: boolean; ready?: boolean }> => {
    const w = worker!;
    const id = ++seq;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        kill();
        resolve(onTimeout());
      }, timeoutMs);
      pending.set(id, (message) => {
        clearTimeout(timer);
        pending.delete(id);
        resolve(message);
      });
      w.postMessage({ id, req });
    });
  };

  const ensureReady = () => {
    if (worker && ready) return ready;
    worker = new Worker(WORKER_CODE, {
      eval: true,
      workerData: { specifier: options.pgliteUrl ?? PGLITE, fallbackUrl: fallbackPgliteUrl() },
      resourceLimits: { maxOldGenerationSizeMb: 512 },
    });
    worker.on('message', (message: { id: number }) => pending.get(message.id)?.(message as never));
    worker.on('error', () => kill());
    // No mantiene vivo el proceso por sí solo (la CLI termina al acabar); el temporizador de cada ejecución sí.
    worker.unref();
    ready = send({ ping: true }, INIT_TIMEOUT_MS, () => ({ ready: false, timeout: true })).then(
      (message) => {
        if ('ready' in message && message.ready) return;
        const detail = 'out' in message ? message.out?.compileError : undefined;
        throw new Error(
          detail ? `El motor SQL no pudo iniciar: ${detail}` : 'El motor SQL no arrancó a tiempo',
        );
      },
    );
    return ready;
  };

  const execute = async (request: CodeRunRequest): Promise<CodeRunResult> => {
    const invalid = validateStudentSql(request.code);
    if (invalid) return { cases: [], compileError: invalid };
    try {
      await ensureReady();
    } catch (error) {
      kill();
      return { cases: [], compileError: (error as Error).message };
    }
    const budget = totalBudgetMs(request);
    const message = await send(
      { schema: request.sql?.schema ?? '', code: request.code, cases: request.cases },
      budget,
      () => ({
        out: {
          cases: request.cases.map(() => ({
            ok: false as const,
            error: `Tiempo agotado (${request.timeoutMs} ms)`,
            ms: request.timeoutMs,
          })),
        },
        healthy: false,
      }),
    );
    if (!message.healthy) kill();
    return message.out ?? { cases: [], compileError: 'Sin respuesta del motor SQL' };
  };

  return {
    name: 'sql-pglite',
    isolated: true,
    run(request) {
      // Una consulta a la vez por instancia: el aislamiento por esquema no admite concurrencia.
      const result = queue.then(() => execute(request));
      queue = result.catch(() => undefined);
      return result;
    },
  };
}
