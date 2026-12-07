// Split out of evaluator.ts (copied from CompshawV7) to keep files under 500 lines.
import { getErrorMessage } from '../../../../utils/errors';
import { type FlowBlock, sanitizeVarName, tokenize } from './evaluator';

// Static validation of blocks to find errors before running
export function validateBlock(block: FlowBlock, declaredVars: Set<string>): Record<string, string> {
  const errors: Record<string, string> = {};

  const checkExpressionVars = (expr: string | undefined, blockId: string) => {
    if (!expr) return;
    try {
      const tokens = tokenize(expr);
      tokens.forEach(tok => {
        if (/^[a-zA-Z_]\w*$/.test(tok)) {
          // Skip keywords & functions
          const lower = tok.toLowerCase();
          const builtins = ['and', 'or', 'not', 'mod', 'true', 'false', 'sqrt', 'abs', 'length', 'random', 'tostring', 'tointeger', 'toreal'];
          if (builtins.includes(lower)) return;
          if (!declaredVars.has(tok)) {
            errors[blockId] = `Undeclared variable '${tok}'`;
          }
        }
      });
    } catch (e) {
      errors[blockId] = `Syntax Error: ${getErrorMessage(e)}`;
    }
  };

  // Sanitized once here rather than at every reference below — a block
  // saved before sanitizeVarName existed can still have a dirty varName/
  // forVar with stray whitespace in it, so this keeps old flowcharts
  // self-healing on their next run instead of only fixing new typing.
  const varName = block.varName !== undefined ? sanitizeVarName(block.varName) : block.varName;
  const forVarName = block.forVar !== undefined ? sanitizeVarName(block.forVar) : block.forVar;

  if (block.type === 'declare' && varName) {
    if (!/^[a-zA-Z_]\w*$/.test(varName)) {
      errors[block.id] = `Invalid variable name '${varName}'`;
    } else {
      declaredVars.add(varName);
    }
    if (block.isArray && block.arraySize) {
      checkExpressionVars(block.arraySize, block.id);
    }
  } else if (block.type === 'assign') {
    if (varName && !declaredVars.has(varName)) {
      errors[block.id] = `Undeclared variable '${varName}'`;
    }
    if (block.expression) {
      checkExpressionVars(block.expression, block.id);
    } else {
      errors[block.id] = `Missing assignment expression`;
    }
  } else if (block.type === 'input') {
    if (varName && !declaredVars.has(varName)) {
      errors[block.id] = `Undeclared variable '${varName}'`;
    } else if (!varName) {
      errors[block.id] = `Missing input storage variable`;
    }
  } else if (block.type === 'output') {
    if (block.expression) {
      checkExpressionVars(block.expression, block.id);
    } else {
      errors[block.id] = `Missing output expression`;
    }
  } else if (block.type === 'if') {
    if (block.condition) {
      checkExpressionVars(block.condition, block.id);
    } else {
      errors[block.id] = `Missing branch condition`;
    }
    // Validate children
    const localVarsTrue = new Set(declaredVars);
    const localVarsFalse = new Set(declaredVars);
    (block.thenBlocks || []).forEach(b => {
      Object.assign(errors, validateBlock(b, localVarsTrue));
    });
    (block.elseBlocks || []).forEach(b => {
      Object.assign(errors, validateBlock(b, localVarsFalse));
    });
  } else if (block.type === 'while') {
    if (block.condition) {
      checkExpressionVars(block.condition, block.id);
    } else {
      errors[block.id] = `Missing loop condition`;
    }
    const localVarsBody = new Set(declaredVars);
    (block.bodyBlocks || []).forEach(b => {
      Object.assign(errors, validateBlock(b, localVarsBody));
    });
  } else if (block.type === 'for') {
    if (forVarName && !declaredVars.has(forVarName)) {
      errors[block.id] = `Undeclared loop variable '${forVarName}'`;
    }
    if (block.forStart) checkExpressionVars(block.forStart, block.id);
    if (block.forEnd) checkExpressionVars(block.forEnd, block.id);
    if (block.forStep) checkExpressionVars(block.forStep, block.id);
    
    const localVarsBody = new Set(declaredVars);
    (block.bodyBlocks || []).forEach(b => {
      Object.assign(errors, validateBlock(b, localVarsBody));
    });
  } else if (block.type === 'call') {
    if (!block.subName) {
      errors[block.id] = `Missing subroutine function name`;
    }
    if (block.arguments) {
      checkExpressionVars(block.arguments, block.id);
    }
  }

  return errors;
}

// Translate flowchart block tree to Flowgorithm pseudocode
export function generatePseudocode(blocks: FlowBlock[], indentLevel: number = 0): string {
  const indent = '  '.repeat(indentLevel);
  let code = '';

  blocks.forEach(block => {
    switch (block.type) {
      case 'declare': {
        const arrStr = block.isArray ? `[${block.arraySize || ''}]` : '';
        code += `${indent}Declare ${block.varType || 'Integer'} ${block.varName ? sanitizeVarName(block.varName) : 'x'}${arrStr}\n`;
        break;
      }
      case 'assign': {
        code += `${indent}${block.varName ? sanitizeVarName(block.varName) : 'x'} = ${block.expression || '0'}\n`;
        break;
      }
      case 'input': {
        const promptStr = block.prompt ? ` // Prompt: "${block.prompt}"` : '';
        code += `${indent}Input ${block.varName ? sanitizeVarName(block.varName) : 'x'}${promptStr}\n`;
        break;
      }
      case 'output': {
        code += `${indent}Output ${block.expression || '""'}\n`;
        break;
      }
      case 'if': {
        code += `${indent}If ${block.condition || 'true'} Then\n`;
        if (block.thenBlocks && block.thenBlocks.length > 0) {
          code += generatePseudocode(block.thenBlocks, indentLevel + 1);
        } else {
          code += `${indent}  // No operation\n`;
        }
        if (block.elseBlocks && block.elseBlocks.length > 0) {
          code += `${indent}Else\n`;
          code += generatePseudocode(block.elseBlocks, indentLevel + 1);
        }
        code += `${indent}End If\n`;
        break;
      }
      case 'while': {
        code += `${indent}While ${block.condition || 'false'}\n`;
        if (block.bodyBlocks && block.bodyBlocks.length > 0) {
          code += generatePseudocode(block.bodyBlocks, indentLevel + 1);
        } else {
          code += `${indent}  // Loop body empty\n`;
        }
        code += `${indent}End While\n`;
        break;
      }
      case 'for': {
        const dirStr = block.forDirection === 'Decreasing' ? 'DownTo' : 'To';
        const stepStr = block.forStep && block.forStep !== '1' ? ` Step ${block.forStep}` : '';
        code += `${indent}For ${block.forVar ? sanitizeVarName(block.forVar) : 'i'} = ${block.forStart || '0'} ${dirStr} ${block.forEnd || '10'}${stepStr}\n`;
        if (block.bodyBlocks && block.bodyBlocks.length > 0) {
          code += generatePseudocode(block.bodyBlocks, indentLevel + 1);
        } else {
          code += `${indent}  // Loop body empty\n`;
        }
        code += `${indent}End For\n`;
        break;
      }
      case 'call': {
        code += `${indent}Call ${block.subName || 'mySubroutine'}(${block.arguments || ''})\n`;
        break;
      }
      default:
        break;
    }
  });
  return code;

}
