// Safe recursive-descent math expression evaluator (no eval / Function)
// Supports: +, -, *, /, ^, parentheses, x variable, pi, e,
// sin, cos, tan, asin, acos, atan, sqrt, abs, ln, log, exp, floor, ceil

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.replace(/\s+/g, '');

  while (i < s.length) {
    const ch = s[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
        numStr += s[i++];
      }
      const parsed = Number(numStr);
      if (Number.isNaN(parsed)) throw new Error('Invalid number');
      tokens.push({ type: 'num', value: parsed });
      continue;
    }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let ident = '';
      while (
        i < s.length &&
        ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= 'A' && s[i] <= 'Z'))
      ) {
        ident += s[i++].toLowerCase();
      }
      tokens.push({ type: 'ident', value: ident });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    throw new Error(`Unexpected character: ${ch}`);
  }

  // Insert implicit multiplication tokens: 2x -> 2*x, 2(x) -> 2*(x), x(y) -> x*(y), )( -> )*(
  const out: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    const prev = out[out.length - 1];
    if (prev) {
      const prevIsVal = prev.type === 'num' || prev.type === 'rparen' || (prev.type === 'ident' && !isFunctionName(prev.value));
      const currStartsVal = curr.type === 'num' || curr.type === 'lparen' || curr.type === 'ident';
      if (prevIsVal && currStartsVal) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(curr);
  }
  return out;
}

function isFunctionName(name: string): boolean {
  return [
    'sin',
    'cos',
    'tan',
    'asin',
    'acos',
    'atan',
    'sqrt',
    'abs',
    'ln',
    'log',
    'exp',
    'floor',
    'ceil',
  ].includes(name);
}

export function compileMathExpression(rawExpr: string): ((x: number) => number) | null {
  const trimmed = rawExpr.trim().replace(/^y\s*=\s*/i, '').replace(/^f\(x\)\s*=\s*/i, '');
  if (!trimmed) return null;

  let tokens: Token[];
  try {
    tokens = tokenize(trimmed);
  } catch {
    return null;
  }

  return (xVal: number): number => {
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseExpr = (): number => {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '+' ||
             peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '-') {
        const op = (consume() as { type: 'op'; value: string }).value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parsePower();
      while (
        peek()?.type === 'op' &&
        ((peek() as { type: 'op'; value: string }).value === '*' ||
          (peek() as { type: 'op'; value: string }).value === '/')
      ) {
        const op = (consume() as { type: 'op'; value: string }).value;
        const right = parsePower();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    };

    const parsePower = (): number => {
      const base = parseUnary();
      if (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '^') {
        consume();
        const exponent = parsePower();
        return Math.pow(base, exponent);
      }
      return base;
    };

    const parseUnary = (): number => {
      if (peek()?.type === 'op') {
        const op = (peek() as { type: 'op'; value: string }).value;
        if (op === '+' || op === '-') {
          consume();
          const val = parseUnary();
          return op === '-' ? -val : val;
        }
      }
      return parsePrimary();
    };

    const parsePrimary = (): number => {
      const tok = peek();
      if (!tok) return NaN;

      if (tok.type === 'num') {
        consume();
        return tok.value;
      }

      if (tok.type === 'lparen') {
        consume();
        const val = parseExpr();
        if (peek()?.type === 'rparen') consume();
        return val;
      }

      if (tok.type === 'ident') {
        consume();
        const name = tok.value;
        if (name === 'x') return xVal;
        if (name === 'pi') return Math.PI;
        if (name === 'e') return Math.E;

        if (isFunctionName(name)) {
          let arg = NaN;
          if (peek()?.type === 'lparen') {
            consume();
            arg = parseExpr();
            if (peek()?.type === 'rparen') consume();
          } else {
            arg = parseUnary();
          }
          switch (name) {
            case 'sin':
              return Math.sin(arg);
            case 'cos':
              return Math.cos(arg);
            case 'tan':
              return Math.tan(arg);
            case 'asin':
              return Math.asin(arg);
            case 'acos':
              return Math.acos(arg);
            case 'atan':
              return Math.atan(arg);
            case 'sqrt':
              return Math.sqrt(arg);
            case 'abs':
              return Math.abs(arg);
            case 'ln':
              return Math.log(arg);
            case 'log':
              return Math.log10(arg);
            case 'exp':
              return Math.exp(arg);
            case 'floor':
              return Math.floor(arg);
            case 'ceil':
              return Math.ceil(arg);
          }
        }
      }

      return NaN;
    };

    try {
      const result = parseExpr();
      return pos === tokens.length ? result : NaN;
    } catch {
      return NaN;
    }
  };
}
