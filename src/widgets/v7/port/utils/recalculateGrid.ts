import { GridData } from '../types';

export function recalculateGrid(grid: GridData): GridData {
  const newCells = { ...grid.cells };

  // Simple formula evaluator
  for (const [key, cell] of Object.entries(newCells)) {
    if (cell.formula && cell.formula.startsWith('=')) {
      const formula = cell.formula.substring(1).toUpperCase();
      
      try {
        if (formula.startsWith('SUM(')) {
          // Simplified SUM: e.g., SUM(A1:A3)
          const range = formula.substring(4, formula.length - 1);
          newCells[key].value = evaluateSum(range, newCells).toString();
        } else {
          // Simple math: e.g., =A1+B1
          newCells[key].value = evaluateExpression(formula, newCells).toString();
        }
      } catch (e) {
        newCells[key].value = '#ERR';
      }
    }
  }

  return { cells: newCells };
}

function evaluateSum(range: string, cells: Record<string, any>): number {
  const [start, end] = range.split(':');
  // Very simplified range handling (A1:A3)
  const col = start[0];
  const startRow = parseInt(start.substring(1));
  const endRow = parseInt(end.substring(1));
  
  let sum = 0;
  for (let row = startRow; row <= endRow; row++) {
    const val = parseFloat(cells[`${col}${row}`]?.value || '0');
    sum += val;
  }
  return sum;
}

function evaluateExpression(expr: string, cells: Record<string, any>): number | string {
  // Replace cell references
  let evaluatedExpr = expr.replace(/[A-Z][0-9]+/g, (match) => {
    return cells[match]?.value || '0';
  });

  // Basic math
  try {
    // eslint-disable-next-line no-new-func
    return Function(`"use strict"; return (${evaluatedExpr})`)();
  } catch {
    return '#ERR';
  }
}
