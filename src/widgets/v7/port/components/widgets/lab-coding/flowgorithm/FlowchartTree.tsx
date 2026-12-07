import React from 'react';
import { Plus, Trash2, Info } from 'lucide-react';
import { FlowBlock, InterpreterState, sanitizeVarName } from './evaluator';
import { useFlowchartTree } from './useFlowchartTree';
import { FlowchartTreePartA } from './FlowchartTreePartA';

export interface FlowchartTreeProps {
  blocks: FlowBlock[];
  parentBlockId?: string;
  branch?: 'then' | 'else' | 'body';
  /** 'start' left-aligns this level's own blocks instead of centering them
   * within its width — needed for a while/for loop body, whose connector
   * line is fixed to the column's own left edge (see the while/for render
   * branch below): centering meant a top block far narrower than some
   * deeply-nested descendant lower down drifted away from that line by
   * however much wider the descendant was, reading as a huge, pointless
   * gap. The Main sequence and If branches still want the default
   * 'center', where a symmetric trunk/branches look is actually correct. */
  align?: 'center' | 'start';
  selectedBlockId: string | null;
  setSelectedBlockId: (id: string | null) => void;
  hoveredBlockId: string | null;
  setHoveredBlockId: (id: string | null) => void;
  hoveredConnectorId: string | null;
  setHoveredConnectorId: (id: string | null) => void;
  activeInsertConnectorId: string | null;
  setActiveInsertConnectorId: (id: string | null) => void;
  validationErrors: Record<string, string>;
  interpreter: InterpreterState;
  onAddBlock: (insertIndex: number, type: string, parentBlockId?: string, branch?: 'then' | 'else' | 'body') => void;
  onDeleteBlock: (blockId: string) => void;
}

export const SYMBOL_OPTIONS = [
  { type: 'declare', label: 'Declare', color: 'bg-purple-500 hover:bg-purple-600 text-white' },
  { type: 'assign', label: 'Assign', color: 'bg-blue-500 hover:bg-blue-600 text-white' },
  { type: 'input', label: 'Input', color: 'bg-teal-500 hover:bg-teal-600 text-white' },
  { type: 'output', label: 'Output', color: 'bg-sky-500 hover:bg-sky-600 text-white' },
  { type: 'if', label: 'If Branch', color: 'bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold' },
  { type: 'while', label: 'While Loop', color: 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold' },
  { type: 'for', label: 'For Loop', color: 'bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold' },
  { type: 'call', label: 'Sub Call', color: 'bg-indigo-500 hover:bg-indigo-600 text-white' }
];

export function FlowchartTree({ blocks, parentBlockId, branch, align = 'center', ...shared }: FlowchartTreeProps) {
  const s = useFlowchartTree({ blocks, parentBlockId, branch, align, ...shared });
  const {  } = s;
  return (
    <div className={`flex flex-col ${align === 'start' ? 'items-start' : 'items-center'} w-full`}>
      <FlowchartTreePartA s={s} />
    </div>
  );
}
