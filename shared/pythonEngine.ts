// Constrained Python-subset lexer, AST parser, and trace-emitting evaluator.
// Runs safely in both browser and Node worker_threads with zero eval/Function/host globals.

export type TraceEventType =
  | 'assign'
  | 'loop_start'
  | 'loop_iter'
  | 'condition'
  | 'call'
  | 'return'
  | 'output'
  | 'error'
  | 'try'
  | 'except';

export interface ActiveLoopInfo {
  variable: string;
  value: unknown;
  index: number;
  total: number | null;
}

export interface NativeObject {
  __pyNative: true;
  name: string;
  methods: Record<string, (args: unknown[], line: number) => unknown>;
  snapshot?: () => Record<string, unknown>;
}

export function isNativeObject(v: unknown): v is NativeObject {
  return typeof v === 'object' && v !== null && (v as NativeObject).__pyNative === true;
}

export interface TraceStep {
  step: number;
  line: number;
  event: TraceEventType;
  variables: Record<string, unknown>;
  lists: Record<string, unknown[]>;
  activeLoop: ActiveLoopInfo | null;
  branchTaken: boolean | null;
  output: string[];
  description: string;
  robotState?: Record<string, unknown>;
}

export interface PythonExecutionResult {
  supported: boolean;
  unsupportedReason?: string;
  success: boolean;
  error?: string;
  errorLine?: number;
  output: string[];
  steps: TraceStep[];
  finalVariables: Record<string, unknown>;
  truncated?: boolean;
}

const MAX_STEPS_DEFAULT = 500;
const MAX_OUTPUT_LINES = 100;
const MAX_LIST_LEN = 200;
const MAX_CALL_DEPTH = 30;

const UNSUPPORTED_KEYWORDS = new Set([
  'import',
  'from',
  'class',
  'async',
  'await',
  'lambda',
  'yield',
  'with',
  'global',
  'nonlocal',
  'del',
  'match',
  'case',
]);

type TokenType =
  | 'NUMBER'
  | 'STRING'
  | 'FSTRING'
  | 'IDENT'
  | 'KEYWORD'
  | 'OP'
  | 'NEWLINE'
  | 'INDENT'
  | 'DEDENT'
  | 'EOF';

interface Token {
  type: TokenType;
  value: string;
  line: number;
}

const KEYWORDS = new Set([
  'False',
  'True',
  'None',
  'and',
  'or',
  'not',
  'in',
  'is',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'def',
  'return',
  'break',
  'continue',
  'pass',
  'try',
  'except',
  'raise',
  'as',
]);

export class UnsupportedPythonError extends Error {
  line: number;
  constructor(message: string, line = 1) {
    super(message);
    this.name = 'UnsupportedPythonError';
    this.line = line;
  }
}

export class PythonRuntimeError extends Error {
  line: number;
  pyType: string;
  constructor(pyType: string, message: string, line = 1) {
    super(`${pyType}: ${message}`);
    this.name = 'PythonRuntimeError';
    this.pyType = pyType;
    this.line = line;
  }
}

function tokenize(source: string): Token[] {
  const lines = source.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const tokens: Token[] = [];
  const indentStack: number[] = [0];

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const raw = lines[lineIdx];
    const lineNum = lineIdx + 1;

    // Count leading spaces (tabs = 4 spaces)
    let pos = 0;
    let indent = 0;
    while (pos < raw.length && (raw[pos] === ' ' || raw[pos] === '\t')) {
      indent += raw[pos] === '\t' ? 4 : 1;
      pos++;
    }

    // Blank or comment-only line
    if (pos >= raw.length || raw[pos] === '#') {
      continue;
    }

    const prevIndent = indentStack[indentStack.length - 1];
    if (indent > prevIndent) {
      indentStack.push(indent);
      tokens.push({ type: 'INDENT', value: '', line: lineNum });
    } else if (indent < prevIndent) {
      while (indentStack.length > 1 && indentStack[indentStack.length - 1] > indent) {
        indentStack.pop();
        tokens.push({ type: 'DEDENT', value: '', line: lineNum });
      }
      if (indentStack[indentStack.length - 1] !== indent) {
        throw new PythonRuntimeError('IndentationError', 'unindent does not match any outer indentation level', lineNum);
      }
    }

    let parenDepth = 0;
    while (pos < raw.length) {
      const ch = raw[pos];
      if (ch === ' ' || ch === '\t') {
        pos++;
        continue;
      }
      if (ch === '#') {
        break;
      }
      if (ch === '@') {
        throw new UnsupportedPythonError('Decorators (@) are not supported in the constrained interpreter or Code Time Machine.', lineNum);
      }

      // f-string
      if ((ch === 'f' || ch === 'F') && (raw[pos + 1] === '"' || raw[pos + 1] === "'")) {
        const quote = raw[pos + 1];
        if (raw.slice(pos + 1, pos + 4) === quote.repeat(3)) {
          throw new UnsupportedPythonError('Triple-quoted strings are not supported.', lineNum);
        }
        pos += 2;
        let strVal = '';
        let closed = false;
        while (pos < raw.length) {
          const c = raw[pos];
          if (c === '\\' && pos + 1 < raw.length) {
            const nxt = raw[pos + 1];
            strVal += nxt === 'n' ? '\n' : nxt === 't' ? '\t' : nxt;
            pos += 2;
            continue;
          }
          if (c === quote) {
            closed = true;
            pos++;
            break;
          }
          strVal += c;
          pos++;
        }
        if (!closed) {
          throw new PythonRuntimeError('SyntaxError', 'unterminated f-string literal', lineNum);
        }
        tokens.push({ type: 'FSTRING', value: strVal, line: lineNum });
        continue;
      }

      // String literal
      if (ch === '"' || ch === "'") {
        if (raw.slice(pos, pos + 3) === ch.repeat(3)) {
          throw new UnsupportedPythonError('Triple-quoted strings are not supported.', lineNum);
        }
        const quote = ch;
        pos++;
        let strVal = '';
        let closed = false;
        while (pos < raw.length) {
          const c = raw[pos];
          if (c === '\\' && pos + 1 < raw.length) {
            const nxt = raw[pos + 1];
            strVal += nxt === 'n' ? '\n' : nxt === 't' ? '\t' : nxt;
            pos += 2;
            continue;
          }
          if (c === quote) {
            closed = true;
            pos++;
            break;
          }
          strVal += c;
          pos++;
        }
        if (!closed) {
          throw new PythonRuntimeError('SyntaxError', 'unterminated string literal', lineNum);
        }
        tokens.push({ type: 'STRING', value: strVal, line: lineNum });
        continue;
      }

      // Number
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(raw[pos + 1] ?? ''))) {
        let num = '';
        let dotSeen = false;
        while (pos < raw.length && (/[0-9]/.test(raw[pos]) || (raw[pos] === '.' && !dotSeen))) {
          if (raw[pos] === '.') dotSeen = true;
          num += raw[pos];
          pos++;
        }
        tokens.push({ type: 'NUMBER', value: num, line: lineNum });
        continue;
      }

      // Identifier or keyword
      if (/[A-Za-z_]/.test(ch)) {
        let id = '';
        while (pos < raw.length && /[A-Za-z0-9_]/.test(raw[pos])) {
          id += raw[pos];
          pos++;
        }
        if (UNSUPPORTED_KEYWORDS.has(id)) {
          throw new UnsupportedPythonError(
            `Keyword "${id}" is not supported in the constrained Python Time Machine.`,
            lineNum
          );
        }
        tokens.push({
          type: KEYWORDS.has(id) ? 'KEYWORD' : 'IDENT',
          value: id,
          line: lineNum,
        });
        continue;
      }

      // Two-char operators
      const two = raw.slice(pos, pos + 2);
      if (
        ['==', '!=', '<=', '>=', '//', '**', '+=', '-=', '*=', '/='].includes(two)
      ) {
        tokens.push({ type: 'OP', value: two, line: lineNum });
        pos += 2;
        continue;
      }

      // Single-char operators & delimiters
      if ('+-*/%<>=:.,()[]{}'.includes(ch)) {
        if (ch === '(' || ch === '[' || ch === '{') parenDepth++;
        if (ch === ')' || ch === ']' || ch === '}') parenDepth = Math.max(0, parenDepth - 1);
        tokens.push({ type: 'OP', value: ch, line: lineNum });
        pos++;
        continue;
      }

      throw new PythonRuntimeError('SyntaxError', `unexpected character '${ch}'`, lineNum);
    }

    if (parenDepth === 0) {
      tokens.push({ type: 'NEWLINE', value: '\n', line: lineNum });
    }
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    tokens.push({ type: 'DEDENT', value: '', line: lines.length || 1 });
  }
  tokens.push({ type: 'EOF', value: '', line: lines.length || 1 });
  return tokens;
}

// ---- AST Types ----

type Expr =
  | { kind: 'Literal'; value: unknown; line: number }
  | { kind: 'FString'; template: string; line: number }
  | { kind: 'Var'; name: string; line: number }
  | { kind: 'List'; items: Expr[]; line: number }
  | { kind: 'Tuple'; items: Expr[]; line: number }
  | { kind: 'Dict'; entries: Array<{ key: Expr; value: Expr }>; line: number }
  | { kind: 'ListComp'; element: Expr; target: string; iter: Expr; condition: Expr | null; line: number }
  | { kind: 'Unary'; op: string; expr: Expr; line: number }
  | { kind: 'Binary'; op: string; left: Expr; right: Expr; line: number }
  | { kind: 'Compare'; left: Expr; ops: string[]; comparators: Expr[]; line: number }
  | { kind: 'Ternary'; test: Expr; body: Expr; orelse: Expr; line: number }
  | { kind: 'Call'; callee: Expr; args: Expr[]; line: number }
  | { kind: 'Attr'; obj: Expr; attr: string; line: number }
  | { kind: 'Subscript'; obj: Expr; index: Expr; line: number }
  | { kind: 'Slice'; obj: Expr; start: Expr | null; end: Expr | null; line: number };

type Stmt =
  | { kind: 'Pass'; line: number }
  | { kind: 'Break'; line: number }
  | { kind: 'Continue'; line: number }
  | { kind: 'Return'; value: Expr | null; line: number }
  | { kind: 'Raise'; expr: Expr | null; line: number }
  | { kind: 'ExprStmt'; expr: Expr; line: number }
  | { kind: 'Assign'; targets: string[]; value: Expr; line: number }
  | { kind: 'SubscriptAssign'; obj: Expr; index: Expr; value: Expr; line: number }
  | { kind: 'AugAssign'; target: string; op: string; value: Expr; line: number }
  | { kind: 'If'; branches: Array<{ test: Expr | null; body: Stmt[]; line: number }>; line: number }
  | { kind: 'For'; targets: string[]; iter: Expr; body: Stmt[]; line: number }
  | { kind: 'While'; test: Expr; body: Stmt[]; line: number }
  | { kind: 'Def'; name: string; params: string[]; body: Stmt[]; line: number }
  | { kind: 'Try'; body: Stmt[]; exceptType: string | null; exceptBody: Stmt[]; line: number };

class Parser {
  private tokens: Token[];
  private idx = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): Token {
    return this.tokens[this.idx + offset] ?? this.tokens[this.tokens.length - 1];
  }

  private advance(): Token {
    const t = this.peek();
    if (this.idx < this.tokens.length - 1) this.idx++;
    return t;
  }

  private match(type: TokenType, value?: string): boolean {
    const t = this.peek();
    if (t.type !== type) return false;
    if (value !== undefined && t.value !== value) return false;
    return true;
  }

  private consume(type: TokenType, value?: string, msg?: string): Token {
    const t = this.peek();
    if (!this.match(type, value)) {
      throw new PythonRuntimeError('SyntaxError', msg ?? `expected ${value ?? type}, got '${t.value || t.type}'`, t.line);
    }
    return this.advance();
  }

  private skipNewlines(): void {
    while (this.match('NEWLINE')) this.advance();
  }

  parseProgram(): Stmt[] {
    const stmts: Stmt[] = [];
    this.skipNewlines();
    while (!this.match('EOF')) {
      stmts.push(this.parseStmt());
      this.skipNewlines();
    }
    return stmts;
  }

  private parseBlock(): Stmt[] {
    this.consume('OP', ':', "expected ':'");
    this.consume('NEWLINE', undefined, 'expected newline after :');
    this.consume('INDENT', undefined, 'expected an indented block');
    const stmts: Stmt[] = [];
    this.skipNewlines();
    while (!this.match('DEDENT') && !this.match('EOF')) {
      stmts.push(this.parseStmt());
      this.skipNewlines();
    }
    if (this.match('DEDENT')) this.advance();
    return stmts;
  }

  private parseStmt(): Stmt {
    const t = this.peek();

    if (t.type === 'KEYWORD') {
      if (t.value === 'pass') {
        this.advance();
        this.consumeEndOfLine();
        return { kind: 'Pass', line: t.line };
      }
      if (t.value === 'break') {
        this.advance();
        this.consumeEndOfLine();
        return { kind: 'Break', line: t.line };
      }
      if (t.value === 'continue') {
        this.advance();
        this.consumeEndOfLine();
        return { kind: 'Continue', line: t.line };
      }
      if (t.value === 'return') {
        this.advance();
        let value: Expr | null = null;
        if (!this.match('NEWLINE') && !this.match('EOF') && !this.match('DEDENT')) {
          value = this.parseTupleOrExpr();
        }
        this.consumeEndOfLine();
        return { kind: 'Return', value, line: t.line };
      }
      if (t.value === 'raise') {
        this.advance();
        let expr: Expr | null = null;
        if (!this.match('NEWLINE') && !this.match('EOF') && !this.match('DEDENT')) {
          expr = this.parseExpr();
        }
        this.consumeEndOfLine();
        return { kind: 'Raise', expr, line: t.line };
      }
      if (t.value === 'if') {
        return this.parseIf();
      }
      if (t.value === 'for') {
        return this.parseFor();
      }
      if (t.value === 'while') {
        return this.parseWhile();
      }
      if (t.value === 'def') {
        return this.parseDef();
      }
      if (t.value === 'try') {
        return this.parseTry();
      }
    }

    // Check assignment, aug-assignment, or expression
    const first = this.parseTupleOrExpr();
    const nxt = this.peek();

    if (nxt.type === 'OP' && nxt.value === '=') {
      this.advance();
      const val = this.parseTupleOrExpr();
      this.consumeEndOfLine();
      if (first.kind === 'Var') {
        return { kind: 'Assign', targets: [first.name], value: val, line: t.line };
      }
      if (first.kind === 'Tuple' && first.items.every((i) => i.kind === 'Var')) {
        return {
          kind: 'Assign',
          targets: first.items.map((i) => (i as { kind: 'Var'; name: string }).name),
          value: val,
          line: t.line,
        };
      }
      if (first.kind === 'Subscript') {
        return { kind: 'SubscriptAssign', obj: first.obj, index: first.index, value: val, line: t.line };
      }
      throw new PythonRuntimeError('SyntaxError', 'cannot assign to target expression', t.line);
    }

    if (nxt.type === 'OP' && ['+=', '-=', '*=', '/='].includes(nxt.value)) {
      if (first.kind !== 'Var') {
        throw new PythonRuntimeError('SyntaxError', 'augmented assignment target must be a variable', t.line);
      }
      const op = this.advance().value;
      const val = this.parseExpr();
      this.consumeEndOfLine();
      return { kind: 'AugAssign', target: first.name, op, value: val, line: t.line };
    }

    this.consumeEndOfLine();
    return { kind: 'ExprStmt', expr: first, line: t.line };
  }

  private consumeEndOfLine(): void {
    if (this.match('NEWLINE')) {
      this.advance();
    } else if (!this.match('EOF') && !this.match('DEDENT')) {
      const t = this.peek();
      throw new PythonRuntimeError('SyntaxError', `unexpected token '${t.value}'`, t.line);
    }
  }

  private parseIf(): Stmt {
    const start = this.consume('KEYWORD', 'if');
    const branches: Array<{ test: Expr | null; body: Stmt[]; line: number }> = [];
    const firstTest = this.parseExpr();
    const firstBody = this.parseBlock();
    branches.push({ test: firstTest, body: firstBody, line: start.line });

    while (this.match('KEYWORD', 'elif')) {
      const elifTok = this.advance();
      const test = this.parseExpr();
      const body = this.parseBlock();
      branches.push({ test, body, line: elifTok.line });
    }
    if (this.match('KEYWORD', 'else')) {
      const elseTok = this.advance();
      const body = this.parseBlock();
      branches.push({ test: null, body, line: elseTok.line });
    }
    return { kind: 'If', branches, line: start.line };
  }

  private parseFor(): Stmt {
    const start = this.consume('KEYWORD', 'for');
    const targets: string[] = [];
    targets.push(this.consume('IDENT', undefined, 'expected loop variable').value);
    while (this.match('OP', ',')) {
      this.advance();
      targets.push(this.consume('IDENT', undefined, 'expected loop variable').value);
    }
    this.consume('KEYWORD', 'in', "expected 'in' in for loop");
    const iter = this.parseExpr();
    const body = this.parseBlock();
    return { kind: 'For', targets, iter, body, line: start.line };
  }

  private parseWhile(): Stmt {
    const start = this.consume('KEYWORD', 'while');
    const test = this.parseExpr();
    const body = this.parseBlock();
    return { kind: 'While', test, body, line: start.line };
  }

  private parseDef(): Stmt {
    const start = this.consume('KEYWORD', 'def');
    const name = this.consume('IDENT', undefined, 'expected function name').value;
    this.consume('OP', '(', "expected '('");
    const params: string[] = [];
    if (!this.match('OP', ')')) {
      params.push(this.consume('IDENT', undefined, 'expected parameter name').value);
      while (this.match('OP', ',')) {
        this.advance();
        if (this.match('OP', ')')) break;
        params.push(this.consume('IDENT', undefined, 'expected parameter name').value);
      }
    }
    this.consume('OP', ')', "expected ')'");
    const body = this.parseBlock();
    return { kind: 'Def', name, params, body, line: start.line };
  }

  private parseTry(): Stmt {
    const start = this.consume('KEYWORD', 'try');
    const body = this.parseBlock();
    this.consume('KEYWORD', 'except', "expected 'except' after 'try'");
    let exceptType: string | null = null;
    if (this.match('IDENT')) {
      exceptType = this.advance().value;
      if (this.match('KEYWORD', 'as')) {
        this.advance();
        this.consume('IDENT');
      }
    }
    const exceptBody = this.parseBlock();
    return { kind: 'Try', body, exceptType, exceptBody, line: start.line };
  }

  private parseTupleOrExpr(): Expr {
    const first = this.parseExpr();
    if (this.match('OP', ',')) {
      const items = [first];
      while (this.match('OP', ',')) {
        this.advance();
        if (
          this.match('NEWLINE') ||
          this.match('EOF') ||
          this.match('OP', '=') ||
          this.match('OP', ')')
        ) {
          break;
        }
        items.push(this.parseExpr());
      }
      return { kind: 'Tuple', items, line: first.line };
    }
    return first;
  }

  private parseExpr(): Expr {
    const expr = this.parseOr();
    if (this.match('KEYWORD', 'if')) {
      this.advance();
      const test = this.parseOr();
      this.consume('KEYWORD', 'else', "expected 'else' in conditional expression");
      const orelse = this.parseExpr();
      return { kind: 'Ternary', test, body: expr, orelse, line: expr.line };
    }
    return expr;
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.match('KEYWORD', 'or')) {
      const op = this.advance().value;
      const right = this.parseAnd();
      left = { kind: 'Binary', op, left, right, line: left.line };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseNot();
    while (this.match('KEYWORD', 'and')) {
      const op = this.advance().value;
      const right = this.parseNot();
      left = { kind: 'Binary', op, left, right, line: left.line };
    }
    return left;
  }

  private parseNot(): Expr {
    if (this.match('KEYWORD', 'not')) {
      const t = this.advance();
      return { kind: 'Unary', op: 'not', expr: this.parseNot(), line: t.line };
    }
    return this.parseCompare();
  }

  private parseCompare(): Expr {
    const left = this.parseAdd();
    const ops: string[] = [];
    const comparators: Expr[] = [];

    while (true) {
      const t = this.peek();
      if (t.type === 'OP' && ['==', '!=', '<', '>', '<=', '>='].includes(t.value)) {
        ops.push(this.advance().value);
        comparators.push(this.parseAdd());
      } else if (t.type === 'KEYWORD' && t.value === 'in') {
        this.advance();
        ops.push('in');
        comparators.push(this.parseAdd());
      } else if (t.type === 'KEYWORD' && t.value === 'not' && this.peek(1).value === 'in') {
        this.advance();
        this.advance();
        ops.push('not in');
        comparators.push(this.parseAdd());
      } else if (t.type === 'KEYWORD' && t.value === 'is') {
        this.advance();
        if (this.match('KEYWORD', 'not')) {
          this.advance();
          ops.push('is not');
        } else {
          ops.push('is');
        }
        comparators.push(this.parseAdd());
      } else {
        break;
      }
    }

    if (ops.length === 0) return left;
    return { kind: 'Compare', left, ops, comparators, line: left.line };
  }

  private parseAdd(): Expr {
    let left = this.parseMul();
    while (this.match('OP', '+') || this.match('OP', '-')) {
      const op = this.advance().value;
      const right = this.parseMul();
      left = { kind: 'Binary', op, left, right, line: left.line };
    }
    return left;
  }

  private parseMul(): Expr {
    let left = this.parseUnary();
    while (
      this.match('OP', '*') ||
      this.match('OP', '/') ||
      this.match('OP', '//') ||
      this.match('OP', '%')
    ) {
      const op = this.advance().value;
      const right = this.parseUnary();
      left = { kind: 'Binary', op, left, right, line: left.line };
    }
    return left;
  }

  private parseUnary(): Expr {
    if (this.match('OP', '-') || this.match('OP', '+')) {
      const t = this.advance();
      return { kind: 'Unary', op: t.value, expr: this.parseUnary(), line: t.line };
    }
    return this.parsePow();
  }

  private parsePow(): Expr {
    const left = this.parsePostfix();
    if (this.match('OP', '**')) {
      this.advance();
      return { kind: 'Binary', op: '**', left, right: this.parseUnary(), line: left.line };
    }
    return left;
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match('OP', '(')) {
        this.advance();
        const args: Expr[] = [];
        if (!this.match('OP', ')')) {
          args.push(this.parseExpr());
          while (this.match('OP', ',')) {
            this.advance();
            if (this.match('OP', ')')) break;
            args.push(this.parseExpr());
          }
        }
        this.consume('OP', ')', "expected ')'");
        expr = { kind: 'Call', callee: expr, args, line: expr.line };
      } else if (this.match('OP', '.')) {
        this.advance();
        const attr = this.consume('IDENT', undefined, 'expected attribute name').value;
        expr = { kind: 'Attr', obj: expr, attr, line: expr.line };
      } else if (this.match('OP', '[')) {
        this.advance();
        let start: Expr | null = null;
        if (!this.match('OP', ':')) {
          start = this.parseExpr();
        }
        if (this.match('OP', ':')) {
          this.advance();
          let end: Expr | null = null;
          if (!this.match('OP', ']')) {
            end = this.parseExpr();
          }
          this.consume('OP', ']', "expected ']'");
          expr = { kind: 'Slice', obj: expr, start, end, line: expr.line };
        } else {
          this.consume('OP', ']', "expected ']'");
          if (!start) {
            throw new PythonRuntimeError('SyntaxError', 'invalid empty subscript', expr.line);
          }
          expr = { kind: 'Subscript', obj: expr, index: start, line: expr.line };
        }
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === 'NUMBER') {
      this.advance();
      return { kind: 'Literal', value: Number(t.value), line: t.line };
    }
    if (t.type === 'STRING') {
      this.advance();
      return { kind: 'Literal', value: t.value, line: t.line };
    }
    if (t.type === 'FSTRING') {
      this.advance();
      return { kind: 'FString', template: t.value, line: t.line };
    }
    if (t.type === 'KEYWORD') {
      if (t.value === 'True') {
        this.advance();
        return { kind: 'Literal', value: true, line: t.line };
      }
      if (t.value === 'False') {
        this.advance();
        return { kind: 'Literal', value: false, line: t.line };
      }
      if (t.value === 'None') {
        this.advance();
        return { kind: 'Literal', value: null, line: t.line };
      }
    }
    if (t.type === 'IDENT') {
      this.advance();
      return { kind: 'Var', name: t.value, line: t.line };
    }
    if (this.match('OP', '(')) {
      this.advance();
      if (this.match('OP', ')')) {
        this.advance();
        return { kind: 'Tuple', items: [], line: t.line };
      }
      const inner = this.parseTupleOrExpr();
      this.consume('OP', ')', "expected ')'");
      return inner;
    }
    if (this.match('OP', '[')) {
      this.advance();
      if (this.match('OP', ']')) {
        this.advance();
        return { kind: 'List', items: [], line: t.line };
      }
      const first = this.parseExpr();
      if (this.match('KEYWORD', 'for')) {
        this.advance();
        const target = this.consume('IDENT', undefined, 'expected variable in list comprehension').value;
        this.consume('KEYWORD', 'in', "expected 'in' in list comprehension");
        const iter = this.parseOr();
        let condition: Expr | null = null;
        if (this.match('KEYWORD', 'if')) {
          this.advance();
          condition = this.parseOr();
        }
        this.consume('OP', ']', "expected ']'");
        return { kind: 'ListComp', element: first, target, iter, condition, line: t.line };
      }
      const items = [first];
      while (this.match('OP', ',')) {
        this.advance();
        if (this.match('OP', ']')) break;
        items.push(this.parseExpr());
      }
      this.consume('OP', ']', "expected ']'");
      return { kind: 'List', items, line: t.line };
    }
    if (this.match('OP', '{')) {
      this.advance();
      const entries: Array<{ key: Expr; value: Expr }> = [];
      if (!this.match('OP', '}')) {
        const k = this.parseExpr();
        this.consume('OP', ':', "expected ':' in dict literal");
        const v = this.parseExpr();
        entries.push({ key: k, value: v });
        while (this.match('OP', ',')) {
          this.advance();
          if (this.match('OP', '}')) break;
          const k2 = this.parseExpr();
          this.consume('OP', ':', "expected ':' in dict literal");
          const v2 = this.parseExpr();
          entries.push({ key: k2, value: v2 });
        }
      }
      this.consume('OP', '}', "expected '}'");
      return { kind: 'Dict', entries, line: t.line };
    }
    throw new PythonRuntimeError('SyntaxError', `unexpected token '${t.value || t.type}'`, t.line);
  }
}

// ---- Runtime & Trace Evaluator ----

class ReturnSignal {
  value: unknown;
  constructor(value: unknown) {
    this.value = value;
  }
}
class BreakSignal {}
class ContinueSignal {}

interface UserFunction {
  __pyFunc: true;
  name: string;
  params: string[];
  body: Stmt[];
  closure: Map<string, unknown>;
}

function isUserFunction(v: unknown): v is UserFunction {
  return typeof v === 'object' && v !== null && (v as UserFunction).__pyFunc === true;
}

function pyTruthy(v: unknown): boolean {
  if (v === null || v === undefined || v === false) return false;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') return Object.keys(v).length > 0;
  return true;
}

function pyFormat(v: unknown): string {
  if (v === null || v === undefined) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  if (Array.isArray(v)) {
    return `[${v.map((x) => (typeof x === 'string' ? `'${x}'` : pyFormat(x))).join(', ')}]`;
  }
  if (isUserFunction(v)) return `<function ${v.name}>`;
  if (typeof v === 'object') {
    const entries = Object.entries(v as Record<string, unknown>).map(
      ([k, val]) => `'${k}': ${typeof val === 'string' ? `'${val}'` : pyFormat(val)}`
    );
    return `{${entries.join(', ')}}`;
  }
  return String(v);
}

function safeClone(v: unknown, depth = 0): unknown {
  if (depth > 4) return '...';
  if (v === null || typeof v !== 'object') return v;
  if (isUserFunction(v)) return `<fn ${v.name}>`;
  if (isNativeObject(v)) return `<${v.name}>`;
  if (Array.isArray(v)) return v.slice(0, 40).map((x) => safeClone(x, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>).slice(0, 30)) {
    out[k] = safeClone(val, depth + 1);
  }
  return out;
}

function pyEqual(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => pyEqual(x, b[i]));
  }
  return a === b;
}

function toIterable(v: unknown, line: number): unknown[] {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') return v.split('');
  if (typeof v === 'object' && v !== null && !isUserFunction(v)) return Object.keys(v);
  throw new PythonRuntimeError('TypeError', `'${typeof v}' object is not iterable`, line);
}

class Evaluator {
  steps: TraceStep[] = [];
  output: string[] = [];
  maxSteps: number;
  stepCount = 0;
  callDepth = 0;
  truncated = false;
  activeLoop: ActiveLoopInfo | null = null;
  globalEnv: Map<string, unknown>;
  onStepSnapshot?: () => Record<string, unknown> | undefined;
  private nativeCallRecordedAt = -1;

  constructor(
    injectedGlobals: Record<string, unknown> = {},
    maxSteps = MAX_STEPS_DEFAULT,
    onStepSnapshot?: () => Record<string, unknown> | undefined
  ) {
    this.maxSteps = maxSteps;
    this.globalEnv = new Map(Object.entries(injectedGlobals));
    this.onStepSnapshot = onStepSnapshot;
  }

  private snapshotScope(env: Map<string, unknown>): {
    variables: Record<string, unknown>;
    lists: Record<string, unknown[]>;
  } {
    const variables: Record<string, unknown> = {};
    const lists: Record<string, unknown[]> = {};
    for (const [k, v] of env.entries()) {
      if (k.startsWith('__') || isUserFunction(v) || isNativeObject(v)) continue;
      variables[k] = safeClone(v);
      if (Array.isArray(v)) {
        lists[k] = safeClone(v) as unknown[];
      }
    }
    return { variables, lists };
  }

  recordError(line: number, env: Map<string, unknown>, message: string): void {
    const { variables, lists } = this.snapshotScope(env);
    const robotState = this.onStepSnapshot ? this.onStepSnapshot() : undefined;
    this.stepCount++;
    this.steps.push({
      step: this.stepCount,
      line,
      event: 'error',
      variables,
      lists,
      activeLoop: this.activeLoop ? { ...this.activeLoop } : null,
      branchTaken: null,
      output: [...this.output],
      description: message,
      ...(robotState ? { robotState } : {}),
    });
  }

  private record(
    line: number,
    event: TraceEventType,
    env: Map<string, unknown>,
    description: string,
    branchTaken: boolean | null = null
  ): void {
    this.stepCount++;
    if (this.stepCount > this.maxSteps) {
      this.truncated = true;
      throw new PythonRuntimeError(
        'ExecutionLimitError',
        `Execution stopped after ${this.maxSteps} steps (possible infinite loop).`,
        line
      );
    }
    const { variables, lists } = this.snapshotScope(env);
    const robotState = this.onStepSnapshot ? this.onStepSnapshot() : undefined;
    this.steps.push({
      step: this.stepCount,
      line,
      event,
      variables,
      lists,
      activeLoop: this.activeLoop ? { ...this.activeLoop } : null,
      branchTaken,
      output: [...this.output],
      description,
      ...(robotState ? { robotState } : {}),
    });
  }

  run(stmts: Stmt[]): void {
    for (const stmt of stmts) {
      this.execStmt(stmt, this.globalEnv);
    }
  }

  private lookup(name: string, env: Map<string, unknown>, line: number): unknown {
    if (env.has(name)) return env.get(name);
    if (this.globalEnv.has(name)) return this.globalEnv.get(name);
    throw new PythonRuntimeError('NameError', `name '${name}' is not defined`, line);
  }

  private execBlock(stmts: Stmt[], env: Map<string, unknown>): void {
    for (const s of stmts) {
      this.execStmt(s, env);
    }
  }

  private execStmt(stmt: Stmt, env: Map<string, unknown>): void {
    switch (stmt.kind) {
      case 'Pass':
        return;
      case 'Break':
        throw new BreakSignal();
      case 'Continue':
        throw new ContinueSignal();
      case 'Return': {
        const val = stmt.value ? this.evalExpr(stmt.value, env) : null;
        this.record(stmt.line, 'return', env, `Return ${pyFormat(val)}`);
        throw new ReturnSignal(val);
      }
      case 'Raise': {
        const val = stmt.expr ? this.evalExpr(stmt.expr, env) : 'Error';
        throw new PythonRuntimeError('RuntimeError', pyFormat(val), stmt.line);
      }
      case 'ExprStmt': {
        const beforeOut = this.output.length;
        const beforeNative = this.nativeCallRecordedAt;
        this.evalExpr(stmt.expr, env);
        if (this.output.length === beforeOut && this.nativeCallRecordedAt === beforeNative) {
          this.record(stmt.line, 'call', env, `Evaluated expression on line ${stmt.line}`);
        }
        return;
      }
      case 'Assign': {
        const val = this.evalExpr(stmt.value, env);
        if (stmt.targets.length === 1) {
          env.set(stmt.targets[0], val);
          this.record(stmt.line, 'assign', env, `Set ${stmt.targets[0]} = ${pyFormat(val)}`);
        } else {
          const items = toIterable(val, stmt.line);
          if (items.length !== stmt.targets.length) {
            throw new PythonRuntimeError('ValueError', 'values to unpack mismatch', stmt.line);
          }
          stmt.targets.forEach((t, i) => env.set(t, items[i]));
          this.record(stmt.line, 'assign', env, `Unpacked ${stmt.targets.join(', ')}`);
        }
        return;
      }
      case 'SubscriptAssign': {
        const target = this.evalExpr(stmt.obj, env);
        const idx = this.evalExpr(stmt.index, env);
        const val = this.evalExpr(stmt.value, env);
        if (Array.isArray(target)) {
          let i = Number(idx);
          if (!Number.isInteger(i)) throw new PythonRuntimeError('TypeError', 'list indices must be integers', stmt.line);
          if (i < 0) i += target.length;
          if (i < 0 || i >= target.length) throw new PythonRuntimeError('IndexError', 'list assignment index out of range', stmt.line);
          target[i] = val;
          this.record(stmt.line, 'assign', env, `Updated index [${i}] = ${pyFormat(val)}`);
          return;
        }
        if (typeof target === 'object' && target !== null && !isUserFunction(target)) {
          (target as Record<string, unknown>)[String(idx)] = val;
          this.record(stmt.line, 'assign', env, `Set dict['${String(idx)}'] = ${pyFormat(val)}`);
          return;
        }
        throw new PythonRuntimeError('TypeError', 'object does not support item assignment', stmt.line);
      }
      case 'AugAssign': {
        const cur = this.lookup(stmt.target, env, stmt.line);
        const rhs = this.evalExpr(stmt.value, env);
        const op = stmt.op[0];
        const nextVal = this.applyBinary(op, cur, rhs, stmt.line);
        env.set(stmt.target, nextVal);
        this.record(stmt.line, 'assign', env, `Updated ${stmt.target} ${stmt.op} ${pyFormat(rhs)} -> ${pyFormat(nextVal)}`);
        return;
      }
      case 'If': {
        for (const b of stmt.branches) {
          if (b.test === null) {
            this.record(b.line, 'condition', env, 'Entering else branch', true);
            this.execBlock(b.body, env);
            return;
          }
          const cond = pyTruthy(this.evalExpr(b.test, env));
          this.record(b.line, 'condition', env, `Condition evaluated to ${cond ? 'True' : 'False'}`, cond);
          if (cond) {
            this.execBlock(b.body, env);
            return;
          }
        }
        return;
      }
      case 'For': {
        const iterVal = toIterable(this.evalExpr(stmt.iter, env), stmt.line);
        const prevLoop = this.activeLoop;
        this.record(stmt.line, 'loop_start', env, `Loop over ${iterVal.length} item(s)`);
        for (let i = 0; i < iterVal.length; i++) {
          const item = iterVal[i];
          if (stmt.targets.length === 1) {
            env.set(stmt.targets[0], item);
          } else {
            const parts = toIterable(item, stmt.line);
            if (parts.length !== stmt.targets.length) {
              throw new PythonRuntimeError('ValueError', 'cannot unpack loop item', stmt.line);
            }
            stmt.targets.forEach((t, k) => env.set(t, parts[k]));
          }
          this.activeLoop = {
            variable: stmt.targets.join(', '),
            value: safeClone(item),
            index: i,
            total: iterVal.length,
          };
          this.record(
            stmt.line,
            'loop_iter',
            env,
            `Iteration ${i + 1}/${iterVal.length}: ${stmt.targets.join(', ')} = ${pyFormat(item)}`
          );
          try {
            this.execBlock(stmt.body, env);
          } catch (sig) {
            if (sig instanceof ContinueSignal) continue;
            if (sig instanceof BreakSignal) break;
            this.activeLoop = prevLoop;
            throw sig;
          }
        }
        this.activeLoop = prevLoop;
        return;
      }
      case 'While': {
        const prevLoop = this.activeLoop;
        let iter = 0;
        while (true) {
          const cond = pyTruthy(this.evalExpr(stmt.test, env));
          this.activeLoop = { variable: 'while', value: cond, index: iter, total: null };
          this.record(
            stmt.line,
            'condition',
            env,
            `While check #${iter + 1}: ${cond ? 'True' : 'False'}`,
            cond
          );
          if (!cond) break;
          iter++;
          try {
            this.execBlock(stmt.body, env);
          } catch (sig) {
            if (sig instanceof ContinueSignal) continue;
            if (sig instanceof BreakSignal) break;
            this.activeLoop = prevLoop;
            throw sig;
          }
        }
        this.activeLoop = prevLoop;
        return;
      }
      case 'Def': {
        const fn: UserFunction = {
          __pyFunc: true,
          name: stmt.name,
          params: stmt.params,
          body: stmt.body,
          closure: env,
        };
        env.set(stmt.name, fn);
        this.record(stmt.line, 'assign', env, `Defined function ${stmt.name}(${stmt.params.join(', ')})`);
        return;
      }
      case 'Try': {
        this.record(stmt.line, 'try', env, 'Entering try block');
        try {
          this.execBlock(stmt.body, env);
        } catch (err) {
          if (
            err instanceof ReturnSignal ||
            err instanceof BreakSignal ||
            err instanceof ContinueSignal ||
            err instanceof UnsupportedPythonError
          ) {
            throw err;
          }
          if (err instanceof PythonRuntimeError && err.pyType === 'ExecutionLimitError') {
            throw err;
          }
          const errType = err instanceof PythonRuntimeError ? err.pyType : 'Exception';
          if (!stmt.exceptType || stmt.exceptType === 'Exception' || stmt.exceptType === errType) {
            this.record(stmt.line, 'except', env, `Caught ${errType} in except block`);
            this.execBlock(stmt.exceptBody, env);
          } else {
            throw err;
          }
        }
        return;
      }
    }
  }

  private evalExpr(expr: Expr, env: Map<string, unknown>): unknown {
    switch (expr.kind) {
      case 'Literal':
        return expr.value;
      case 'FString': {
        return expr.template.replace(/\{([^}]+)\}/g, (_, inner: string) => {
          const trimmed = inner.trim();
          const tokens = tokenize(trimmed);
          const subParser = new Parser(tokens);
          const stmts = subParser.parseProgram();
          if (stmts.length === 1 && stmts[0].kind === 'ExprStmt') {
            return pyFormat(this.evalExpr(stmts[0].expr, env));
          }
          throw new PythonRuntimeError('SyntaxError', `invalid f-string expression '${trimmed}'`, expr.line);
        });
      }
      case 'Var':
        return this.lookup(expr.name, env, expr.line);
      case 'List': {
        const items = expr.items.map((i) => this.evalExpr(i, env));
        if (items.length > MAX_LIST_LEN) {
          throw new PythonRuntimeError('MemoryError', `list exceeds ${MAX_LIST_LEN} items`, expr.line);
        }
        return items;
      }
      case 'Tuple':
        return expr.items.map((i) => this.evalExpr(i, env));
      case 'Dict': {
        const obj: Record<string, unknown> = {};
        for (const e of expr.entries) {
          const k = this.evalExpr(e.key, env);
          obj[String(k)] = this.evalExpr(e.value, env);
        }
        return obj;
      }
      case 'ListComp': {
        const iter = toIterable(this.evalExpr(expr.iter, env), expr.line);
        const result: unknown[] = [];
        const local = new Map(env);
        for (const item of iter) {
          local.set(expr.target, item);
          if (!expr.condition || pyTruthy(this.evalExpr(expr.condition, local))) {
            result.push(this.evalExpr(expr.element, local));
            if (result.length > MAX_LIST_LEN) {
              throw new PythonRuntimeError('MemoryError', `list exceeds ${MAX_LIST_LEN} items`, expr.line);
            }
          }
        }
        return result;
      }
      case 'Unary': {
        const val = this.evalExpr(expr.expr, env);
        if (expr.op === 'not') return !pyTruthy(val);
        if (expr.op === '-') return -Number(val);
        if (expr.op === '+') return +Number(val);
        return val;
      }
      case 'Binary': {
        if (expr.op === 'and') {
          const l = this.evalExpr(expr.left, env);
          return pyTruthy(l) ? this.evalExpr(expr.right, env) : l;
        }
        if (expr.op === 'or') {
          const l = this.evalExpr(expr.left, env);
          return pyTruthy(l) ? l : this.evalExpr(expr.right, env);
        }
        const l = this.evalExpr(expr.left, env);
        const r = this.evalExpr(expr.right, env);
        return this.applyBinary(expr.op, l, r, expr.line);
      }
      case 'Compare': {
        let curLeft = this.evalExpr(expr.left, env);
        for (let i = 0; i < expr.ops.length; i++) {
          const op = expr.ops[i];
          const right = this.evalExpr(expr.comparators[i], env);
          let ok = false;
          if (op === '==') ok = pyEqual(curLeft, right);
          else if (op === '!=') ok = !pyEqual(curLeft, right);
          else if (op === '<') ok = (curLeft as number) < (right as number);
          else if (op === '>') ok = (curLeft as number) > (right as number);
          else if (op === '<=') ok = (curLeft as number) <= (right as number);
          else if (op === '>=') ok = (curLeft as number) >= (right as number);
          else if (op === 'is') ok = curLeft === right;
          else if (op === 'is not') ok = curLeft !== right;
          else if (op === 'in' || op === 'not in') {
            let found = false;
            if (Array.isArray(right)) found = right.some((x) => pyEqual(x, curLeft));
            else if (typeof right === 'string') found = right.includes(String(curLeft));
            else if (typeof right === 'object' && right !== null) found = Object.prototype.hasOwnProperty.call(right, String(curLeft));
            else throw new PythonRuntimeError('TypeError', 'argument is not iterable', expr.line);
            ok = op === 'in' ? found : !found;
          }
          if (!ok) return false;
          curLeft = right;
        }
        return true;
      }
      case 'Ternary': {
        const cond = pyTruthy(this.evalExpr(expr.test, env));
        return cond ? this.evalExpr(expr.body, env) : this.evalExpr(expr.orelse, env);
      }
      case 'Subscript': {
        const obj = this.evalExpr(expr.obj, env);
        const idx = this.evalExpr(expr.index, env);
        if (Array.isArray(obj) || typeof obj === 'string') {
          let i = Number(idx);
          if (!Number.isInteger(i)) throw new PythonRuntimeError('TypeError', 'indices must be integers', expr.line);
          if (i < 0) i += obj.length;
          if (i < 0 || i >= obj.length) throw new PythonRuntimeError('IndexError', 'index out of range', expr.line);
          return obj[i];
        }
        if (typeof obj === 'object' && obj !== null && !isUserFunction(obj)) {
          const key = String(idx);
          if (!Object.prototype.hasOwnProperty.call(obj, key)) {
            throw new PythonRuntimeError('KeyError', `'${key}'`, expr.line);
          }
          return (obj as Record<string, unknown>)[key];
        }
        throw new PythonRuntimeError('TypeError', 'object is not subscriptable', expr.line);
      }
      case 'Slice': {
        const obj = this.evalExpr(expr.obj, env);
        if (!Array.isArray(obj) && typeof obj !== 'string') {
          throw new PythonRuntimeError('TypeError', 'object is not sliceable', expr.line);
        }
        const s = expr.start ? Number(this.evalExpr(expr.start, env)) : undefined;
        const e = expr.end ? Number(this.evalExpr(expr.end, env)) : undefined;
        return obj.slice(s, e);
      }
      case 'Attr': {
        const obj = this.evalExpr(expr.obj, env);
        return { __boundObj: obj, __method: expr.attr };
      }
      case 'Call': {
        return this.evalCall(expr, env);
      }
    }
  }

  private applyBinary(op: string, l: unknown, r: unknown, line: number): unknown {
    if (op === '+') {
      if (typeof l === 'string' && typeof r === 'string') return l + r;
      if (Array.isArray(l) && Array.isArray(r)) {
        const merged = [...l, ...r];
        if (merged.length > MAX_LIST_LEN) throw new PythonRuntimeError('MemoryError', 'list too large', line);
        return merged;
      }
      if (typeof l === 'number' && typeof r === 'number') return l + r;
      throw new PythonRuntimeError('TypeError', `unsupported operand type(s) for +: '${typeof l}' and '${typeof r}'`, line);
    }
    if (op === '*') {
      if (typeof l === 'string' && typeof r === 'number') return l.repeat(Math.max(0, Math.min(200, Math.floor(r))));
      if (Array.isArray(l) && typeof r === 'number') {
        const times = Math.max(0, Math.floor(r));
        const res: unknown[] = [];
        for (let i = 0; i < times; i++) res.push(...l);
        if (res.length > MAX_LIST_LEN) throw new PythonRuntimeError('MemoryError', 'list too large', line);
        return res;
      }
      if (typeof l === 'number' && typeof r === 'number') return l * r;
      throw new PythonRuntimeError('TypeError', 'unsupported operand type(s) for *', line);
    }
    if (typeof l !== 'number' || typeof r !== 'number') {
      throw new PythonRuntimeError('TypeError', `unsupported operand type(s) for ${op}`, line);
    }
    if (op === '-') return l - r;
    if (op === '**') return Math.pow(l, r);
    if (op === '/' || op === '//' || op === '%') {
      if (r === 0) throw new PythonRuntimeError('ZeroDivisionError', 'division by zero', line);
      if (op === '/') return l / r;
      if (op === '//') return Math.floor(l / r);
      return ((l % r) + r) % r;
    }
    throw new PythonRuntimeError('SyntaxError', `unknown operator ${op}`, line);
  }

  private evalCall(expr: { kind: 'Call'; callee: Expr; args: Expr[]; line: number }, env: Map<string, unknown>): unknown {
    const args = expr.args.map((a) => this.evalExpr(a, env));

    if (expr.callee.kind === 'Attr') {
      const target = this.evalExpr(expr.callee.obj, env);
      const method = expr.callee.attr;
      if (isNativeObject(target)) {
        const fn = target.methods[method];
        if (!fn) {
          throw new PythonRuntimeError(
            'AttributeError',
            `${target.name} has no supported command '${method}()'`,
            expr.line
          );
        }
        const ret = fn(args, expr.line);
        const formattedArgs = args.map(pyFormat).join(', ');
        const retSuffix = ret !== null && ret !== undefined ? ` -> ${pyFormat(ret)}` : '';
        this.record(expr.line, 'call', env, `${target.name}.${method}(${formattedArgs})${retSuffix}`);
        this.nativeCallRecordedAt = this.stepCount;
        return ret;
      }
      return this.callMethod(target, method, args, expr.line);
    }

    if (expr.callee.kind === 'Var') {
      const name = expr.callee.name;
      if (env.has(name) || this.globalEnv.has(name)) {
        const fnVal = this.lookup(name, env, expr.line);
        if (isUserFunction(fnVal)) {
          return this.invokeUserFunction(fnVal, args, expr.line);
        }
      }
      return this.callBuiltin(name, args, env, expr.line);
    }

    const fn = this.evalExpr(expr.callee, env);
    if (isUserFunction(fn)) {
      return this.invokeUserFunction(fn, args, expr.line);
    }
    throw new PythonRuntimeError('TypeError', 'object is not callable', expr.line);
  }

  private invokeUserFunction(fn: UserFunction, args: unknown[], line: number): unknown {
    if (this.callDepth >= MAX_CALL_DEPTH) {
      throw new PythonRuntimeError('RecursionError', 'maximum recursion depth exceeded', line);
    }
    if (args.length !== fn.params.length) {
      throw new PythonRuntimeError(
        'TypeError',
        `${fn.name}() takes ${fn.params.length} positional argument(s) but ${args.length} were given`,
        line
      );
    }
    const localEnv = new Map<string, unknown>();
    fn.params.forEach((p, i) => localEnv.set(p, args[i]));
    this.callDepth++;
    this.record(line, 'call', localEnv, `Call ${fn.name}(${args.map(pyFormat).join(', ')})`);
    try {
      this.execBlock(fn.body, localEnv);
      this.callDepth--;
      return null;
    } catch (sig) {
      this.callDepth--;
      if (sig instanceof ReturnSignal) {
        return sig.value;
      }
      throw sig;
    }
  }

  private callMethod(target: unknown, method: string, args: unknown[], line: number): unknown {
    if (Array.isArray(target)) {
      if (method === 'append') {
        if (target.length >= MAX_LIST_LEN) throw new PythonRuntimeError('MemoryError', 'list too large', line);
        target.push(args[0]);
        return null;
      }
      if (method === 'extend') {
        const items = toIterable(args[0], line);
        if (target.length + items.length > MAX_LIST_LEN) throw new PythonRuntimeError('MemoryError', 'list too large', line);
        target.push(...items);
        return null;
      }
      if (method === 'pop') {
        if (target.length === 0) throw new PythonRuntimeError('IndexError', 'pop from empty list', line);
        if (args.length === 0) return target.pop();
        let i = Number(args[0]);
        if (i < 0) i += target.length;
        if (i < 0 || i >= target.length) throw new PythonRuntimeError('IndexError', 'pop index out of range', line);
        return target.splice(i, 1)[0];
      }
      if (method === 'count') return target.filter((x) => pyEqual(x, args[0])).length;
      if (method === 'index') {
        const idx = target.findIndex((x) => pyEqual(x, args[0]));
        if (idx === -1) throw new PythonRuntimeError('ValueError', 'value is not in list', line);
        return idx;
      }
      if (method === 'sort') {
        target.sort((a, b) => {
          if (typeof a === 'number' && typeof b === 'number') return a - b;
          return String(a).localeCompare(String(b));
        });
        return null;
      }
      if (method === 'reverse') {
        target.reverse();
        return null;
      }
    }

    if (typeof target === 'string') {
      if (method === 'lower') return target.toLowerCase();
      if (method === 'upper') return target.toUpperCase();
      if (method === 'strip') return target.trim();
      if (method === 'split') return args.length ? target.split(String(args[0])) : target.trim().split(/\s+/).filter(Boolean);
      if (method === 'join') return toIterable(args[0], line).map((x) => String(x)).join(target);
      if (method === 'replace') return target.split(String(args[0])).join(String(args[1]));
      if (method === 'startswith') return target.startsWith(String(args[0]));
      if (method === 'endswith') return target.endsWith(String(args[0]));
      if (method === 'count') return target.split(String(args[0])).length - 1;
    }

    if (typeof target === 'object' && target !== null && !isUserFunction(target)) {
      const dict = target as Record<string, unknown>;
      if (method === 'get') {
        const k = String(args[0]);
        return Object.prototype.hasOwnProperty.call(dict, k) ? dict[k] : (args[1] ?? null);
      }
      if (method === 'keys') return Object.keys(dict);
      if (method === 'values') return Object.values(dict);
      if (method === 'items') return Object.entries(dict);
    }

    throw new PythonRuntimeError('AttributeError', `object has no attribute '${method}'`, line);
  }

  private callBuiltin(name: string, args: unknown[], env: Map<string, unknown>, line: number): unknown {
    switch (name) {
      case 'print': {
        const msg = args.map(pyFormat).join(' ');
        if (this.output.length < MAX_OUTPUT_LINES) {
          this.output.push(msg);
        }
        this.record(line, 'output', env, `print -> ${msg}`);
        return null;
      }
      case 'len': {
        const x = args[0];
        if (Array.isArray(x) || typeof x === 'string') return x.length;
        if (typeof x === 'object' && x !== null) return Object.keys(x).length;
        throw new PythonRuntimeError('TypeError', 'object has no len()', line);
      }
      case 'range': {
        let start = 0;
        let stop = 0;
        let step = 1;
        if (args.length === 1) stop = Number(args[0]);
        else if (args.length === 2) {
          start = Number(args[0]);
          stop = Number(args[1]);
        } else if (args.length === 3) {
          start = Number(args[0]);
          stop = Number(args[1]);
          step = Number(args[2]);
        } else {
          throw new PythonRuntimeError('TypeError', 'range expected 1 to 3 arguments', line);
        }
        if (step === 0) throw new PythonRuntimeError('ValueError', 'range() arg 3 must not be zero', line);
        const res: number[] = [];
        if (step > 0) {
          for (let i = start; i < stop; i += step) {
            res.push(i);
            if (res.length > MAX_LIST_LEN) throw new PythonRuntimeError('MemoryError', 'range exceeds limit', line);
          }
        } else {
          for (let i = start; i > stop; i += step) {
            res.push(i);
            if (res.length > MAX_LIST_LEN) throw new PythonRuntimeError('MemoryError', 'range exceeds limit', line);
          }
        }
        return res;
      }
      case 'sum': {
        const arr = toIterable(args[0], line);
        return arr.reduce((acc: number, x) => acc + Number(x), 0);
      }
      case 'min': {
        const arr = args.length === 1 ? toIterable(args[0], line) : args;
        if (arr.length === 0) throw new PythonRuntimeError('ValueError', 'min() arg is an empty sequence', line);
        return arr.reduce((a, b) => ((a as number) < (b as number) ? a : b));
      }
      case 'max': {
        const arr = args.length === 1 ? toIterable(args[0], line) : args;
        if (arr.length === 0) throw new PythonRuntimeError('ValueError', 'max() arg is an empty sequence', line);
        return arr.reduce((a, b) => ((a as number) > (b as number) ? a : b));
      }
      case 'abs':
        return Math.abs(Number(args[0]));
      case 'round': {
        const n = Number(args[0]);
        const digits = args[1] !== undefined ? Number(args[1]) : 0;
        const f = Math.pow(10, digits);
        return Math.round(n * f) / f;
      }
      case 'int': {
        const n = parseInt(String(args[0]), 10);
        if (Number.isNaN(n)) throw new PythonRuntimeError('ValueError', `invalid literal for int(): '${args[0]}'`, line);
        return n;
      }
      case 'float': {
        const n = Number(args[0]);
        if (Number.isNaN(n)) throw new PythonRuntimeError('ValueError', `could not convert to float: '${args[0]}'`, line);
        return n;
      }
      case 'str':
        return args.length === 0 ? '' : pyFormat(args[0]);
      case 'bool':
        return args.length === 0 ? false : pyTruthy(args[0]);
      case 'list':
        return args.length === 0 ? [] : [...toIterable(args[0], line)];
      case 'sorted': {
        const arr = [...toIterable(args[0], line)];
        arr.sort((a, b) => {
          if (typeof a === 'number' && typeof b === 'number') return a - b;
          return String(a).localeCompare(String(b));
        });
        return arr;
      }
      case 'enumerate': {
        const arr = toIterable(args[0], line);
        const start = args[1] !== undefined ? Number(args[1]) : 0;
        return arr.map((v, i) => [start + i, v]);
      }
      case 'isinstance': {
        const val = args[0];
        const t = args[1];
        if (t === 'int') return typeof val === 'number' && Number.isInteger(val);
        if (t === 'float') return typeof val === 'number';
        if (t === 'str') return typeof val === 'string';
        if (t === 'bool') return typeof val === 'boolean';
        if (t === 'list') return Array.isArray(val);
        return false;
      }
      case 'type': {
        const val = args[0];
        if (val === null) return 'NoneType';
        if (typeof val === 'boolean') return 'bool';
        if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'float';
        if (typeof val === 'string') return 'str';
        if (Array.isArray(val)) return 'list';
        return 'dict';
      }
      default:
        throw new PythonRuntimeError('NameError', `name '${name}' is not defined`, line);
    }
  }
}

export function executePython(
  code: string,
  options: {
    injectedGlobals?: Record<string, unknown>;
    maxSteps?: number;
    onStepSnapshot?: () => Record<string, unknown> | undefined;
  } = {}
): PythonExecutionResult {
  const evaluator = new Evaluator(
    options.injectedGlobals ?? {},
    options.maxSteps ?? MAX_STEPS_DEFAULT,
    options.onStepSnapshot
  );
  try {
    const tokens = tokenize(code);
    const parser = new Parser(tokens);
    const ast = parser.parseProgram();
    evaluator.run(ast);
    const finalVariables: Record<string, unknown> = {};
    for (const [k, v] of evaluator.globalEnv.entries()) {
      if (!isUserFunction(v) && !isNativeObject(v)) {
        finalVariables[k] = safeClone(v);
      }
    }
    return {
      supported: true,
      success: true,
      output: evaluator.output,
      steps: evaluator.steps,
      finalVariables,
      truncated: evaluator.truncated,
    };
  } catch (err) {
    if (err instanceof UnsupportedPythonError) {
      return {
        supported: false,
        unsupportedReason: `${err.message} (line ${err.line})`,
        success: false,
        error: err.message,
        errorLine: err.line,
        output: evaluator.output,
        steps: evaluator.steps,
        finalVariables: {},
      };
    }
    const line = err instanceof PythonRuntimeError ? err.line : 1;
    const message = err instanceof Error ? err.message : String(err);
    evaluator.recordError(line, evaluator.globalEnv, message);
    return {
      supported: true,
      success: false,
      error: message,
      errorLine: line,
      output: evaluator.output,
      steps: evaluator.steps,
      finalVariables: {},
      truncated: evaluator.truncated,
    };
  }
}

export function runPythonWithHarness(
  studentCode: string,
  harnessCode: string,
  options: { injectedGlobals?: Record<string, unknown>; maxSteps?: number } = {}
): PythonExecutionResult {
  const combined = `${studentCode.trimEnd()}\n\n${harnessCode}`;
  return executePython(combined, options);
}
