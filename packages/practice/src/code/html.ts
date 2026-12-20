/**
 * Ejercicios HTML/CSS con comprobaciones DECLARATIVAS.
 * El HTML del estudiante solo se analiza (nunca se ejecuta): se puede calificar en el servidor
 * sin sandbox, y el mismo verificador corre en el navegador (DOMParser) para el feedback inmediato.
 *
 * Las comprobaciones CSS no exigen un selector concreto: resuelven una mini-cascada
 * (especificidad, orden, !important, estilos en línea, estados como :hover y @media)
 * más herencia y una hoja mínima del navegador, y miran el valor que recibe cada elemento.
 * Se califica el resultado, no la forma de escribirlo.
 */

export type HtmlCheck =
  | {
      name: string;
      /** Selector CSS que se busca en el documento del estudiante. */
      selector: string;
      count?: { min?: number; max?: number; eq?: number };
      /** Texto exacto (normalizado) del primer elemento. */
      text?: string;
      /** El texto del primer elemento contiene… */
      textIncludes?: string;
      attr?: { name: string; equals?: string; exists?: boolean };
    }
  | {
      name: string;
      css: {
        /** Elementos a inspeccionar (todos deben cumplir). */
        selector: string;
        /** Una lista compite en la misma cascada (p. ej. `[background-color, background]`). */
        property: string | string[];
        /** Valor esperado; una lista acepta cualquiera (`[bold, '700']`). Sin valor: basta con que se declare. */
        value?: string | string[];
        valueIncludes?: string;
        /** El valor NO puede ser este (no declararlo también vale). */
        not?: string | string[];
        /** Estado dinámico simulado: las reglas `:hover` (etc.) aplican como si el elemento lo tuviera. */
        state?: 'hover' | 'focus' | 'focus-visible' | 'active';
        /** Incluye las reglas de los @media cuya condición contiene este texto (p. ej. `max-width`). */
        media?: string;
      };
    };

export interface ElementLike {
  tagName: string;
  textContent: string | null;
  parentElement: ElementLike | null;
  getAttribute(name: string): string | null;
  matches(selector: string): boolean;
}

/** Lo mínimo que necesitamos de un documento (DOMParser del navegador o linkedom en el servidor). */
export interface DomLike {
  querySelectorAll(selector: string): ArrayLike<ElementLike>;
}

export interface CssRule {
  selectors: string[];
  decls: Record<string, { value: string; important: boolean }>;
  /** Condición del @media que la contiene, si la hay. */
  media?: string;
}

/** Motivo del fallo, sin textos: cada interfaz lo traduce a su idioma. */
export type HtmlCheckFailure =
  | { code: 'count'; found: number }
  | { code: 'missing' }
  | { code: 'text'; value: string }
  | { code: 'attr'; name: string; value: string | null }
  | { code: 'css-missing'; selector: string; property: string }
  | { code: 'css-value'; property: string; value: string }
  | { code: 'selector' };

export interface HtmlCheckResult {
  name: string;
  ok: boolean;
  failure?: HtmlCheckFailure;
}

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
const list = (v: string | string[] | undefined) =>
  v === undefined ? undefined : Array.isArray(v) ? v : [v];

const NAMED_COLORS: Record<string, string> = {
  black: '#000000',
  white: '#ffffff',
  red: '#ff0000',
  green: '#008000',
  lime: '#00ff00',
  blue: '#0000ff',
  yellow: '#ffff00',
  orange: '#ffa500',
  purple: '#800080',
  gray: '#808080',
  grey: '#808080',
  silver: '#c0c0c0',
  navy: '#000080',
  teal: '#008080',
  maroon: '#800000',
  olive: '#808000',
  aqua: '#00ffff',
  cyan: '#00ffff',
  fuchsia: '#ff00ff',
  magenta: '#ff00ff',
  pink: '#ffc0cb',
  gold: '#ffd700',
};
const NAMED = new RegExp(
  String.raw`(^|[\s(,])(${Object.keys(NAMED_COLORS).join('|')})(?=$|[\s),])`,
  'g',
);

/** Normaliza valores CSS para compararlos: espacios, mayúsculas, colores (nombre, #abc, rgb()) y ceros con unidad. */
export function normCssValue(value: string): string {
  return norm(value)
    .replace(NAMED, (_, before: string, name: string) => `${before}${NAMED_COLORS[name]}`)
    .replace(/\s*([(),/])\s*/g, '$1')
    .replace(/#([0-9a-f])([0-9a-f])([0-9a-f])\b/g, '#$1$1$2$2$3$3')
    .replace(
      /rgba?\((\d+),(\d+),(\d+)(?:,(?:1|1\.0+))?\)/g,
      (_, r: string, g: string, b: string) =>
        `#${[r, g, b].map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`,
    )
    .replace(/(^|[\s(,])0(?:px|rem|em|%)(?=$|[\s),])/g, (_, before: string) => `${before}0`);
}

/** Divide `a, b:is(c, d)` por las comas de primer nivel. */
function splitSelectorList(selectorList: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of selectorList) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      out.push(current.trim());
      current = '';
    } else current += ch;
  }
  out.push(current.trim());
  return out.filter(Boolean);
}

function parseDecls(body: string): CssRule['decls'] {
  const decls: CssRule['decls'] = {};
  for (const part of body.split(';')) {
    const colon = part.indexOf(':');
    if (colon === -1) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    const raw = part.slice(colon + 1);
    const important = /!\s*important/i.test(raw);
    const value = raw.replace(/!\s*important/i, '').trim();
    if (prop && value) decls[prop] = { value, important };
  }
  return decls;
}

/** Analizador CSS mínimo: reglas `selector { prop: valor }` en orden, recordando su @media. */
export function parseCss(source: string): CssRule[] {
  const rules: CssRule[] = [];
  const walk = (text: string, media?: string) => {
    let i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open === -1) break;
      const prelude = text.slice(i, open).trim();
      let depth = 1;
      let j = open + 1;
      while (j < text.length && depth > 0) {
        if (text[j] === '{') depth++;
        else if (text[j] === '}') depth--;
        j++;
      }
      const body = text.slice(open + 1, j - 1);
      if (prelude.startsWith('@media')) walk(body, norm(prelude.slice(6)));
      else if (prelude.startsWith('@supports') || prelude.startsWith('@layer')) walk(body, media);
      else if (!prelude.startsWith('@'))
        rules.push({
          selectors: splitSelectorList(prelude),
          decls: parseDecls(body),
          ...(media ? { media } : {}),
        });
      i = j;
    }
  };
  walk(source.replace(/\/\*[\s\S]*?\*\//g, ''));
  return rules;
}

export function cssFromDocument(doc: DomLike): CssRule[] {
  return Array.from(doc.querySelectorAll('style')).flatMap((el) => parseCss(el.textContent ?? ''));
}

function skipIdent(s: string, i: number): number {
  while (i < s.length) {
    if (s[i] === '\\') i += 2;
    else if (/[\w-]/.test(s[i]!)) i++;
    else break;
  }
  return i;
}

function closingParen(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')' && --depth === 0) return i;
  }
  return s.length;
}

/** Especificidad (a, b, c) empaquetada en un número comparable. */
export function specificity(selector: string): number {
  let score = 0;
  let i = 0;
  while (i < selector.length) {
    const ch = selector[i]!;
    if (ch === '#') {
      score += 10_000;
      i = skipIdent(selector, i + 1);
    } else if (ch === '.') {
      score += 100;
      i = skipIdent(selector, i + 1);
    } else if (ch === '[') {
      score += 100;
      const close = selector.indexOf(']', i);
      i = close === -1 ? selector.length : close + 1;
    } else if (ch === ':') {
      if (selector[i + 1] === ':') {
        score += 1;
        i = skipIdent(selector, i + 2);
        continue;
      }
      const end = skipIdent(selector, i + 1);
      const name = selector.slice(i + 1, end).toLowerCase();
      if (selector[end] === '(') {
        const close = closingParen(selector, end);
        const args = selector.slice(end + 1, close);
        if (name === 'is' || name === 'not' || name === 'has' || name === 'matches')
          score += Math.max(0, ...splitSelectorList(args).map(specificity));
        else if (name !== 'where') score += 100;
        i = close + 1;
      } else {
        score +=
          name === 'before' || name === 'after' || name === 'first-line' || name === 'first-letter'
            ? 1
            : 100;
        i = end;
      }
    } else if (/[a-z]/i.test(ch)) {
      score += 1;
      i = skipIdent(selector, i);
    } else i++;
  }
  return score;
}

const DYNAMIC = /:(hover|focus-visible|focus-within|focus|active|visited|target)(?![\w-])/;

/** ¿Aplica `selector` al elemento con el estado simulado? Los demás estados dinámicos no aplican. */
function matchesInState(el: ElementLike, selector: string, state?: string): boolean {
  let s = state ? selector.replace(new RegExp(`:${state}(?![\\w-])`, 'g'), '') : selector;
  if (DYNAMIC.test(s) || s.includes('::')) return false;
  s = s.trim();
  if (!s || /[>+~]$/.test(s)) s += ' *';
  if (/^[>+~]/.test(s)) s = `* ${s}`;
  try {
    return el.matches(s);
  } catch {
    return false;
  }
}

interface Candidate {
  important: boolean;
  spec: number;
  order: number;
  value: string;
}

const beats = (a: Candidate, b: Candidate) =>
  a.important !== b.important
    ? a.important
    : a.spec !== b.spec
      ? a.spec > b.spec
      : a.order >= b.order;

/** Valor declarado que gana para `property` en el elemento (sin herencia). */
function cascadedValue(
  el: ElementLike,
  rules: CssRule[],
  properties: string[],
  opts: { state?: string; media?: string },
): string | undefined {
  let best: Candidate | undefined;
  const consider = (candidate: Candidate) => {
    if (!best || beats(candidate, best)) best = candidate;
  };
  const declIn = (decls: CssRule['decls']) => properties.map((p) => decls[p]).find(Boolean);
  rules.forEach((rule, order) => {
    const decl = declIn(rule.decls);
    if (!decl) return;
    if (rule.media && !(opts.media && rule.media.includes(norm(opts.media)))) return;
    const matching = rule.selectors.filter((sel) => matchesInState(el, sel, opts.state));
    if (matching.length)
      consider({
        important: decl.important,
        spec: Math.max(...matching.map(specificity)),
        order,
        value: decl.value,
      });
  });
  const inline = el.getAttribute('style');
  const decl = inline ? declIn(parseDecls(inline)) : undefined;
  if (decl)
    consider({
      important: decl.important,
      spec: 1_000_000,
      order: rules.length,
      value: decl.value,
    });
  return best?.value;
}

/** Propiedades que los hijos heredan del padre si nadie se las declara. */
const INHERITED = new Set([
  'color',
  'font',
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'line-height',
  'letter-spacing',
  'word-spacing',
  'text-align',
  'text-indent',
  'text-transform',
  'white-space',
  'visibility',
  'cursor',
  'direction',
  'list-style',
  'list-style-type',
]);

const BOLD = { 'font-weight': 'bold' };
/** Lo esencial de la hoja del navegador: corta la herencia donde el navegador ya decide. */
const USER_AGENT: Record<string, Record<string, string>> = {
  a: {
    color: 'linktext',
    'text-decoration': 'underline',
    'text-decoration-line': 'underline',
    cursor: 'pointer',
  },
  b: BOLD,
  strong: BOLD,
  th: BOLD,
  h1: BOLD,
  h2: BOLD,
  h3: BOLD,
  h4: BOLD,
  h5: BOLD,
  h6: BOLD,
};

/** Valor que recibe el elemento: cascada → hoja del navegador → herencia del padre. */
function resolvedValue(
  el: ElementLike,
  rules: CssRule[],
  properties: string[],
  opts: { state?: string; media?: string },
  depth = 0,
): string | undefined {
  const own = cascadedValue(el, rules, properties, opts);
  const inherit = own !== undefined && norm(own) === 'inherit';
  if (own !== undefined && !inherit) return own;
  if (!inherit) {
    const ua = USER_AGENT[el.tagName.toLowerCase()];
    const uaValue = ua && properties.map((p) => ua[p]).find(Boolean);
    if (uaValue) return uaValue;
    if (!properties.some((p) => INHERITED.has(p))) return undefined;
  }
  return el.parentElement && depth < 64
    ? resolvedValue(el.parentElement, rules, properties, opts, depth + 1)
    : undefined;
}

export function runHtmlChecks(doc: DomLike, checks: HtmlCheck[]): HtmlCheckResult[] {
  const css = cssFromDocument(doc);
  return checks.map((check) => {
    const failure = evaluate(doc, css, check);
    return failure ? { name: check.name, ok: false, failure } : { name: check.name, ok: true };
  });
}

function select(doc: DomLike, selector: string): ElementLike[] | undefined {
  try {
    return Array.from(doc.querySelectorAll(selector));
  } catch {
    return undefined;
  }
}

function evaluate(doc: DomLike, css: CssRule[], check: HtmlCheck): HtmlCheckFailure | undefined {
  if ('css' in check) {
    const { selector, state, media } = check.css;
    const properties = (list(check.css.property) ?? []).map((p) => p.toLowerCase());
    const property = properties[0]!;
    const elements = select(doc, selector);
    if (!elements) return { code: 'selector' };
    const expected = list(check.css.value)?.map(normCssValue);
    const forbidden = list(check.css.not)?.map(normCssValue);
    // Con solo `not`, no declarar la propiedad también cumple.
    const mustDeclare =
      expected !== undefined || check.css.valueIncludes !== undefined || forbidden === undefined;
    if (!elements.length) return mustDeclare ? { code: 'missing' } : undefined;
    for (const el of elements) {
      const value = resolvedValue(el, css, properties, { state, media });
      if (value === undefined) {
        if (mustDeclare) return { code: 'css-missing', selector, property };
        continue;
      }
      const v = normCssValue(value);
      if (forbidden?.includes(v)) return { code: 'css-value', property, value };
      if (expected && !expected.includes(v)) return { code: 'css-value', property, value };
      if (
        check.css.valueIncludes !== undefined &&
        !v.includes(normCssValue(check.css.valueIncludes))
      )
        return { code: 'css-value', property, value };
    }
    return undefined;
  }

  const found = select(doc, check.selector);
  if (!found) return { code: 'selector' };
  const inspectsFirst =
    check.text !== undefined || check.textIncludes !== undefined || check.attr !== undefined;
  // Sin condiciones explícitas, la comprobación significa «existe al menos uno».
  const count = check.count ?? (inspectsFirst ? undefined : { min: 1 });
  const n = found.length;
  if (
    count &&
    ((count.eq !== undefined && n !== count.eq) ||
      (count.min !== undefined && n < count.min) ||
      (count.max !== undefined && n > count.max))
  ) {
    return { code: 'count', found: n };
  }
  if (!inspectsFirst) return undefined;

  const first = found[0];
  if (!first) return { code: 'missing' };
  const text = (first.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (check.text !== undefined && norm(text) !== norm(check.text))
    return { code: 'text', value: text.slice(0, 80) };
  if (check.textIncludes !== undefined && !norm(text).includes(norm(check.textIncludes)))
    return { code: 'text', value: text.slice(0, 80) };
  if (check.attr) {
    const value = first.getAttribute(check.attr.name);
    if ((check.attr.exists ?? true) !== (value !== null))
      return { code: 'attr', name: check.attr.name, value };
    if (check.attr.equals !== undefined && norm(value) !== norm(check.attr.equals))
      return { code: 'attr', name: check.attr.name, value };
  }
  return undefined;
}
