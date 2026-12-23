/**
 * Firmas tipadas para los lenguajes compilados (Rust, Go y C#).
 *
 * Los ejercicios de código se comunican con el ejecutor mediante JSON: argumentos de entrada y
 * valor de salida. En JavaScript y Python eso es directo, pero en un lenguaje estático hace falta
 * saber el tipo de cada parámetro para convertir el JSON antes de llamar a la función del
 * estudiante. La firma declara esos tipos con una gramática mínima y portable:
 *
 *   tipo   := base | tipo "[]" | "map<" tipo ">"
 *   base   := "int" | "float" | "bool" | "string"
 *
 * - `int` es un entero de 64 bits; `float`, un doble; `T[]`, una lista; `map<T>`, un diccionario
 *   con claves de texto.
 * - La misma firma sirve para validar los datos del ejercicio al importarlo (tests visibles y casos
 *   borde) y para generar el puente de cada lenguaje (ver `compiled.ts`).
 */

export const COMPILED_LANGUAGES = ['rust', 'go', 'csharp'] as const;
export type CompiledLanguage = (typeof COMPILED_LANGUAGES)[number];

export function isCompiledLanguage(language: string): language is CompiledLanguage {
  return (COMPILED_LANGUAGES as readonly string[]).includes(language);
}

/** Árbol de un tipo ya analizado. */
export type TypeNode =
  | { kind: 'int' }
  | { kind: 'float' }
  | { kind: 'bool' }
  | { kind: 'string' }
  | { kind: 'list'; of: TypeNode }
  | { kind: 'map'; of: TypeNode };

/** Firma tal como se escribe en el YAML del ejercicio. */
export interface CodeSignature {
  params: string[];
  returns: string;
}

const BASE = new Set(['int', 'float', 'bool', 'string']);
/** Límite de anidamiento: evita firmas absurdas y recursión profunda al validar. */
const MAX_DEPTH = 6;

/** Analiza un tipo. Devuelve el árbol o un mensaje de error legible para quien escribe el ejercicio. */
export function parseType(source: string): TypeNode | { error: string } {
  const text = source.replace(/\s+/g, '');
  const parse = (s: string, depth: number): TypeNode | { error: string } => {
    if (depth > MAX_DEPTH) return { error: `tipo demasiado anidado: «${source}»` };
    if (s.endsWith('[]')) {
      const inner = parse(s.slice(0, -2), depth + 1);
      return 'error' in inner ? inner : { kind: 'list', of: inner };
    }
    if (s.startsWith('map<') && s.endsWith('>')) {
      const inner = parse(s.slice(4, -1), depth + 1);
      return 'error' in inner ? inner : { kind: 'map', of: inner };
    }
    if (BASE.has(s)) return { kind: s as 'int' | 'float' | 'bool' | 'string' };
    return {
      error: `tipo no válido «${source}»: usa int, float, bool, string, T[] o map<T>`,
    };
  };
  return parse(text, 0);
}

export interface ParsedSignature {
  params: TypeNode[];
  returns: TypeNode;
}

/** Analiza la firma completa. Los errores se devuelven juntos para mostrarlos de una vez. */
export function parseSignature(
  signature: CodeSignature,
): { ok: true; value: ParsedSignature } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const params = signature.params.map((p, i) => {
    const node = parseType(p);
    if ('error' in node) errors.push(`signature.params[${i}]: ${node.error}`);
    return node;
  });
  const returns = parseType(signature.returns);
  if ('error' in returns) errors.push(`signature.returns: ${returns.error}`);
  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { params: params as TypeNode[], returns: returns as TypeNode } };
}

/** ¿El valor JSON encaja en el tipo? Devuelve null si encaja o la ruta del primer fallo. */
export function checkValue(node: TypeNode, value: unknown, path = 'valor'): string | null {
  switch (node.kind) {
    case 'int':
      return Number.isSafeInteger(value) ? null : `${path}: se esperaba un entero`;
    case 'float':
      return typeof value === 'number' && Number.isFinite(value)
        ? null
        : `${path}: se esperaba un número`;
    case 'bool':
      return typeof value === 'boolean' ? null : `${path}: se esperaba un booleano`;
    case 'string':
      return typeof value === 'string' ? null : `${path}: se esperaba un texto`;
    case 'list': {
      if (!Array.isArray(value)) return `${path}: se esperaba una lista`;
      for (const [i, item] of value.entries()) {
        const issue = checkValue(node.of, item, `${path}[${i}]`);
        if (issue) return issue;
      }
      return null;
    }
    case 'map': {
      if (value === null || typeof value !== 'object' || Array.isArray(value))
        return `${path}: se esperaba un objeto (map)`;
      for (const [k, item] of Object.entries(value)) {
        const issue = checkValue(node.of, item, `${path}.${k}`);
        if (issue) return issue;
      }
      return null;
    }
  }
}

/** Nombre del tipo en cada lenguaje: lo usan el puente generado y la documentación del ejercicio. */
export function typeName(language: CompiledLanguage, node: TypeNode): string {
  switch (language) {
    case 'rust':
      switch (node.kind) {
        case 'int':
          return 'i64';
        case 'float':
          return 'f64';
        case 'bool':
          return 'bool';
        case 'string':
          return 'String';
        case 'list':
          return `Vec<${typeName(language, node.of)}>`;
        case 'map':
          return `std::collections::HashMap<String, ${typeName(language, node.of)}>`;
      }
      break;
    case 'go':
      switch (node.kind) {
        case 'int':
          return 'int';
        case 'float':
          return 'float64';
        case 'bool':
          return 'bool';
        case 'string':
          return 'string';
        case 'list':
          return `[]${typeName(language, node.of)}`;
        case 'map':
          return `map[string]${typeName(language, node.of)}`;
      }
      break;
    case 'csharp':
      switch (node.kind) {
        case 'int':
          return 'long';
        case 'float':
          return 'double';
        case 'bool':
          return 'bool';
        case 'string':
          return 'string';
        case 'list':
          return `System.Collections.Generic.List<${typeName(language, node.of)}>`;
        case 'map':
          return `System.Collections.Generic.Dictionary<string, ${typeName(language, node.of)}>`;
      }
  }
}

/** Clave estable de un tipo (para nombrar funciones generadas sin colisiones). */
export function typeKey(node: TypeNode): string {
  switch (node.kind) {
    case 'list':
      return `L_${typeKey(node.of)}`;
    case 'map':
      return `M_${typeKey(node.of)}`;
    default:
      return node.kind;
  }
}
