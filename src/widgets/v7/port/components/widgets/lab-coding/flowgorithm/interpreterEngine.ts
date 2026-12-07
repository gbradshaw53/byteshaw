import { getErrorMessage } from '../../../../utils/errors';
import {
  Subroutine, VarState, StackFrame, InterpreterState,
  evaluateExpression, castValue, sanitizeVarName
} from './evaluator';

export const startExecution = (subroutines: Subroutine[]): InterpreterState => {
  const mainSub = subroutines.find(s => s.name === 'Main');
  if (!mainSub) {
    return {
      callStack: [],
      activeBlockId: null,
      consoleHistory: [{ type: 'error', text: 'Fatal: No "Main" subroutine found.' }],
      status: 'error',
      stepCount: 0
    };
  }

  const firstFrame: StackFrame = {
    subroutineName: 'Main',
    variables: {},
    blockPath: [{ blocks: mainSub.blocks, index: 0 }],
    initializedForLoops: {}
  };

  return {
    callStack: [firstFrame],
    activeBlockId: 'start-1',
    consoleHistory: [{ type: 'info', text: 'Program execution started...' }],
    status: 'running',
    stepCount: 0
  };
};

export const executeStep = (currentState: InterpreterState, subroutines: Subroutine[]): InterpreterState => {
  // consoleHistory must be cloned here, not just carried over by the shallow
  // spread — every branch below mutates it with .push(). Without this clone,
  // that push lands on the SAME array currentState.consoleHistory points to,
  // so under React 18 StrictMode (which invokes a setState updater function
  // twice in dev to catch impurities) the first invocation's push already
  // shows up on the original state that the second invocation reads from,
  // duplicating every console line (prompts, output, errors) it produces.
  let state = { ...currentState, consoleHistory: [...currentState.consoleHistory] };
  if (state.status === 'completed' || state.status === 'error' || state.status === 'waiting_input') {
    return state;
  }

  if (state.status === 'idle') {
    state = startExecution(subroutines);
    return state;
  }

  state.stepCount++;
  if (state.stepCount > 1000) {
    state.status = 'error';
    state.activeBlockId = null;
    state.consoleHistory.push({
      type: 'error',
      text: 'Infinite Loop Detected! Execution capped at 1000 operations for browser safety.'
    });
    return state;
  }

  const stack = [...state.callStack];
  if (stack.length === 0) {
    state.status = 'completed';
    state.activeBlockId = null;
    state.consoleHistory.push({ type: 'info', text: 'Execution completed successfully.' });
    return state;
  }

  const currentFrame = { ...stack[stack.length - 1] };
  const layers = [...currentFrame.blockPath];

  if (layers.length === 0) {
    stack.pop();
    state.callStack = stack;
    if (stack.length === 0) {
      state.status = 'completed';
      state.activeBlockId = null;
      state.consoleHistory.push({ type: 'info', text: 'Execution completed successfully.' });
    } else {
      state.consoleHistory.push({
        type: 'info',
        text: `Returned from function call to context: "${stack[stack.length - 1].subroutineName}"`
      });
    }
    return state;
  }

  const currentLayer = { ...layers[layers.length - 1] };
  const block = currentLayer.blocks[currentLayer.index];

  if (!block || currentLayer.index >= currentLayer.blocks.length) {
    layers.pop();
    currentFrame.blockPath = layers;
    stack[stack.length - 1] = currentFrame;
    state.callStack = stack;
    return state;
  }

  state.activeBlockId = block.id;

  try {
    switch (block.type) {
      case 'start': {
        currentLayer.index++;
        layers[layers.length - 1] = currentLayer;
        break;
      }
      case 'end': {
        layers.pop();
        break;
      }
      case 'declare': {
        if (!block.varName) throw new Error('Declare block missing variable name');
        const varName = sanitizeVarName(block.varName);
        const varType = block.varType || 'Integer';
        let size = 0;
        if (block.isArray) {
          const sizeVal = evaluateExpression(block.arraySize || '10', currentFrame.variables);
          size = Math.floor(Number(sizeVal));
          if (isNaN(size) || size <= 0) throw new Error(`Invalid array size expression: '${block.arraySize}'`);
        }
        currentFrame.variables[varName] = {
          type: varType,
          value: block.isArray ? undefined : (varType === 'Integer' || varType === 'Real' ? 0 : varType === 'Boolean' ? false : ''),
          isArray: block.isArray,
          arrayData: block.isArray ? Array(size).fill(varType === 'Integer' || varType === 'Real' ? 0 : varType === 'Boolean' ? false : '') : undefined
        };
        currentLayer.index++;
        layers[layers.length - 1] = currentLayer;
        break;
      }
      case 'assign': {
        if (!block.varName) throw new Error('Assign block missing destination variable');
        const destVar = sanitizeVarName(block.varName);
        let isArrayIndexAccess = false;
        let arrayBaseName = destVar;
        let arrayIndexExpr = '';

        if (destVar.includes('[') && destVar.endsWith(']')) {
          isArrayIndexAccess = true;
          const openIdx = destVar.indexOf('[');
          arrayBaseName = destVar.substring(0, openIdx).trim();
          arrayIndexExpr = destVar.substring(openIdx + 1, destVar.length - 1).trim();
        }

        const evaluated = evaluateExpression(block.expression || '0', currentFrame.variables);
        if (isArrayIndexAccess) {
          const variable = currentFrame.variables[arrayBaseName];
          if (!variable) throw new Error(`Variable '${arrayBaseName}' is not declared`);
          if (!variable.isArray) throw new Error(`Variable '${arrayBaseName}' is not an array`);
          const idxVal = evaluateExpression(arrayIndexExpr, currentFrame.variables);
          const index = Math.floor(Number(idxVal));
          const arr = variable.arrayData || [];
          if (index < 0 || index >= arr.length) throw new Error(`Array index ${index} out of bounds`);
          arr[index] = castValue(evaluated, variable.type);
          currentFrame.variables[arrayBaseName] = { ...variable, arrayData: arr };
        } else {
          const variable = currentFrame.variables[destVar];
          if (!variable) throw new Error(`Variable '${destVar}' is not declared`);
          if (variable.isArray) throw new Error(`Cannot assign to array variable without index`);
          currentFrame.variables[destVar] = { ...variable, value: castValue(evaluated, variable.type) };
        }
        currentLayer.index++;
        layers[layers.length - 1] = currentLayer;
        break;
      }
      case 'output': {
        const outVal = evaluateExpression(block.expression || '""', currentFrame.variables);
        state.consoleHistory.push({ type: 'output', text: String(outVal) });
        currentLayer.index++;
        layers[layers.length - 1] = currentLayer;
        break;
      }
      case 'input': {
        if (!block.varName) throw new Error('Input block missing target variable');
        state.status = 'waiting_input';
        state.consoleHistory.push({
          type: 'input-prompt',
          text: block.prompt || `Please input value for variable "${sanitizeVarName(block.varName)}":`
        });
        break;
      }
      case 'if': {
        const conditionVal = evaluateExpression(block.condition || 'false', currentFrame.variables);
        const isTrue = Boolean(conditionVal);
        currentLayer.index++;
        layers[layers.length - 1] = currentLayer;
        const targetBlocks = isTrue ? (block.thenBlocks || []) : (block.elseBlocks || []);
        layers.push({ blocks: targetBlocks, index: 0 });
        break;
      }
      case 'while': {
        const conditionVal = evaluateExpression(block.condition || 'false', currentFrame.variables);
        const isTrue = Boolean(conditionVal);
        if (isTrue) {
          layers.push({ blocks: block.bodyBlocks || [], index: 0 });
        } else {
          currentLayer.index++;
          layers[layers.length - 1] = currentLayer;
        }
        break;
      }
      case 'for': {
        const loopVar = block.forVar || 'i';
        const variable = currentFrame.variables[loopVar];
        if (!variable) throw new Error(`Loop variable '${loopVar}' is not declared`);
        const isInit = !!currentFrame.initializedForLoops?.[block.id];
        // A For-loop counter is always numeric — variable.value's declared
        // type (string | number | boolean) covers every VarState, not just
        // this loop-counter usage.
        let currentVal = Number(variable.value);

        if (!isInit) {
          const startVal = evaluateExpression(block.forStart || '1', currentFrame.variables);
          currentVal = Number(castValue(startVal, 'Integer'));
          currentFrame.variables[loopVar] = { ...variable, value: currentVal };
          if (!currentFrame.initializedForLoops) currentFrame.initializedForLoops = {};
          currentFrame.initializedForLoops[block.id] = true;
        } else {
          const stepVal = Math.abs(Number(evaluateExpression(block.forStep || '1', currentFrame.variables)));
          if (block.forDirection === 'Decreasing') {
            currentVal = currentVal - stepVal;
          } else {
            currentVal = currentVal + stepVal;
          }
          currentFrame.variables[loopVar] = { ...variable, value: currentVal };
        }

        const endVal = Number(evaluateExpression(block.forEnd || '10', currentFrame.variables));
        let inRange = block.forDirection === 'Decreasing' ? currentVal >= endVal : currentVal <= endVal;

        if (inRange) {
          layers.push({ blocks: block.bodyBlocks || [], index: 0 });
        } else {
          if (currentFrame.initializedForLoops) currentFrame.initializedForLoops[block.id] = false;
          currentLayer.index++;
          layers[layers.length - 1] = currentLayer;
        }
        break;
      }
      case 'call': {
        const subName = block.subName || '';
        const targetSub = subroutines.find(s => s.name === subName);
        if (!targetSub) throw new Error(`Subroutine '${subName}' not found`);
        const argListStr = block.arguments || '';
        const argExpressions = argListStr.match(/(".*?"|[^,]+)/g)?.map(s => s.trim()) || [];
        if (argExpressions.length !== targetSub.parameters.length) {
          throw new Error(`Parameter mismatch for subroutine '${subName}'`);
        }
        const evaluatedArgs = argExpressions.map(expr => evaluateExpression(expr, currentFrame.variables));
        currentLayer.index++;
        layers[layers.length - 1] = currentLayer;
        currentFrame.blockPath = layers;
        stack[stack.length - 1] = currentFrame;

        const subVars: Record<string, VarState> = {};
        targetSub.parameters.forEach((param, index) => {
          subVars[param.name] = { type: param.type, value: castValue(evaluatedArgs[index], param.type) };
        });
        const subFrame: StackFrame = {
          subroutineName: subName,
          variables: subVars,
          blockPath: [{ blocks: targetSub.blocks, index: 0 }],
          returnVariable: targetSub.returnVariable,
          returnType: targetSub.returnType,
          initializedForLoops: {}
        };
        stack.push(subFrame);
        state.callStack = stack;
        state.consoleHistory.push({ type: 'info', text: `Called subroutine function: "${subName}"` });
        return state;
      }
    }

    currentFrame.blockPath = layers;
    stack[stack.length - 1] = currentFrame;
    state.callStack = stack;
  } catch (err) {
    state.status = 'error';
    state.consoleHistory.push({ type: 'error', text: `Runtime Error on [${block.type.toUpperCase()}]: ${getErrorMessage(err)}` });
  }

  return state;
};
