/**
 * Harnesses de ejecución. Se ejecutan como proceso independiente (local) o
 * dentro de la microVM (producción). Leen la petición JSON por stdin y
 * escriben el resultado JSON por stdout. Mismo código en ambos entornos.
 */

export const JS_HARNESS = String.raw`
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';

const req = JSON.parse(readFileSync(process.env.ONE_REQUEST_FILE || 0, 'utf8'));
const out = { cases: [] };
const logs = [];

try {
  let source = req.code;
  if (req.language === 'typescript') source = stripTypeScriptTypes(source, { mode: 'strip' });
  const context = vm.createContext({
    console: { log: (...a) => logs.push(a.map(String).join(' ')), error: () => {}, warn: () => {} },
  });
  const script = new vm.Script(
    source + '\n;globalThis.__entry = (typeof ' + req.entry + " !== 'undefined') ? " + req.entry + ' : undefined;',
    { filename: 'solution.js' },
  );
  script.runInContext(context, { timeout: req.timeoutMs });
  if (typeof context.__entry !== 'function') throw new Error('No se encontró la función "' + req.entry + '"');

  const call = new vm.Script('__out = JSON.stringify({ v: __entry(...JSON.parse(__args)) });');
  for (const c of req.cases) {
    const start = performance.now();
    try {
      context.__args = JSON.stringify(c.args);
      call.runInContext(context, { timeout: req.timeoutMs });
      const parsed = JSON.parse(context.__out);
      out.cases.push({ ok: true, value: parsed.v === undefined ? null : parsed.v, ms: Math.round(performance.now() - start) });
    } catch (error) {
      const message = error && error.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT'
        ? 'Tiempo agotado (' + req.timeoutMs + ' ms)'
        : (error && error.name ? error.name + ': ' : '') + (error && error.message ? error.message : String(error));
      out.cases.push({ ok: false, error: message, ms: Math.round(performance.now() - start) });
    }
  }
} catch (error) {
  out.compileError = (error && error.name ? error.name + ': ' : '') + (error && error.message ? error.message : String(error));
}

process.stdout.write(JSON.stringify(out));
`;

export const PY_HARNESS = String.raw`
import sys, json, time, os

_path = os.environ.get("ONE_REQUEST_FILE")
req = json.load(open(_path, encoding="utf-8")) if _path else json.loads(sys.stdin.read())
out = {"cases": []}
ns = {"__name__": "solution"}
try:
    exec(compile(req["code"], "solution.py", "exec"), ns)
    fn = ns.get(req["entry"])
    if not callable(fn):
        raise NameError('No se encontró la función "' + req["entry"] + '"')
except Exception as e:
    out["compileError"] = type(e).__name__ + ": " + str(e)
    sys.stdout.write(json.dumps(out))
    sys.exit(0)

for case in req["cases"]:
    start = time.perf_counter()
    try:
        value = fn(*json.loads(json.dumps(case["args"])))
        value = json.loads(json.dumps(value))
        out["cases"].append({"ok": True, "value": value, "ms": round((time.perf_counter() - start) * 1000)})
    except Exception as e:
        out["cases"].append({"ok": False, "error": type(e).__name__ + ": " + str(e), "ms": round((time.perf_counter() - start) * 1000)})

sys.stdout.write(json.dumps(out))
`;
