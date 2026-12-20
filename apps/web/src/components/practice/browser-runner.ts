'use client';

import { PY_HARNESS, SQL_CORE, validateStudentSql } from '@one/practice/browser';

/**
 * Ejecuta los TESTS VISIBLES en el navegador para dar feedback inmediato.
 * Es solo una ayuda: la calificación real (con tests ocultos aleatorios) ocurre en el servidor.
 */

export type BrowserCase =
  { ok: true; value: unknown; ms: number } | { ok: false; error: string; ms: number };
export interface BrowserRunResult {
  cases: BrowserCase[];
  compileError?: string;
}

const JS_WORKER = `
self.onmessage = (e) => {
  const { code, entry, cases } = e.data;
  const out = { cases: [] };
  let fn;
  try {
    fn = new Function(code + '\\n;return (typeof ' + entry + " !== 'undefined') ? " + entry + ' : undefined;')();
    if (typeof fn !== 'function') throw new Error('No se encontró la función "' + entry + '"');
  } catch (err) {
    out.compileError = (err && err.name ? err.name + ': ' : '') + (err && err.message ? err.message : String(err));
    self.postMessage(out);
    return;
  }
  for (const c of cases) {
    const start = performance.now();
    try {
      const value = fn(...JSON.parse(JSON.stringify(c.args)));
      const parsed = JSON.parse(JSON.stringify({ v: value }));
      out.cases.push({ ok: true, value: parsed.v === undefined ? null : parsed.v, ms: Math.round(performance.now() - start) });
    } catch (err) {
      out.cases.push({ ok: false, error: (err && err.name ? err.name + ': ' : '') + (err && err.message ? err.message : String(err)), ms: Math.round(performance.now() - start) });
    }
  }
  self.postMessage(out);
};`;

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js';

const PY_WORKER = `
importScripts('${PYODIDE_URL}');
let ready = null;
self.onmessage = async (e) => {
  try {
    ready = ready || loadPyodide();
    const py = await ready;
    let stdout = '';
    py.setStdout({ batched: (s) => { stdout += s; } });
    py.FS.writeFile('/tmp/request.json', JSON.stringify(e.data.request));
    py.runPython("import os; os.environ['ONE_REQUEST_FILE'] = '/tmp/request.json'");
    try { await py.runPythonAsync(e.data.harness); } catch (err) { if (!String(err).includes('SystemExit')) throw err; }
    self.postMessage(JSON.parse(stdout));
  } catch (err) {
    self.postMessage({ cases: [], compileError: String(err && err.message ? err.message : err) });
  }
};`;

// PGlite: PostgreSQL real en WebAssembly. Misma versión y mismo núcleo que el calificador del servidor.
const PGLITE_URL = 'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.5.8/dist/index.js';

const SQL_WORKER = `
import { PGlite } from '${PGLITE_URL}';
${SQL_CORE}
let db = null;
self.onmessage = async (e) => {
  try {
    db = db || (await PGlite.create());
    self.postMessage(await runSql(db, e.data));
  } catch (err) {
    db = null;
    self.postMessage({ cases: [], compileError: String(err && err.message ? err.message : err) });
  }
};`;

let pyWorker: Worker | null = null;
let sqlWorker: Worker | null = null;

function workerFrom(source: string, type: WorkerType = 'classic'): Worker {
  return new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })), { type });
}

function withTimeout(
  worker: Worker,
  payload: unknown,
  budgetMs: number,
  cases: number,
  keepAlive = false,
): Promise<BrowserRunResult> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      worker.terminate();
      if (worker === pyWorker) pyWorker = null;
      if (worker === sqlWorker) sqlWorker = null;
      resolve({
        cases: Array.from({ length: cases }, () => ({
          ok: false as const,
          error: `Tiempo agotado (${budgetMs} ms)`,
          ms: budgetMs,
        })),
      });
    }, budgetMs);
    worker.onmessage = (e: MessageEvent<BrowserRunResult>) => {
      clearTimeout(timer);
      if (!keepAlive) worker.terminate();
      resolve(e.data);
    };
    worker.postMessage(payload);
  });
}

export async function runInBrowser(params: {
  language: 'javascript' | 'typescript' | 'python' | 'sql';
  code: string;
  entry: string;
  cases: Array<{ args: unknown[] }>;
  timeoutMs: number;
  sql?: { schema: string };
}): Promise<BrowserRunResult> {
  const budget = params.timeoutMs * Math.max(1, params.cases.length) + 1000;

  if (params.language === 'sql') {
    const invalid = validateStudentSql(params.code);
    if (invalid) return { cases: [], compileError: invalid };
    sqlWorker ??= workerFrom(SQL_WORKER, 'module');
    // La primera vez se descarga e inicia PostgreSQL (WebAssembly): margen extra.
    return withTimeout(
      sqlWorker,
      { schema: params.sql?.schema ?? '', code: params.code, cases: params.cases },
      budget + 30_000,
      params.cases.length,
      true,
    );
  }

  if (params.language === 'python') {
    pyWorker ??= workerFrom(PY_WORKER);
    // La primera vez Pyodide se descarga (~10 MB): margen extra.
    return withTimeout(
      pyWorker,
      { request: params, harness: PY_HARNESS },
      budget + 45_000,
      params.cases.length,
      true,
    );
  }

  let code = params.code;
  if (params.language === 'typescript') {
    try {
      const { transform } = await import('sucrase');
      code = transform(code, { transforms: ['typescript'] }).code;
    } catch (error) {
      return { cases: [], compileError: `SyntaxError: ${(error as Error).message}` };
    }
  }
  return withTimeout(
    workerFrom(JS_WORKER),
    { code, entry: params.entry, cases: params.cases },
    budget,
    params.cases.length,
  );
}
