/**
 * Evaluador aritmético seguro para ítems parametrizados (sin `eval`).
 * Soporta: números, variables, + - * / % ^, paréntesis, menos unario y
 * funciones round(x, d), floor, ceil, abs, min, max, sqrt, pow, log, exp.
 */

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'paren'; value: '(' | ')' }
  | { type: 'comma' };

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  round: (x, d = 0) => {
    const f = 10 ** d;
    return Math.round((x + Number.EPSILON) * f) / f;
  },
  floor: Math.floor,
  ceil: Math.ceil,
  abs: Math.abs,
  min: Math.min,
  max: Math.max,
  sqrt: Math.sqrt,
  pow: Math.pow,
  log: Math.log,
  exp: Math.exp,
};

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i]!;
    if (/\s/.test(ch)) {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      const match = /^\d*\.?\d+(?:e[+-]?\d+)?/i.exec(source.slice(i));
      if (!match) throw new Error(`Número inválido en la posición ${i}`);
      tokens.push({ type: 'num', value: Number(match[0]) });
      i += match[0].length;
    } else if (/[a-zA-Z_]/.test(ch)) {
      const match = /^[a-zA-Z_][a-zA-Z0-9_]*/.exec(source.slice(i))!;
      tokens.push({ type: 'id', value: match[0] });
      i += match[0].length;
    } else if ('+-*/%^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
    } else if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
    } else if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
    } else {
      throw new Error(`Carácter no permitido "${ch}"`);
    }
  }
  return tokens;
}

const PRECEDENCE: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3 };

export function evaluate(source: string, vars: Record<string, number> = {}): number {
  const tokens = tokenize(source);
  let pos = 0;

  const peek = () => tokens[pos];
  const expect = (predicate: (t: Token | undefined) => boolean, message: string) => {
    if (!predicate(tokens[pos])) throw new Error(message);
    return tokens[pos++]!;
  };

  function primary(): number {
    const token = tokens[pos++];
    if (!token) throw new Error('Expresión incompleta');
    if (token.type === 'num') return token.value;
    if (token.type === 'op' && token.value === '-') return -unaryOperand();
    if (token.type === 'op' && token.value === '+') return unaryOperand();
    if (token.type === 'paren' && token.value === '(') {
      const value = expression(0);
      expect((t) => t?.type === 'paren' && t.value === ')', 'Falta ")"');
      return value;
    }
    if (token.type === 'id') {
      const next = peek();
      if (next?.type === 'paren' && next.value === '(') {
        const fn = FUNCTIONS[token.value];
        if (!fn) throw new Error(`Función desconocida "${token.value}"`);
        pos++;
        const args: number[] = [];
        if (!(peek()?.type === 'paren' && (peek() as { value: string }).value === ')')) {
          args.push(expression(0));
          while (peek()?.type === 'comma') {
            pos++;
            args.push(expression(0));
          }
        }
        expect((t) => t?.type === 'paren' && t.value === ')', 'Falta ")" en la función');
        return fn(...args);
      }
      if (!(token.value in vars)) throw new Error(`Variable desconocida "${token.value}"`);
      return vars[token.value]!;
    }
    throw new Error('Token inesperado');
  }

  // El menos unario liga más fuerte que * pero menos que ^ (-2^2 = -4).
  function unaryOperand(): number {
    let value = primary();
    const next = peek();
    if (next?.type === 'op' && next.value === '^') {
      pos++;
      value = value ** expression(PRECEDENCE['^']!);
    }
    return value;
  }

  function expression(minPrec: number): number {
    let left = primary();
    for (;;) {
      const op = peek();
      if (op?.type !== 'op') break;
      const prec = PRECEDENCE[op.value]!;
      if (prec < minPrec) break;
      pos++;
      // ^ es asociativo a la derecha
      const right = expression(op.value === '^' ? prec : prec + 1);
      switch (op.value) {
        case '+':
          left += right;
          break;
        case '-':
          left -= right;
          break;
        case '*':
          left *= right;
          break;
        case '/':
          left /= right;
          break;
        case '%':
          left %= right;
          break;
        case '^':
          left **= right;
          break;
      }
    }
    return left;
  }

  const result = expression(0);
  if (pos !== tokens.length) throw new Error('Expresión con tokens sobrantes');
  if (!Number.isFinite(result)) throw new Error('El resultado no es un número finito');
  return result;
}

/** Valida que la expresión sea evaluable con las variables declaradas. */
export function checkExpression(source: string, varNames: string[]): string | null {
  try {
    evaluate(source, Object.fromEntries(varNames.map((n) => [n, 1.5])));
    return null;
  } catch (error) {
    return (error as Error).message;
  }
}
