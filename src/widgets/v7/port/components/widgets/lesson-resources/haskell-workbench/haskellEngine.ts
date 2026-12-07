/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// A small Haskell-SUBSET interpreter — tokenizer, recursive-descent parser
// and tree-walking evaluator for exactly the constructs the Workbench's
// activities use: arithmetic, if/then/else, guards, multi-clause pattern
// matching (literals, wildcards, [] and (x:xs)), lists/ranges, lambdas, and
// currying so a bare function name can be passed to map/filter.
//
// Deliberate simplification: one equation per source line. `--` starts a
// line comment; a line containing `::` is a type-signature declaration and
// is recorded but not parsed as code. This matches how every activity's
// starter/solution code is written and avoids needing a full multi-line,
// layout-aware Haskell grammar. Verified against all 5 activities' correct
// solutions plus edge cases (missing base case, type mismatch, divide by
// zero, non-exhaustive patterns) before the UI was built on top of it.

export class HaskellError extends Error {
  kind: 'parse' | 'type' | 'runtime' | 'logic';
  constructor(kind: 'parse' | 'type' | 'runtime' | 'logic', message: string) {
    super(message);
    this.kind = kind;
  }
}

type Token = { type: string; text?: string; value?: number };

function tokenize(text: string): Token[] {
  const toks: Token[] = [];
  let i = 0;
  const n = text.length;
  const isDigit = (c: string) => c >= '0' && c <= '9';
  const isIdentStart = (c: string) => /[a-zA-Z_]/.test(c);
  const isIdentPart = (c: string) => /[a-zA-Z0-9_']/.test(c);

  while (i < n) {
    const c = text[i];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') { i++; continue; }
    if (isDigit(c)) {
      let j = i + 1;
      while (j < n && isDigit(text[j])) j++;
      if (text[j] === '.' && isDigit(text[j + 1])) { j++; while (j < n && isDigit(text[j])) j++; }
      toks.push({ type: 'num', value: parseFloat(text.slice(i, j)) });
      i = j;
      continue;
    }
    if (isIdentStart(c)) {
      let j = i + 1;
      while (j < n && isIdentPart(text[j])) j++;
      toks.push({ type: 'id', text: text.slice(i, j) });
      i = j;
      continue;
    }
    if (c === '.' && text[i + 1] === '.') { toks.push({ type: 'dotdot' }); i += 2; continue; }
    if (c === '-' && text[i + 1] === '>') { toks.push({ type: 'arrow' }); i += 2; continue; }
    if (c === '=' && text[i + 1] === '=') { toks.push({ type: 'op', text: '==' }); i += 2; continue; }
    if (c === '/' && text[i + 1] === '=') { toks.push({ type: 'op', text: '/=' }); i += 2; continue; }
    if (c === '<' && text[i + 1] === '=') { toks.push({ type: 'op', text: '<=' }); i += 2; continue; }
    if (c === '>' && text[i + 1] === '=') { toks.push({ type: 'op', text: '>=' }); i += 2; continue; }
    if ('+-*/^<>:'.includes(c)) { toks.push({ type: 'op', text: c }); i++; continue; }
    if (c === '=') { toks.push({ type: 'eq' }); i++; continue; }
    if (c === '|') { toks.push({ type: 'pipe' }); i++; continue; }
    if (c === '(') { toks.push({ type: 'lparen' }); i++; continue; }
    if (c === ')') { toks.push({ type: 'rparen' }); i++; continue; }
    if (c === '[') { toks.push({ type: 'lbrack' }); i++; continue; }
    if (c === ']') { toks.push({ type: 'rbrack' }); i++; continue; }
    if (c === ',') { toks.push({ type: 'comma' }); i++; continue; }
    if (c === '\\') { toks.push({ type: 'backslash' }); i++; continue; }
    throw new HaskellError('parse', `Parse error: unexpected character '${c}'`);
  }
  toks.push({ type: 'eof' });
  return toks;
}

interface Parser {
  peek: () => Token;
  advance: () => Token;
  expect: (type: string, msg: string) => Token;
}
function makeParser(tokens: Token[]): Parser {
  let pos = 0;
  return {
    peek: () => tokens[pos],
    advance: () => tokens[pos++],
    expect(type, msg) { if (tokens[pos].type !== type) throw new HaskellError('parse', msg); return tokens[pos++]; },
  };
}

// ---- AST node / pattern shapes are kept as loosely-typed plain objects
// (a `t` tag plus whatever fields that node needs) — a full discriminated
// union would add a lot of ceremony for an interpreter this small. ----
type Node = any;
type Pattern = any;

function parsePatternAtomBase(p: Parser): Pattern {
  const t = p.peek();
  if (t.type === 'id' && t.text === '_') { p.advance(); return { t: 'pwild' }; }
  if (t.type === 'num') { p.advance(); return { t: 'plit', v: t.value }; }
  if (t.type === 'id') { p.advance(); return { t: 'pvar', name: t.text }; }
  if (t.type === 'lbrack') { p.advance(); p.expect('rbrack', "Parse error in pattern: expected ']' to close an empty-list pattern"); return { t: 'pnil' }; }
  if (t.type === 'lparen') { p.advance(); const inner = parsePattern(p); p.expect('rparen', "Parse error in pattern: expected ')'"); return inner; }
  throw new HaskellError('parse', `Parse error in pattern: unexpected token${t.text ? ` '${t.text}'` : ''}`);
}
function parsePattern(p: Parser): Pattern {
  const atom = parsePatternAtomBase(p);
  if (p.peek().type === 'op' && p.peek().text === ':') { p.advance(); return { t: 'pcons', head: atom, tail: parsePattern(p) }; }
  return atom;
}

function startsAtom(t: Token) {
  if (t.type === 'num' || t.type === 'lparen' || t.type === 'lbrack' || t.type === 'backslash') return true;
  if (t.type === 'id' && !['then', 'else', 'if'].includes(t.text || '')) return true;
  return false;
}
function parseAtom(p: Parser): Node {
  const t = p.peek();
  if (t.type === 'num') { p.advance(); return { t: 'lit', v: t.value }; }
  if (t.type === 'id') {
    p.advance();
    if (t.text === 'True') return { t: 'lit', v: true };
    if (t.text === 'False') return { t: 'lit', v: false };
    return { t: 'var', name: t.text };
  }
  if (t.type === 'lparen') { p.advance(); const e = parseExpr(p); p.expect('rparen', "Parse error: expected ')'"); return e; }
  if (t.type === 'lbrack') {
    p.advance();
    if (p.peek().type === 'rbrack') { p.advance(); return { t: 'list', items: [] }; }
    const first = parseExpr(p);
    if (p.peek().type === 'dotdot') { p.advance(); const to = parseExpr(p); p.expect('rbrack', "Parse error: expected ']' to close a range"); return { t: 'range', from: first, to }; }
    const items = [first];
    while (p.peek().type === 'comma') { p.advance(); items.push(parseExpr(p)); }
    p.expect('rbrack', "Parse error: expected ']' to close a list");
    return { t: 'list', items };
  }
  if (t.type === 'backslash') {
    p.advance();
    const params: string[] = [];
    while (p.peek().type === 'id') params.push(p.advance().text as string);
    if (params.length === 0) throw new HaskellError('parse', "Parse error: expected a parameter name after '\\'");
    p.expect('arrow', "Parse error: expected '->' in lambda");
    return { t: 'lambda', params, body: parseExpr(p) };
  }
  throw new HaskellError('parse', `Parse error: unexpected token${t.text ? ` '${t.text}'` : ''}`);
}
function parseApp(p: Parser): Node { let head = parseAtom(p); while (startsAtom(p.peek())) head = { t: 'app', fn: head, arg: parseAtom(p) }; return head; }
function parseUnary(p: Parser): Node { if (p.peek().type === 'op' && p.peek().text === '-') { p.advance(); return { t: 'neg', e: parseUnary(p) }; } return parseApp(p); }
function parseExpo(p: Parser): Node { const left = parseUnary(p); if (p.peek().type === 'op' && p.peek().text === '^') { p.advance(); return { t: 'bin', op: '^', l: left, r: parseExpo(p) }; } return left; }
function parseMul(p: Parser): Node { let left = parseExpo(p); while (p.peek().type === 'op' && (p.peek().text === '*' || p.peek().text === '/')) { const op = p.advance().text as string; left = { t: 'bin', op, l: left, r: parseExpo(p) }; } return left; }
function parseAdd(p: Parser): Node { let left = parseMul(p); while (p.peek().type === 'op' && (p.peek().text === '+' || p.peek().text === '-')) { const op = p.advance().text as string; left = { t: 'bin', op, l: left, r: parseMul(p) }; } return left; }
function parseCons(p: Parser): Node { const left = parseAdd(p); if (p.peek().type === 'op' && p.peek().text === ':') { p.advance(); return { t: 'bin', op: ':', l: left, r: parseCons(p) }; } return left; }
function parseCompare(p: Parser): Node {
  const left = parseCons(p); const t = p.peek();
  if (t.type === 'op' && ['==', '/=', '<', '>', '<=', '>='].includes(t.text || '')) { p.advance(); return { t: 'bin', op: t.text, l: left, r: parseCons(p) }; }
  return left;
}
function expectKeyword(p: Parser, word: string) { const t = p.peek(); if (!(t.type === 'id' && t.text === word)) throw new HaskellError('parse', `Parse error: expected '${word}'`); p.advance(); }
function parseIf(p: Parser): Node { p.advance(); const c = parseExpr(p); expectKeyword(p, 'then'); const th = parseExpr(p); expectKeyword(p, 'else'); const el = parseExpr(p); return { t: 'if', c, th, el }; }
function parseExpr(p: Parser): Node { if (p.peek().type === 'id' && p.peek().text === 'if') return parseIf(p); return parseCompare(p); }

interface Clause { params: Pattern[]; guards: { cond: Node | null; body: Node }[] }

function parseClauseLine(line: string): { name: string; params: Pattern[]; guards: { cond: Node | null; body: Node }[] } {
  const toks = tokenize(line);
  const p = makeParser(toks);
  if (p.peek().type !== 'id') throw new HaskellError('parse', 'Parse error: expected a function name at the start of the equation');
  const name = p.advance().text as string;
  const params: Pattern[] = [];
  while (['id', 'num', 'lparen', 'lbrack'].includes(p.peek().type)) params.push(parsePattern(p));
  const guards: { cond: Node | null; body: Node }[] = [];
  if (p.peek().type === 'pipe') {
    while (p.peek().type === 'pipe') { p.advance(); const cond = parseExpr(p); p.expect('eq', "Parse error: expected '=' after a guard condition"); guards.push({ cond, body: parseExpr(p) }); }
  } else {
    p.expect('eq', `Parse error: expected '=' in the definition of '${name}'`);
    guards.push({ cond: null, body: parseExpr(p) });
  }
  p.expect('eof', 'Parse error: unexpected extra text at the end of the line');
  return { name, params, guards };
}

export interface ParsedProgram { defs: Map<string, Clause[]>; signatures: string[] }

export function parseProgram(source: string): ParsedProgram {
  const defs = new Map<string, Clause[]>();
  const signatures: string[] = [];
  source.split('\n').forEach((raw, idx) => {
    const line = raw.split('--')[0].trim();
    if (!line) return;
    if (line.includes('::')) { signatures.push(line); return; }
    let clause;
    try { clause = parseClauseLine(line); }
    catch (err) { const msg = err instanceof HaskellError ? err.message : 'Parse error'; throw new HaskellError('parse', `${msg}\n  on line ${idx + 1}: ${line}`); }
    if (!defs.has(clause.name)) defs.set(clause.name, []);
    (defs.get(clause.name) as Clause[]).push({ params: clause.params, guards: clause.guards });
  });
  return { defs, signatures };
}

const MAX_CALL_DEPTH = 4000;

function typeName(v: any): string {
  if (Array.isArray(v)) return '[a]';
  if (typeof v === 'boolean') return 'Bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'Int' : 'Double';
  if (v && v.__hsFn) return 'a -> b';
  return 'a';
}

export function formatValue(v: any): string {
  if (Array.isArray(v)) return `[${v.map(formatValue).join(', ')}]`;
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') { if (Number.isInteger(v)) return String(v); return String(Math.round(v * 1e6) / 1e6); }
  if (v && v.__hsFn) return '<function>';
  return String(v);
}
function deepEq(a: any, b: any): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => deepEq(x, b[i]));
  return a === b;
}

class Engine {
  defs: Map<string, Clause[]>;
  callDepth = 0;
  constructor(defs: Map<string, Clause[]>) { this.defs = defs; }

  requireNumber(v: any, opSym: string): number {
    if (typeof v !== 'number') throw new HaskellError('type', `Couldn't match expected type 'Int'/'Double' with actual type '${typeName(v)}' — arising from a use of '${opSym}'`);
    return v;
  }
  requireList(v: any, where: string): any[] {
    if (!Array.isArray(v)) throw new HaskellError('type', `Couldn't match expected type '[a]' with actual type '${typeName(v)}' — '${where}' needs a list`);
    return v;
  }
  resolveVar(name: string, scope: Record<string, any>): any {
    if (scope && Object.prototype.hasOwnProperty.call(scope, name)) return scope[name];
    if (name === 'pi') return Math.PI;
    if (name === 'otherwise') return true;
    if (this.defs.has(name)) {
      const clauses = this.defs.get(name) as Clause[];
      const arity = clauses[0].params.length;
      if (arity === 0) return this.dispatchUser(name, []); // zero-arg binding is a plain value (CAF)
      return { __hsFn: true, kind: 'user', name, arity, args: [] };
    }
    if (BUILTINS[name]) { const b = BUILTINS[name]; return { __hsFn: true, kind: 'builtin', name, arity: b.arity, impl: b.impl, args: [] }; }
    throw new HaskellError('runtime', `Variable not in scope: '${name}'`);
  }
  applyOne(fnVal: any, argVal: any): any {
    if (!fnVal || !fnVal.__hsFn) throw new HaskellError('type', `Couldn't match expected type 'a -> b': ${formatValue(fnVal)} is not a function, so it can't be applied to an argument`);
    const applied = { ...fnVal, args: [...fnVal.args, argVal] };
    if (applied.args.length < applied.arity) return applied;
    return this.invokeFull(applied);
  }
  callFn(fnVal: any, argsArr: any[]): any { let cur = fnVal; for (const a of argsArr) cur = this.applyOne(cur, a); return cur; }
  invokeFull(fn: any): any {
    if (fn.kind === 'builtin') return fn.impl(fn.args, this);
    if (fn.kind === 'lambda') { const scope = { ...fn.closureEnv }; fn.params.forEach((p: string, i: number) => { scope[p] = fn.args[i]; }); return this.evalExpr(fn.body, scope); }
    return this.dispatchUser(fn.name, fn.args);
  }
  matchPattern(pat: Pattern, val: any): Record<string, any> | null {
    switch (pat.t) {
      case 'pwild': return {};
      case 'pvar': return { [pat.name]: val };
      case 'plit': return val === pat.v ? {} : null;
      case 'pnil': return Array.isArray(val) && val.length === 0 ? {} : null;
      case 'pcons': {
        if (!Array.isArray(val) || val.length === 0) return null;
        const h = this.matchPattern(pat.head, val[0]); if (!h) return null;
        const t = this.matchPattern(pat.tail, val.slice(1)); if (!t) return null;
        return { ...h, ...t };
      }
      default: return null;
    }
  }
  matchAll(patterns: Pattern[], args: any[]): Record<string, any> | null {
    let b: Record<string, any> = {};
    for (let i = 0; i < patterns.length; i++) { const m = this.matchPattern(patterns[i], args[i]); if (!m) return null; b = { ...b, ...m }; }
    return b;
  }
  dispatchUser(name: string, args: any[]): any {
    this.callDepth++;
    if (this.callDepth > MAX_CALL_DEPTH) { this.callDepth = 0; throw new HaskellError('logic', `Missing base case? '${name}' recursed too many times without stopping (possible infinite recursion).`); }
    try {
      const clauses = this.defs.get(name) as Clause[];
      for (const clause of clauses) {
        const bindings = this.matchAll(clause.params, args);
        if (!bindings) continue;
        for (const g of clause.guards) if (g.cond === null || this.evalExpr(g.cond, bindings) === true) return this.evalExpr(g.body, bindings);
      }
      throw new HaskellError('runtime', `Non-exhaustive patterns in function '${name}'`);
    } finally { this.callDepth--; }
  }
  evalBin(op: string, lNode: Node, rNode: Node, scope: Record<string, any>): any {
    if (op === ':') { const l = this.evalExpr(lNode, scope); const r = this.evalExpr(rNode, scope); this.requireList(r, ':'); return [l, ...r]; }
    if (['==', '/=', '<', '>', '<=', '>='].includes(op)) {
      const l = this.evalExpr(lNode, scope); const r = this.evalExpr(rNode, scope);
      switch (op) { case '==': return deepEq(l, r); case '/=': return !deepEq(l, r); case '<': return l < r; case '>': return l > r; case '<=': return l <= r; case '>=': return l >= r; }
    }
    const l = this.requireNumber(this.evalExpr(lNode, scope), op); const r = this.requireNumber(this.evalExpr(rNode, scope), op);
    switch (op) { case '+': return l + r; case '-': return l - r; case '*': return l * r; case '/': return l / r; case '^': return Math.pow(l, r); default: throw new HaskellError('runtime', `Unknown operator '${op}'`); }
  }
  evalExpr(node: Node, scope: Record<string, any>): any {
    switch (node.t) {
      case 'lit': return node.v;
      case 'list': return node.items.map((it: Node) => this.evalExpr(it, scope));
      case 'range': { const a = this.requireNumber(this.evalExpr(node.from, scope), '..'); const b = this.requireNumber(this.evalExpr(node.to, scope), '..'); const out = []; for (let v = a; v <= b; v++) out.push(v); return out; }
      case 'var': return this.resolveVar(node.name, scope);
      case 'neg': return -this.requireNumber(this.evalExpr(node.e, scope), '-');
      case 'if': { const c = this.evalExpr(node.c, scope); if (typeof c !== 'boolean') throw new HaskellError('type', `Couldn't match expected type 'Bool' with actual type '${typeName(c)}' in an if-condition`); return c ? this.evalExpr(node.th, scope) : this.evalExpr(node.el, scope); }
      case 'lambda': return { __hsFn: true, kind: 'lambda', name: '<lambda>', arity: node.params.length, args: [], params: node.params, body: node.body, closureEnv: scope };
      case 'app': { const f = this.evalExpr(node.fn, scope); const a = this.evalExpr(node.arg, scope); return this.applyOne(f, a); }
      case 'bin': return this.evalBin(node.op, node.l, node.r, scope);
      default: throw new HaskellError('runtime', `Cannot evaluate node of type '${node.t}'`);
    }
  }
  // Pedagogical heuristic: no clause of `name` has a discriminating pattern
  // (a literal or []), and at least one clause body calls `name` again —
  // almost always means the base case was deleted or never written.
  detectMissingBaseCase(name: string): boolean {
    const clauses = this.defs.get(name); if (!clauses) return false;
    if (clauses.some((c) => c.params.some((p) => p.t === 'plit' || p.t === 'pnil'))) return false;
    const refs = (node: Node): boolean => {
      if (!node || typeof node !== 'object') return false;
      switch (node.t) {
        case 'var': return node.name === name;
        case 'app': return refs(node.fn) || refs(node.arg);
        case 'bin': return refs(node.l) || refs(node.r);
        case 'neg': return refs(node.e);
        case 'if': return refs(node.c) || refs(node.th) || refs(node.el);
        case 'lambda': return refs(node.body);
        case 'list': return node.items.some(refs);
        case 'range': return refs(node.from) || refs(node.to);
        default: return false;
      }
    };
    return clauses.some((c) => c.guards.some((g) => refs(g.body) || (!!g.cond && refs(g.cond))));
  }
  headFnName(node: Node): string | null { let cur = node; while (cur.t === 'app') cur = cur.fn; return cur.t === 'var' ? cur.name : null; }
}

const BUILTINS: Record<string, { arity: number; impl: (args: any[], eng: Engine) => any }> = {
  map: { arity: 2, impl: ([f, xs], eng) => eng.requireList(xs, 'map').map((v) => eng.callFn(f, [v])) },
  filter: { arity: 2, impl: ([f, xs], eng) => eng.requireList(xs, 'filter').filter((v) => eng.callFn(f, [v]) === true) },
  head: { arity: 1, impl: ([xs], eng) => { eng.requireList(xs, 'head'); if (xs.length === 0) throw new HaskellError('runtime', 'Prelude.head: empty list'); return xs[0]; } },
  tail: { arity: 1, impl: ([xs], eng) => { eng.requireList(xs, 'tail'); if (xs.length === 0) throw new HaskellError('runtime', 'Prelude.tail: empty list'); return xs.slice(1); } },
  length: { arity: 1, impl: ([xs], eng) => eng.requireList(xs, 'length').length },
  sum: { arity: 1, impl: ([xs], eng) => eng.requireList(xs, 'sum').reduce((a: number, b: number) => a + b, 0) },
  product: { arity: 1, impl: ([xs], eng) => eng.requireList(xs, 'product').reduce((a: number, b: number) => a * b, 1) },
  even: { arity: 1, impl: ([n], eng) => eng.requireNumber(n, 'even') % 2 === 0 },
  odd: { arity: 1, impl: ([n], eng) => Math.abs(eng.requireNumber(n, 'odd') % 2) === 1 },
  not: { arity: 1, impl: ([b]) => { if (typeof b !== 'boolean') throw new HaskellError('type', "Couldn't match expected type 'Bool'"); return !b; } },
  abs: { arity: 1, impl: ([n], eng) => Math.abs(eng.requireNumber(n, 'abs')) },
  div: { arity: 2, impl: ([a, b], eng) => { eng.requireNumber(a, 'div'); eng.requireNumber(b, 'div'); if (b === 0) throw new HaskellError('runtime', 'divide by zero'); return Math.floor(a / b); } },
  mod: { arity: 2, impl: ([a, b], eng) => { eng.requireNumber(a, 'mod'); eng.requireNumber(b, 'mod'); if (b === 0) throw new HaskellError('runtime', 'divide by zero'); return ((a % b) + b) % b; } },
};

export interface EvalResult {
  ok: boolean;
  value?: any;
  kind?: 'parse' | 'type' | 'runtime' | 'logic';
  message?: string;
}

/** Parses the student's whole program, then parses+evaluates one expression
 * string against it — the single entry point the UI calls for both "Run"
 * (a few illustrative sample expressions) and "Check" (the graded tests). */
export function evaluateExpression(programSource: string, exprSource: string): EvalResult {
  let program: ParsedProgram;
  try { program = parseProgram(programSource); } catch (err) { return { ok: false, kind: 'parse', message: (err as Error).message }; }
  const eng = new Engine(program.defs);

  let exprAst: Node;
  try { const toks = tokenize(exprSource); const p = makeParser(toks); exprAst = parseExpr(p); p.expect('eof', 'Parse error: unexpected extra input'); }
  catch (err) { return { ok: false, kind: 'parse', message: (err as Error).message }; }

  const headName = eng.headFnName(exprAst);
  if (headName && eng.defs.has(headName) && eng.detectMissingBaseCase(headName)) {
    return { ok: false, kind: 'logic', message: `Missing base case: every equation for '${headName}' calls '${headName}' again, so it never stops. Add an equation that returns a value WITHOUT recursing (e.g. matching 0 or []).` };
  }

  try { const value = eng.evalExpr(exprAst, {}); return { ok: true, value }; }
  catch (err) {
    if (err instanceof HaskellError) return { ok: false, kind: err.kind, message: err.message };
    return { ok: false, kind: 'runtime', message: `Runtime error: ${(err as Error).message}` };
  }
}
