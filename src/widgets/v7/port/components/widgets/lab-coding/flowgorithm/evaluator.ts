import { getErrorMessage } from '../../../../utils/errors';
import { validateBlock } from './evaluatorChecks';
export { validateBlock, generatePseudocode } from './evaluatorChecks';
export interface FlowBlock {
  id: string;
  type: 'start' | 'end' | 'declare' | 'assign' | 'input' | 'output' | 'if' | 'while' | 'for' | 'call';
  varName?: string;
  varType?: 'Integer' | 'Real' | 'String' | 'Boolean';
  isArray?: boolean;
  arraySize?: string;
  expression?: string;
  condition?: string;
  prompt?: string;
  thenBlocks?: FlowBlock[];
  elseBlocks?: FlowBlock[];
  bodyBlocks?: FlowBlock[];
  subName?: string;
  arguments?: string;
  forVar?: string;
  forStart?: string;
  forEnd?: string;
  forStep?: string;
  forDirection?: 'Increasing' | 'Decreasing';
}

export interface Subroutine {
  name: string;
  returnType: 'None' | 'Integer' | 'Real' | 'String' | 'Boolean';
  returnVariable?: string;
  parameters: { name: string; type: 'Integer' | 'Real' | 'String' | 'Boolean'; isArray?: boolean }[];
  blocks: FlowBlock[];
}

// A Flowgorithm identifier can never legally contain whitespace, but a
// plain text input has no way to stop a student typing one anyway — a
// stray leading/trailing space, or a literal tab character from hitting
// Tab while a browser extension/on-screen keyboard doesn't treat it as
// "move to next field" — and the strict `^[a-zA-Z_]\w*$` check everywhere
// else in this file then rejects the whole name outright with "Invalid
// variable name", or silently fails to match it against its own
// declaration, for a mistake the student often can't even see in a small
// text box. Stripping every whitespace character (not just trimming the
// ends) as it's typed removes the problem at its source — used by every
// varName/forVar input in FlowgorithmEditor.tsx — and is applied again
// defensively wherever a block's name is actually used (validateBlock,
// interpreterEngine.ts) so a flowchart saved before this fix existed
// self-heals the next time it runs, instead of needing to be retyped.
export function sanitizeVarName(raw: string): string {
  return raw.replace(/\s+/g, '');
}

export type FlowValue = string | number | boolean;

export interface VarState {
  type: 'Integer' | 'Real' | 'String' | 'Boolean';
  value: FlowValue;
  isArray?: boolean;
  arrayData?: FlowValue[];
}

export interface StackFrame {
  subroutineName: string;
  variables: Record<string, VarState>;
  blockPath: Array<{ blocks: FlowBlock[]; index: number }>;
  returnVariable?: string;
  returnType?: string;
  initializedForLoops?: Record<string, boolean>;
}

export interface InterpreterState {
  callStack: StackFrame[];
  activeBlockId: string | null;
  consoleHistory: Array<{ type: 'output' | 'input-prompt' | 'error' | 'info'; text: string }>;
  status: 'idle' | 'running' | 'paused' | 'waiting_input' | 'completed' | 'error';
  errorMessage?: string;
  stepCount: number;
}

export function tokenize(expr: string): string[] {
  const regex = /("[^"\\]*(?:\\.[^"\\]*)*"|\d+(?:\.\d+)?|[a-zA-Z_]\w*|==|!=|<>|<=|>=|=|<|>|\+|-|\*|\/|\^|%|&&|\|\||!|\(|\)|,|\[|\]|&)/g;
  return expr.match(regex) || [];
}

class Parser {
  tokens: string[];
  pos: number = 0;
  variables: Record<string, VarState>;

  constructor(tokens: string[], variables: Record<string, VarState>) {
    this.tokens = tokens;
    this.variables = variables;
  }

  peek() {
    return this.tokens[this.pos] || null;
  }

  consume() {
    return this.tokens[this.pos++];
  }

  match(val: string | RegExp) {
    const t = this.peek();
    if (!t) return false;
    if (val instanceof RegExp) {
      if (val.test(t)) {
        this.consume();
        return t;
      }
    } else if (t.toLowerCase() === val.toLowerCase()) {
      this.consume();
      return t;
    }
    return false;
  }

  parse() {
    const val = this.parseLogicalOr();
    if (this.pos < this.tokens.length) {
      throw new Error(`Unexpected token '${this.peek()}'`);
    }
    return val;
  }

  parseLogicalOr() {
    let left = this.parseLogicalAnd();
    while (this.match('or') || this.match('||')) {
      const right = this.parseLogicalAnd();
      left = Boolean(left) || Boolean(right);
    }
    return left;
  }

  parseLogicalAnd() {
    let left = this.parseComparison();
    while (this.match('and') || this.match('&&')) {
      const right = this.parseComparison();
      left = Boolean(left) && Boolean(right);
    }
    return left;
  }

  parseComparison() {
    let left = this.parseSum();
    const op = this.match('=') || this.match('==') || this.match('<>') || this.match('!=') || this.match('<=') || this.match('>=') || this.match('<') || this.match('>');
    if (op) {
      const right = this.parseSum();
      if (op === '=' || op === '==') return left === right;
      if (op === '<>' || op === '!=') return left !== right;
      if (op === '<') return Number(left) < Number(right);
      if (op === '>') return Number(left) > Number(right);
      if (op === '<=') return Number(left) <= Number(right);
      if (op === '>=') return Number(left) >= Number(right);
    }
    return left;
  }

  parseSum() {
    let left = this.parseProduct();
    let op;
    while ((op = this.match('+') || this.match('-') || this.match('&'))) {
      const right = this.parseProduct();
      if (op === '&') {
        left = String(left) + String(right);
      } else if (op === '+') {
        if (typeof left === 'string' || typeof right === 'string') {
          left = String(left) + String(right);
        } else {
          left = Number(left) + Number(right);
        }
      } else if (op === '-') {
        left = Number(left) - Number(right);
      }
    }
    return left;
  }

  parseProduct() {
    let left = this.parseUnary();
    let op;
    while ((op = this.match('*') || this.match('/') || this.match('mod') || this.match('%'))) {
      const right = this.parseUnary();
      if (op === '*') {
        left = Number(left) * Number(right);
      } else if (op === '/' || op.toLowerCase() === 'div') {
        if (Number(right) === 0) throw new Error('Division by zero');
        left = Number(left) / Number(right);
      } else if (op.toLowerCase() === 'mod' || op === '%') {
        if (Number(right) === 0) throw new Error('Modulo by zero');
        left = Number(left) % Number(right);
      }
    }
    return left;
  }

  parseUnary() {
    if (this.match('not') || this.match('!')) {
      return !this.parseUnary();
    }
    if (this.match('-')) {
      return -this.parseUnary();
    }
    if (this.match('+')) {
      return this.parseUnary();
    }
    return this.parsePower();
  }

  parsePower() {
    let left = this.parsePrimary();
    while (this.match('^')) {
      const right = this.parsePrimary();
      left = Math.pow(Number(left), Number(right));
    }
    return left;
  }

  parsePrimary() {
    const token = this.peek();
    if (!token) throw new Error('Unexpected end of expression');

    if (token.startsWith('"')) {
      this.consume();
      return token.slice(1, -1).replace(/\\"/g, '"');
    }

    if (/^\d+(\.\d+)?$/.test(token)) {
      this.consume();
      return Number(token);
    }

    if (token.toLowerCase() === 'true') {
      this.consume();
      return true;
    }
    if (token.toLowerCase() === 'false') {
      this.consume();
      return false;
    }

    if (token === '(') {
      this.consume();
      const val = this.parseLogicalOr();
      if (!this.match(')')) throw new Error("Expected ')'");
      return val;
    }

    // Identifier: variable, array element, or function call
    if (/^[a-zA-Z_]\w*$/.test(token)) {
      this.consume();
      
      // Function call
      if (this.peek() === '(') {
        this.consume(); // '('
        const args: FlowValue[] = [];
        if (this.peek() !== ')') {
          args.push(this.parseLogicalOr());
          while (this.match(',')) {
            args.push(this.parseLogicalOr());
          }
        }
        if (!this.match(')')) throw new Error("Expected ')'");
        
        const funcName = token.toLowerCase();
        if (funcName === 'sqrt') return Math.sqrt(Number(args[0]));
        if (funcName === 'abs') return Math.abs(Number(args[0]));
        if (funcName === 'length') return String(args[0]).length;
        if (funcName === 'tostring') return String(args[0]);
        if (funcName === 'tointeger') return Math.floor(Number(args[0]));
        if (funcName === 'toreal') return Number(args[0]);
        if (funcName === 'random') {
          if (args.length === 2) {
            const min = Math.floor(Number(args[0]));
            const max = Math.floor(Number(args[1]));
            return Math.floor(Math.random() * (max - min + 1)) + min;
          }
          return Math.floor(Math.random() * Math.floor(Number(args[0] || 100)));
        }
        throw new Error(`Unknown function '${token}'`);
      }

      // Array Indexing
      const varName = token;
      if (varName in this.variables) {
        const variable = this.variables[varName];
        if (this.peek() === '[') {
          this.consume(); // '['
          const idxVal = this.parseLogicalOr();
          if (!this.match(']')) throw new Error("Expected ']'");
          if (!variable.isArray) throw new Error(`Variable '${varName}' is not an array`);
          const index = Math.floor(Number(idxVal));
          const arrData = variable.arrayData || [];
          if (index < 0 || index >= arrData.length) {
            throw new Error(`Array index ${index} out of bounds for size ${arrData.length}`);
          }
          return arrData[index];
        }
        
        if (variable.isArray) {
          throw new Error(`Cannot use array variable '${varName}' without index`);
        }
        
        if (variable.value === undefined || variable.value === null) {
          throw new Error(`Variable '${varName}' is declared but not initialized`);
        }
        return variable.value;
      } else {
        throw new Error(`Undeclared variable '${varName}'`);
      }
    }

    throw new Error(`Unexpected token '${token}'`);
  }
}

export function evaluateExpression(expr: string, variables: Record<string, VarState>): FlowValue {
  if (!expr || !expr.trim()) throw new Error('Empty expression');
  const tokens = tokenize(expr);
  const parser = new Parser(tokens, variables);
  return parser.parse();
}

// Convert native value to target Flowgorithm type (with checking)
export function castValue(value: FlowValue, targetType: 'Integer' | 'Real' | 'String' | 'Boolean'): FlowValue {
  if (targetType === 'Boolean') {
    if (typeof value === 'boolean') return value;
    if (String(value).toLowerCase() === 'true') return true;
    if (String(value).toLowerCase() === 'false') return false;
    throw new Error(`Cannot cast '${value}' to Boolean`);
  }
  if (targetType === 'Integer') {
    const num = Number(value);
    if (isNaN(num)) throw new Error(`Cannot cast '${value}' to Integer`);
    return Math.floor(num);
  }
  if (targetType === 'Real') {
    const num = Number(value);
    if (isNaN(num)) throw new Error(`Cannot cast '${value}' to Real`);
    return num;
  }
  if (targetType === 'String') {
    return String(value);
  }
  return value;
}

