/**
 * Puente para los lenguajes compilados (Rust, Go y C#).
 *
 * Cómo funciona una ejecución, paso a paso:
 *  1. A partir de la firma del ejercicio se genera un programa completo: primero el código del
 *     estudiante (así los números de línea de los errores coinciden con lo que ve en el editor) y
 *     después un `main` generado que hace de puente.
 *  2. El runner compila ese programa (`rustc`, `go build` o `dotnet build`).
 *  3. El binario lee `request.json` (ruta en ONE_REQUEST_FILE), convierte los argumentos JSON a los
 *     tipos declarados, llama a la función del estudiante con un tiempo máximo por caso y escribe el
 *     resultado en `result.json` (ruta en ONE_RESULT_FILE) con la misma forma que `CodeRunResult`.
 *
 * Solo se usa la biblioteca estándar de cada lenguaje: el entorno de ejecución no tiene red, así que
 * no se pueden descargar paquetes. En Rust eso obliga a incluir un lector/escritor JSON mínimo; en
 * C# se evita la serialización por reflexión porque las «file-based apps» la desactivan (AOT).
 */
import type { CodeRunRequest } from './runner';
import {
  parseSignature,
  typeKey,
  typeName,
  type CompiledLanguage,
  type TypeNode,
} from './signature';

export interface CompiledPlan {
  /** Archivos que hay que escribir en el directorio de trabajo. */
  files: Array<{ name: string; content: string }>;
  /** Contenido de `request.json` (los casos ya separados del resto de la petición). */
  requestJson: string;
  compile: { cmd: string; args: string[] };
  run: { cmd: string; args: string[] };
}

export interface PlanOptions {
  /** Directorio de trabajo absoluto (temporal en local, /tmp/one en el sandbox). */
  dir: string;
  /** true en Windows: los binarios llevan extensión .exe. */
  windows: boolean;
}

/** Une rutas con el separador adecuado sin depender de `node:path` (el sandbox usa rutas POSIX). */
function join(options: PlanOptions, name: string): string {
  const sep = options.windows ? '\\' : '/';
  return options.dir.endsWith(sep) ? options.dir + name : options.dir + sep + name;
}

/**
 * Rechaza las vías que dejarían ejecutar algo durante la COMPILACIÓN, antes de los límites de la
 * ejecución. En C#, las directivas `#:` de las «file-based apps» (`#:property`, `#:package`,
 * `#:sdk`, `#:project`) cambian el proyecto MSBuild que se genera: con una propiedad bastaría para
 * lanzar comandos al compilar. En Rust y Go no hay equivalente con rustc o `go build` sueltos
 * (sin build.rs, sin macros procedurales externas y con cgo desactivado).
 */
function forbiddenDirective(language: CompiledLanguage, code: string): string | undefined {
  if (language === 'csharp' && /^\s*#:/m.test(code))
    return 'Las directivas «#:» (property, package, sdk, project) no están permitidas en los ejercicios.';
  return undefined;
}

export function planCompiled(
  language: CompiledLanguage,
  request: CodeRunRequest,
  options: PlanOptions,
): CompiledPlan | { error: string } {
  if (!request.signature) return { error: 'El ejercicio no declara su firma (signature).' };
  const forbidden = forbiddenDirective(language, request.code);
  if (forbidden) return { error: forbidden };
  const parsed = parseSignature(request.signature);
  if (!parsed.ok) return { error: parsed.errors.join('; ') };
  const { params, returns } = parsed.value;
  const requestJson = JSON.stringify({
    timeoutMs: request.timeoutMs,
    cases: request.cases.map((c) => c.args),
  });
  const exe = options.windows ? '.exe' : '';

  switch (language) {
    case 'rust':
      return {
        files: [
          {
            name: 'solution.rs',
            content: rustProgram(request.code, request.entry, params, returns),
          },
        ],
        requestJson,
        compile: {
          cmd: 'rustc',
          args: [
            '--edition',
            '2024',
            '--error-format=short',
            '-C',
            'opt-level=1',
            '-C',
            'overflow-checks=on',
            '-C',
            'debuginfo=0',
            '-o',
            join(options, `one_bin${exe}`),
            join(options, 'solution.rs'),
          ],
        },
        run: { cmd: join(options, `one_bin${exe}`), args: [] },
      };
    case 'go':
      return {
        files: [
          { name: 'solution.go', content: goSolution(request.code) },
          { name: 'one_harness.go', content: goHarness(request.entry, params, returns) },
        ],
        requestJson,
        compile: {
          cmd: 'go',
          args: [
            'build',
            '-o',
            join(options, `one_bin${exe}`),
            join(options, 'solution.go'),
            join(options, 'one_harness.go'),
          ],
        },
        run: { cmd: join(options, `one_bin${exe}`), args: [] },
      };
    case 'csharp':
      return {
        files: [
          {
            name: 'solution.cs',
            content: csharpProgram(request.code, request.entry, params, returns),
          },
        ],
        requestJson,
        compile: {
          cmd: 'dotnet',
          args: [
            'build',
            join(options, 'solution.cs'),
            '-o',
            join(options, 'out'),
            '--nologo',
            '-v',
            'q',
          ],
        },
        run: {
          cmd: 'dotnet',
          args: [join(options, `out${options.windows ? '\\' : '/'}solution.dll`)],
        },
      };
  }
}

/**
 * Limpia la salida del compilador: quita las rutas del directorio temporal, descarta el ruido y
 * deja como mucho 12 líneas únicas con errores.
 */
export function cleanCompilerOutput(output: string, dir: string): string {
  const escaped = dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cleaned = output.replace(new RegExp(`${escaped}[\\\\/]?`, 'g'), '');
  const lines = cleaned
    .split(/\r?\n/)
    .map((l) =>
      l
        .replace(/\s+\[[^\]]*\.csproj\]$/, '')
        .replace(/^\.\//, '')
        .trimEnd(),
    )
    // Una línea útil señala un archivo y una posición, o es un error con código (Rust, C#).
    .filter((l) => /^[\w.-]+\.(rs|go|cs)[:(]\d/.test(l) || /^error(\[|:)/.test(l))
    .filter((l) => !/aborting due to|could not compile|warning/i.test(l));
  const unique = [...new Set(lines)];
  return unique.slice(0, 12).join('\n') || cleaned.trim().split(/\r?\n/).slice(-6).join('\n');
}

// ---------------------------------------------------------------------------------------------
// Rust
// ---------------------------------------------------------------------------------------------

/** Lector/escritor JSON mínimo (solo biblioteca estándar) y conversiones tipadas. */
const RUST_JSON = String.raw`
#[allow(dead_code)]
mod one_json {
    #[derive(Clone, Debug)]
    pub enum J { Null, Bool(bool), Num(f64), Str(String), Arr(Vec<J>), Obj(Vec<(String, J)>) }

    pub fn parse(s: &str) -> Result<J, String> {
        let b = s.as_bytes();
        let mut i = 0usize;
        let v = value(b, &mut i)?;
        ws(b, &mut i);
        if i != b.len() { return Err("JSON con datos sobrantes".into()); }
        Ok(v)
    }
    fn ws(b: &[u8], i: &mut usize) { while *i < b.len() && (b[*i] as char).is_ascii_whitespace() { *i += 1; } }
    fn value(b: &[u8], i: &mut usize) -> Result<J, String> {
        ws(b, i);
        if *i >= b.len() { return Err("JSON incompleto".into()); }
        match b[*i] {
            b'n' => lit(b, i, "null", J::Null),
            b't' => lit(b, i, "true", J::Bool(true)),
            b'f' => lit(b, i, "false", J::Bool(false)),
            b'"' => Ok(J::Str(string(b, i)?)),
            b'[' => {
                *i += 1;
                let mut v = Vec::new();
                ws(b, i);
                if *i < b.len() && b[*i] == b']' { *i += 1; return Ok(J::Arr(v)); }
                loop {
                    v.push(value(b, i)?);
                    ws(b, i);
                    if *i >= b.len() { return Err("JSON incompleto".into()); }
                    match b[*i] { b',' => *i += 1, b']' => { *i += 1; return Ok(J::Arr(v)); } _ => return Err("se esperaba , o ]".into()) }
                }
            }
            b'{' => {
                *i += 1;
                let mut v = Vec::new();
                ws(b, i);
                if *i < b.len() && b[*i] == b'}' { *i += 1; return Ok(J::Obj(v)); }
                loop {
                    ws(b, i);
                    if *i >= b.len() || b[*i] != b'"' { return Err("se esperaba una clave".into()); }
                    let k = string(b, i)?;
                    ws(b, i);
                    if *i >= b.len() || b[*i] != b':' { return Err("se esperaba :".into()); }
                    *i += 1;
                    let val = value(b, i)?;
                    v.push((k, val));
                    ws(b, i);
                    if *i >= b.len() { return Err("JSON incompleto".into()); }
                    match b[*i] { b',' => *i += 1, b'}' => { *i += 1; return Ok(J::Obj(v)); } _ => return Err("se esperaba , o }".into()) }
                }
            }
            _ => number(b, i),
        }
    }
    fn lit(b: &[u8], i: &mut usize, word: &str, v: J) -> Result<J, String> {
        if b[*i..].starts_with(word.as_bytes()) { *i += word.len(); Ok(v) } else { Err("literal JSON no válido".into()) }
    }
    fn number(b: &[u8], i: &mut usize) -> Result<J, String> {
        let start = *i;
        while *i < b.len() && matches!(b[*i], b'-' | b'+' | b'.' | b'e' | b'E' | b'0'..=b'9') { *i += 1; }
        std::str::from_utf8(&b[start..*i]).ok().and_then(|t| t.parse::<f64>().ok()).map(J::Num)
            .ok_or_else(|| "número JSON no válido".to_string())
    }
    fn hex4(b: &[u8], i: &mut usize) -> Result<u32, String> {
        if *i + 4 > b.len() { return Err("escape \\u incompleto".into()); }
        let t = std::str::from_utf8(&b[*i..*i + 4]).map_err(|_| "escape no válido".to_string())?;
        let n = u32::from_str_radix(t, 16).map_err(|_| "escape no válido".to_string())?;
        *i += 4;
        Ok(n)
    }
    fn string(b: &[u8], i: &mut usize) -> Result<String, String> {
        *i += 1;
        let mut out: Vec<u8> = Vec::new();
        loop {
            if *i >= b.len() { return Err("texto JSON sin cerrar".into()); }
            let c = b[*i];
            *i += 1;
            match c {
                b'"' => return String::from_utf8(out).map_err(|_| "UTF-8 no válido".to_string()),
                b'\\' => {
                    if *i >= b.len() { return Err("escape incompleto".into()); }
                    let e = b[*i];
                    *i += 1;
                    let ch: char = match e {
                        b'"' => '"', b'\\' => '\\', b'/' => '/', b'b' => '\u{8}', b'f' => '\u{c}',
                        b'n' => '\n', b'r' => '\r', b't' => '\t',
                        b'u' => {
                            let mut n = hex4(b, i)?;
                            if (0xD800..0xDC00).contains(&n) && *i + 1 < b.len() && b[*i] == b'\\' && b[*i + 1] == b'u' {
                                *i += 2;
                                let lo = hex4(b, i)?;
                                n = 0x10000 + ((n - 0xD800) << 10) + (lo.wrapping_sub(0xDC00) & 0x3FF);
                            }
                            char::from_u32(n).unwrap_or('\u{FFFD}')
                        }
                        _ => return Err("escape no válido".into()),
                    };
                    let mut buf = [0u8; 4];
                    out.extend_from_slice(ch.encode_utf8(&mut buf).as_bytes());
                }
                _ => out.push(c),
            }
        }
    }
    pub fn write(v: &J, out: &mut String) {
        match v {
            J::Null => out.push_str("null"),
            J::Bool(x) => out.push_str(if *x { "true" } else { "false" }),
            J::Num(x) => if x.is_finite() { out.push_str(&format!("{}", x)) } else { out.push_str("null") },
            J::Str(s) => quote(s, out),
            J::Arr(a) => {
                out.push('[');
                for (k, x) in a.iter().enumerate() { if k > 0 { out.push(','); } write(x, out); }
                out.push(']');
            }
            J::Obj(o) => {
                out.push('{');
                for (k, (key, x)) in o.iter().enumerate() { if k > 0 { out.push(','); } quote(key, out); out.push(':'); write(x, out); }
                out.push('}');
            }
        }
    }
    pub fn quote(s: &str, out: &mut String) {
        out.push('"');
        for c in s.chars() {
            match c {
                '"' => out.push_str("\\\""),
                '\\' => out.push_str("\\\\"),
                '\n' => out.push_str("\\n"),
                '\r' => out.push_str("\\r"),
                '\t' => out.push_str("\\t"),
                c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
                c => out.push(c),
            }
        }
        out.push('"');
    }

    pub trait FromJ: Sized { fn from_j(v: &J) -> Result<Self, String>; }
    pub trait ToJ { fn to_j(&self) -> J; }

    impl FromJ for i64 {
        fn from_j(v: &J) -> Result<Self, String> {
            match v { J::Num(x) if x.fract() == 0.0 && x.abs() <= 9007199254740991.0 => Ok(*x as i64), _ => Err("se esperaba un entero".into()) }
        }
    }
    impl FromJ for f64 {
        fn from_j(v: &J) -> Result<Self, String> { match v { J::Num(x) => Ok(*x), _ => Err("se esperaba un número".into()) } }
    }
    impl FromJ for bool {
        fn from_j(v: &J) -> Result<Self, String> { match v { J::Bool(x) => Ok(*x), _ => Err("se esperaba un booleano".into()) } }
    }
    impl FromJ for String {
        fn from_j(v: &J) -> Result<Self, String> { match v { J::Str(x) => Ok(x.clone()), _ => Err("se esperaba un texto".into()) } }
    }
    impl<T: FromJ> FromJ for Vec<T> {
        fn from_j(v: &J) -> Result<Self, String> { match v { J::Arr(a) => a.iter().map(T::from_j).collect(), _ => Err("se esperaba una lista".into()) } }
    }
    impl<T: FromJ> FromJ for std::collections::HashMap<String, T> {
        fn from_j(v: &J) -> Result<Self, String> {
            match v { J::Obj(o) => o.iter().map(|(k, x)| T::from_j(x).map(|t| (k.clone(), t))).collect(), _ => Err("se esperaba un objeto".into()) }
        }
    }

    impl ToJ for i64 { fn to_j(&self) -> J { J::Num(*self as f64) } }
    impl ToJ for i32 { fn to_j(&self) -> J { J::Num(*self as f64) } }
    impl ToJ for usize { fn to_j(&self) -> J { J::Num(*self as f64) } }
    impl ToJ for f64 { fn to_j(&self) -> J { J::Num(*self) } }
    impl ToJ for bool { fn to_j(&self) -> J { J::Bool(*self) } }
    impl ToJ for String { fn to_j(&self) -> J { J::Str(self.clone()) } }
    impl ToJ for &str { fn to_j(&self) -> J { J::Str((*self).to_string()) } }
    impl<T: ToJ> ToJ for Vec<T> { fn to_j(&self) -> J { J::Arr(self.iter().map(|x| x.to_j()).collect()) } }
    impl<T: ToJ> ToJ for std::collections::HashMap<String, T> {
        fn to_j(&self) -> J { J::Obj(self.iter().map(|(k, x)| (k.clone(), x.to_j())).collect()) }
    }
    impl<T: ToJ> ToJ for std::collections::BTreeMap<String, T> {
        fn to_j(&self) -> J { J::Obj(self.iter().map(|(k, x)| (k.clone(), x.to_j())).collect()) }
    }
}
`;

function rustProgram(code: string, entry: string, params: TypeNode[], returns: TypeNode): string {
  const decode = params
    .map(
      (p, i) =>
        `    let a${i}: ${typeName('rust', p)} = one_json::FromJ::from_j(&args[${i}]).map_err(|e| format!("argumento ${i + 1}: {}", e))?;`,
    )
    .join('\n');
  const call = params.map((_, i) => `a${i}`).join(', ');
  return `${code}

// ===== Puente ONE (generado: no forma parte de la solución) =====
${RUST_JSON}
fn one_case(args: &[one_json::J]) -> Result<one_json::J, String> {
    if args.len() != ${params.length} { return Err(format!("se esperaban ${params.length} argumentos y llegaron {}", args.len())); }
${decode}
    let r: ${typeName('rust', returns)} = ${entry}(${call});
    Ok(one_json::ToJ::to_j(&r))
}

fn main() {
    use one_json::J;
    std::panic::set_hook(Box::new(|_| {}));
    let req_text = std::fs::read_to_string(std::env::var("ONE_REQUEST_FILE").unwrap_or_default()).unwrap_or_default();
    let out_path = std::env::var("ONE_RESULT_FILE").unwrap_or_default();
    let req = one_json::parse(&req_text).unwrap_or(J::Null);
    let mut timeout_ms: u64 = 2000;
    let mut cases: Vec<Vec<J>> = Vec::new();
    if let J::Obj(fields) = req {
        for (k, v) in fields {
            match (k.as_str(), v) {
                ("timeoutMs", J::Num(n)) => timeout_ms = n as u64,
                ("cases", J::Arr(list)) => for c in list { if let J::Arr(a) = c { cases.push(a); } else { cases.push(Vec::new()); } },
                _ => {}
            }
        }
    }
    let total = cases.len();
    let mut out = String::from("{\\"cases\\":[");
    let mut first = true;
    let mut push = |out: &mut String, entry: String| { if !first { out.push(','); } first = false; out.push_str(&entry); };
    for (idx, args) in cases.into_iter().enumerate() {
        let start = std::time::Instant::now();
        let (tx, rx) = std::sync::mpsc::channel::<Result<J, String>>();
        let handle = std::thread::Builder::new()
            .stack_size(256 * 1024 * 1024)
            .spawn(move || { let r = one_case(&args); let _ = tx.send(r); })
            .expect("no se pudo crear el hilo");
        let received = rx.recv_timeout(std::time::Duration::from_millis(timeout_ms));
        let ms = start.elapsed().as_millis();
        match received {
            Ok(Ok(value)) => {
                let mut v = String::new();
                one_json::write(&value, &mut v);
                push(&mut out, format!("{{\\"ok\\":true,\\"value\\":{},\\"ms\\":{}}}", v, ms));
            }
            Ok(Err(e)) => {
                let mut q = String::new();
                one_json::quote(&e, &mut q);
                push(&mut out, format!("{{\\"ok\\":false,\\"error\\":{},\\"ms\\":{}}}", q, ms));
            }
            Err(std::sync::mpsc::RecvTimeoutError::Timeout) => {
                for _ in idx..total {
                    push(&mut out, format!("{{\\"ok\\":false,\\"error\\":\\"Tiempo agotado ({} ms)\\",\\"ms\\":{}}}", timeout_ms, ms));
                }
                out.push_str("]}");
                let _ = std::fs::write(&out_path, &out);
                std::process::exit(0);
            }
            Err(std::sync::mpsc::RecvTimeoutError::Disconnected) => {
                let message = match handle.join() {
                    Err(payload) => {
                        if let Some(s) = payload.downcast_ref::<&str>() { s.to_string() }
                        else if let Some(s) = payload.downcast_ref::<String>() { s.clone() }
                        else { "error desconocido".to_string() }
                    }
                    Ok(_) => "sin resultado".to_string(),
                };
                let mut q = String::new();
                one_json::quote(&format!("panic: {}", message), &mut q);
                push(&mut out, format!("{{\\"ok\\":false,\\"error\\":{},\\"ms\\":{}}}", q, ms));
            }
        }
    }
    out.push_str("]}");
    let _ = std::fs::write(&out_path, &out);
}
`;
}

// ---------------------------------------------------------------------------------------------
// Go
// ---------------------------------------------------------------------------------------------

/** El estudiante escribe su código con o sin `package main`; si falta, se añade. */
function goSolution(code: string): string {
  const withoutComments = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  return /^\s*package\s+\w+/.test(withoutComments) ? code : `package main\n\n${code}`;
}

function goHarness(entry: string, params: TypeNode[], returns: TypeNode): string {
  const decode = params
    .map(
      (p, i) =>
        `\tvar a${i} ${typeName('go', p)}\n\tif e := oneDecode(args[${i}], &a${i}); e != nil {\n\t\treturn nil, fmt.Errorf("argumento ${i + 1}: %v", e)\n\t}`,
    )
    .join('\n');
  const call = params.map((_, i) => `a${i}`).join(', ');
  return `// Puente ONE (generado: no forma parte de la solución).
package main

import (
\t"bytes"
\t"encoding/json"
\t"fmt"
\t"os"
\t"reflect"
\t"time"
)

func oneDecode(raw json.RawMessage, target interface{}) error {
\tdec := json.NewDecoder(bytes.NewReader(raw))
\treturn dec.Decode(target)
}

// oneNormalize convierte listas y mapas nil en vacíos para que el JSON sea [] o {} y no null.
func oneNormalize(v reflect.Value) interface{} {
\tswitch v.Kind() {
\tcase reflect.Invalid:
\t\treturn nil
\tcase reflect.Slice, reflect.Array:
\t\tout := make([]interface{}, v.Len())
\t\tfor i := range out {
\t\t\tout[i] = oneNormalize(v.Index(i))
\t\t}
\t\treturn out
\tcase reflect.Map:
\t\tout := make(map[string]interface{}, v.Len())
\t\tfor _, k := range v.MapKeys() {
\t\t\tout[fmt.Sprint(k.Interface())] = oneNormalize(v.MapIndex(k))
\t\t}
\t\treturn out
\tcase reflect.Interface, reflect.Pointer:
\t\tif v.IsNil() {
\t\t\treturn nil
\t\t}
\t\treturn oneNormalize(v.Elem())
\tdefault:
\t\treturn v.Interface()
\t}
}

func oneCase(args []json.RawMessage) (result interface{}, err error) {
\tdefer func() {
\t\tif r := recover(); r != nil {
\t\t\terr = fmt.Errorf("panic: %v", r)
\t\t}
\t}()
\tif len(args) != ${params.length} {
\t\treturn nil, fmt.Errorf("se esperaban ${params.length} argumentos y llegaron %d", len(args))
\t}
${decode}
\tvar r ${typeName('go', returns)} = ${entry}(${call})
\treturn oneNormalize(reflect.ValueOf(r)), nil
}

func main() {
\treqBytes, _ := os.ReadFile(os.Getenv("ONE_REQUEST_FILE"))
\tvar req struct {
\t\tTimeoutMs int64               \`json:"timeoutMs"\`
\t\tCases     [][]json.RawMessage \`json:"cases"\`
\t}
\t_ = json.Unmarshal(reqBytes, &req)
\tresults := make([]map[string]interface{}, 0, len(req.Cases))
\twrite := func() {
\t\tb, _ := json.Marshal(map[string]interface{}{"cases": results})
\t\t_ = os.WriteFile(os.Getenv("ONE_RESULT_FILE"), b, 0o600)
\t}
\ttype outcome struct {
\t\tvalue interface{}
\t\terr   error
\t}
\tfor i, args := range req.Cases {
\t\tstart := time.Now()
\t\tch := make(chan outcome, 1)
\t\tgo func(args []json.RawMessage) {
\t\t\tv, err := oneCase(args)
\t\t\tif err == nil {
\t\t\t\tif _, e := json.Marshal(v); e != nil {
\t\t\t\t\terr = fmt.Errorf("resultado no representable en JSON: %v", e)
\t\t\t\t}
\t\t\t}
\t\t\tch <- outcome{v, err}
\t\t}(args)
\t\tselect {
\t\tcase o := <-ch:
\t\t\tms := time.Since(start).Milliseconds()
\t\t\tif o.err != nil {
\t\t\t\tresults = append(results, map[string]interface{}{"ok": false, "error": o.err.Error(), "ms": ms})
\t\t\t} else {
\t\t\t\tresults = append(results, map[string]interface{}{"ok": true, "value": o.value, "ms": ms})
\t\t\t}
\t\tcase <-time.After(time.Duration(req.TimeoutMs) * time.Millisecond):
\t\t\tms := time.Since(start).Milliseconds()
\t\t\tfor j := i; j < len(req.Cases); j++ {
\t\t\t\tresults = append(results, map[string]interface{}{"ok": false, "error": fmt.Sprintf("Tiempo agotado (%d ms)", req.TimeoutMs), "ms": ms})
\t\t\t}
\t\t\twrite()
\t\t\tos.Exit(0)
\t\t}
\t}
\twrite()
}
`;
}

// ---------------------------------------------------------------------------------------------
// C#
// ---------------------------------------------------------------------------------------------

/** Lector tipado de JsonElement para cada tipo usado en la firma (sin reflexión). */
function csharpReaders(nodes: TypeNode[]): string {
  const done = new Map<string, string>();
  const visit = (node: TypeNode): string => {
    const key = typeKey(node);
    if (done.has(key)) return `R_${key}`;
    const type = typeName('csharp', node);
    let body: string;
    switch (node.kind) {
      case 'int':
        body = `if (e.ValueKind != System.Text.Json.JsonValueKind.Number || !e.TryGetInt64(out var v)) throw new System.FormatException("se esperaba un entero"); return v;`;
        break;
      case 'float':
        body = `if (e.ValueKind != System.Text.Json.JsonValueKind.Number) throw new System.FormatException("se esperaba un número"); return e.GetDouble();`;
        break;
      case 'bool':
        body = `if (e.ValueKind == System.Text.Json.JsonValueKind.True) return true; if (e.ValueKind == System.Text.Json.JsonValueKind.False) return false; throw new System.FormatException("se esperaba un booleano");`;
        break;
      case 'string':
        body = `if (e.ValueKind != System.Text.Json.JsonValueKind.String) throw new System.FormatException("se esperaba un texto"); return e.GetString()!;`;
        break;
      case 'list': {
        const inner = visit(node.of);
        body = `if (e.ValueKind != System.Text.Json.JsonValueKind.Array) throw new System.FormatException("se esperaba una lista"); var r = new ${type}(); foreach (var x in e.EnumerateArray()) r.Add(${inner}(x)); return r;`;
        break;
      }
      case 'map': {
        const inner = visit(node.of);
        body = `if (e.ValueKind != System.Text.Json.JsonValueKind.Object) throw new System.FormatException("se esperaba un objeto"); var r = new ${type}(); foreach (var p in e.EnumerateObject()) r[p.Name] = ${inner}(p.Value); return r;`;
        break;
      }
    }
    done.set(key, `    static ${type} R_${key}(System.Text.Json.JsonElement e) { ${body} }`);
    return `R_${key}`;
  };
  nodes.forEach(visit);
  return [...done.values()].join('\n');
}

function csharpProgram(code: string, entry: string, params: TypeNode[], returns: TypeNode): string {
  const decode = params
    .map((p, i) => `        var a${i} = R_${typeKey(p)}(args[${i}]);`)
    .join('\n');
  const call = params.map((_, i) => `a${i}`).join(', ');
  return `${code}

// ===== Puente ONE (generado: no forma parte de la solución) =====
public static class OneHarness
{
${csharpReaders(params)}

    static void OneWrite(System.Text.Json.Utf8JsonWriter w, object? v)
    {
        switch (v)
        {
            case null: w.WriteNullValue(); break;
            case bool b: w.WriteBooleanValue(b); break;
            case string s: w.WriteStringValue(s); break;
            case long l: w.WriteNumberValue(l); break;
            case int i: w.WriteNumberValue(i); break;
            case double d:
                if (!double.IsFinite(d)) throw new System.ArithmeticException("el resultado no es un número finito");
                w.WriteNumberValue(d); break;
            case float f:
                if (!float.IsFinite(f)) throw new System.ArithmeticException("el resultado no es un número finito");
                w.WriteNumberValue(f); break;
            case decimal m: w.WriteNumberValue(m); break;
            case System.Collections.IDictionary dict:
                w.WriteStartObject();
                foreach (System.Collections.DictionaryEntry e in dict)
                {
                    w.WritePropertyName(System.Convert.ToString(e.Key, System.Globalization.CultureInfo.InvariantCulture) ?? "");
                    OneWrite(w, e.Value);
                }
                w.WriteEndObject(); break;
            case System.Collections.IEnumerable seq:
                w.WriteStartArray();
                foreach (var x in seq) OneWrite(w, x);
                w.WriteEndArray(); break;
            default: throw new System.NotSupportedException("tipo de resultado no soportado: " + v.GetType().Name);
        }
    }

    static string OneCase(System.Text.Json.JsonElement args)
    {
        if (args.ValueKind != System.Text.Json.JsonValueKind.Array || args.GetArrayLength() != ${params.length})
            throw new System.ArgumentException("se esperaban ${params.length} argumentos");
${decode}
        ${typeName('csharp', returns)} r = Solution.${entry}(${call});
        var buffer = new System.IO.MemoryStream();
        using (var w = new System.Text.Json.Utf8JsonWriter(buffer)) { OneWrite(w, r); }
        return System.Text.Encoding.UTF8.GetString(buffer.ToArray());
    }

    public static int Main()
    {
        var resultPath = System.Environment.GetEnvironmentVariable("ONE_RESULT_FILE") ?? "result.json";
        using var req = System.Text.Json.JsonDocument.Parse(System.IO.File.ReadAllText(System.Environment.GetEnvironmentVariable("ONE_REQUEST_FILE") ?? "request.json"));
        int timeout = req.RootElement.GetProperty("timeoutMs").GetInt32();
        var cases = req.RootElement.GetProperty("cases");
        int n = cases.GetArrayLength();
        var buffer = new System.IO.MemoryStream();
        var w = new System.Text.Json.Utf8JsonWriter(buffer);
        w.WriteStartObject();
        w.WriteStartArray("cases");
        void Finish()
        {
            w.WriteEndArray();
            w.WriteEndObject();
            w.Flush();
            System.IO.File.WriteAllBytes(resultPath, buffer.ToArray());
        }
        for (int i = 0; i < n; i++)
        {
            var args = cases[i].Clone();
            var watch = System.Diagnostics.Stopwatch.StartNew();
            var task = System.Threading.Tasks.Task.Run(() => OneCase(args));
            string? error = null;
            bool done;
            try { done = task.Wait(timeout); }
            catch (System.AggregateException ex)
            {
                done = true;
                var inner = ex.InnerException ?? ex;
                error = inner.GetType().Name + ": " + inner.Message;
            }
            if (!done)
            {
                for (int j = i; j < n; j++)
                {
                    w.WriteStartObject();
                    w.WriteBoolean("ok", false);
                    w.WriteString("error", "Tiempo agotado (" + timeout + " ms)");
                    w.WriteNumber("ms", watch.ElapsedMilliseconds);
                    w.WriteEndObject();
                }
                Finish();
                System.Environment.Exit(0);
            }
            w.WriteStartObject();
            if (error == null)
            {
                w.WriteBoolean("ok", true);
                w.WritePropertyName("value");
                w.WriteRawValue(task.Result);
            }
            else
            {
                w.WriteBoolean("ok", false);
                w.WriteString("error", error);
            }
            w.WriteNumber("ms", watch.ElapsedMilliseconds);
            w.WriteEndObject();
        }
        Finish();
        return 0;
    }
}
`;
}
