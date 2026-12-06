/**
 * Ported from CompshawV7 (components/widgets/teacher-tools/LogicGateBuilderBlock.tsx).
 * Same data (block.logicGateBuilderData). Change for ByteShaw: every reader
 * can switch gates and inputs to explore; in admin mode the choice is saved
 * as the widget's starting gate.
 */
import { useEffect, useMemo, useState } from 'react';
import { GitBranch, Minus, Plus } from 'lucide-react';
import type { LogicGateBuilderData } from '../../content/types';
import { TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

type Gate = LogicGateBuilderData['gate'];
const GATES: Gate[] = ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR', 'XNOR'];
const LETTERS = ['A', 'B', 'C', 'D'];

function evaluateGate(gate: Gate, inputs: boolean[]): boolean {
  const ones = inputs.filter(Boolean).length;
  switch (gate) {
    case 'AND': return ones === inputs.length;
    case 'OR': return ones > 0;
    case 'NOT': return !inputs[0];
    case 'XOR': return ones % 2 === 1;
    case 'NAND': return ones !== inputs.length;
    case 'NOR': return ones === 0;
    case 'XNOR': return ones % 2 === 0;
  }
}

const DEFAULT: LogicGateBuilderData = { title: 'Logic gate truth table', gate: 'AND', inputCount: 2 };

function View({ block, adminMode, onChange }: WidgetViewProps) {
  const saved = block.logicGateBuilderData ?? DEFAULT;
  const [state, setState] = useState({ gate: saved.gate, inputCount: saved.inputCount });
  useEffect(() => setState({ gate: saved.gate, inputCount: saved.inputCount }), [saved.gate, saved.inputCount]);

  const inputCount = state.gate === 'NOT' ? 1 : Math.max(2, Math.min(4, state.inputCount || 2));
  const update = (next: { gate: Gate; inputCount: number }) => {
    setState(next);
    if (adminMode) onChange({ ...block, logicGateBuilderData: { ...saved, ...next } });
  };

  const rows = useMemo(
    () =>
      Array.from({ length: 2 ** inputCount }, (_, r) => {
        const inputs = Array.from({ length: inputCount }, (_, i) => Boolean((r >> (inputCount - 1 - i)) & 1));
        return { inputs, output: evaluateGate(state.gate, inputs) };
      }),
    [state.gate, inputCount],
  );
  const letters = LETTERS.slice(0, inputCount);
  const expression = state.gate === 'NOT' ? 'Q = NOT A' : `Q = ${letters.join(` ${state.gate} `)}`;
  const cell = 'border-b border-line px-4 py-2 text-center font-mono';

  return (
    <div className="overflow-hidden rounded-[20px] border border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-navy p-4 text-white">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15"><GitBranch size={16} /></span>
          <div>
            <span className="block text-xs font-black tracking-wide text-amber uppercase">Logic gates</span>
            <span className="text-sm font-bold">{saved.title || block.title || 'Truth table'}</span>
          </div>
        </div>
        {state.gate !== 'NOT' && (
          <div className="flex items-center gap-1 rounded-lg bg-white/15 p-0.5">
            <button type="button" aria-label="Fewer inputs" disabled={inputCount <= 2} onClick={() => update({ ...state, inputCount: inputCount - 1 })} className="grid min-h-8 w-8 place-items-center rounded-md hover:bg-white/20 disabled:opacity-40"><Minus size={14} /></button>
            <span className="px-1.5 text-xs font-bold">{inputCount} inputs</span>
            <button type="button" aria-label="More inputs" disabled={inputCount >= 4} onClick={() => update({ ...state, inputCount: inputCount + 1 })} className="grid min-h-8 w-8 place-items-center rounded-md hover:bg-white/20 disabled:opacity-40"><Plus size={14} /></button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-1.5 border-b border-line bg-surface p-3.5" role="group" aria-label="Gate">
        {GATES.map((gate) => (
          <button
            key={gate}
            type="button"
            aria-pressed={state.gate === gate}
            onClick={() => update({ gate, inputCount: gate === 'NOT' ? 1 : Math.max(2, state.inputCount) })}
            className={`min-h-9 rounded-xl px-3.5 py-1.5 text-xs font-black ${state.gate === gate ? 'bg-teal text-white' : 'border border-line bg-card text-muted hover:border-teal'}`}
          >
            {gate}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-4 p-6">
        <div className="font-mono text-lg font-black text-teal">{expression}</div>
        <div className="w-full overflow-x-auto">
          <table className="mx-auto border-collapse">
            <thead>
              <tr>
                {letters.map((l) => <th key={l} className="border-b-2 border-line px-4 py-2 text-xs font-black text-muted">{l}</th>)}
                <th className="border-b-2 border-l-2 border-line px-4 py-2 text-xs font-black text-teal">Q</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r} className={r % 2 ? 'bg-surface' : ''}>
                  {row.inputs.map((v, i) => <td key={i} className={`${cell} font-bold`}>{v ? 1 : 0}</td>)}
                  <td className={`${cell} border-l-2 font-black ${row.output ? 'bg-correct text-correct-ink' : 'text-muted'}`}>{row.output ? 1 : 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const data = block.logicGateBuilderData ?? DEFAULT;
  return (
    <>
      <TextInput label="Title" value={data.title ?? ''} onChange={(title) => onChange({ ...block, logicGateBuilderData: { ...data, title } })} />
      <p className="m-0 text-sm text-muted">Pick the starting gate and number of inputs in the widget below.</p>
    </>
  );
}

export const logicGateWidget: WidgetDefinition = {
  type: 'logic_gate_builder',
  label: 'Logic gate truth table',
  description: 'Pick a gate, see its full truth table (from Compshaw).',
  category: 'Interactive',
  icon: GitBranch,
  create: () => ({ title: '', content: '', logicGateBuilderData: { ...DEFAULT } }),
  View,
  Editor,
};
