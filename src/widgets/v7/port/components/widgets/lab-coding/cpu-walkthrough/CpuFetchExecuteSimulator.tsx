/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { CpuArchitectureDiagram } from './CpuArchitectureDiagram';
import { FETCH_EXECUTE_STEPS, FETCH_EXECUTE_STEPS_ZH, CPU_COMPONENT_LABELS_ZH } from './cpuWalkthroughContent';

interface Instruction {
  opcode: 'LDA' | 'ADD' | 'STA';
  operand: number;
}

const INSTRUCTIONS: Instruction[] = [
  { opcode: 'LDA', operand: 0 },
  { opcode: 'ADD', operand: 1 },
  { opcode: 'STA', operand: 7 },
];
const INITIAL_MEMORY = [10, 20, 30, 0, 0, 0, 0, 0];

// Which diagram part lights up for each of the six fetch-decode-execute
// sub-steps — same six steps as FETCH_EXECUTE_STEPS/the ordering activity,
// so this simulator visualises exactly what that activity describes.
const STEP_ACTIVE_PART = ['mar', 'mdr', 'pc', 'cir', 'decoder', 'alu'] as const;

interface SimState {
  pc: number;
  mar: number;
  mdr: number;
  cir: number;
  acc: number;
  memory: number[];
  instructionIndex: number;
  subStep: number; // 0-5, indexes STEP_ACTIVE_PART / FETCH_EXECUTE_STEPS
  finished: boolean;
}

const INITIAL_STATE: SimState = {
  pc: 0, mar: 0, mdr: 0, cir: 0, acc: 0,
  memory: [...INITIAL_MEMORY],
  instructionIndex: 0,
  subStep: 0,
  finished: false,
};

/** A live fetch-execute cycle simulator built on the SAME CPU diagram used
 * on the Components and Von Neumann pages, rather than a differently-
 * styled widget bolted on — the original embedded VonNeumannWidget wasn't
 * built to fit a narrow panel and rendered broken here. "Next Step" walks
 * through the exact six steps FETCH_EXECUTE_STEPS/the ordering activity
 * describe, highlighting the diagram part responsible for each and
 * updating real register/memory values as a genuine LDA/ADD/STA sequence
 * runs. */
export function CpuFetchExecuteSimulator({ showChineseSupport }: { showChineseSupport?: boolean } = {}) {
  const [state, setState] = useState<SimState>(INITIAL_STATE);

  // Falls back to the last instruction rather than ever being undefined —
  // belt-and-braces alongside the instructionIndex fix below, since a
  // widget crash here previously took the whole curriculum page down with
  // it, not just this one component.
  const currentInstruction = INSTRUCTIONS[state.instructionIndex] ?? INSTRUCTIONS[INSTRUCTIONS.length - 1];

  const handleNextStep = () => {
    if (state.finished) return;
    setState((prev) => {
      const instr = INSTRUCTIONS[prev.instructionIndex];
      const next = { ...prev, memory: [...prev.memory] };
      switch (prev.subStep) {
        case 0: // PC -> MAR
          next.mar = prev.pc;
          break;
        case 1: // memory[MAR] -> MDR
          next.mdr = prev.memory[prev.mar];
          break;
        case 2: // PC increments
          next.pc = prev.pc + 1;
          break;
        case 3: // MDR -> CIR
          next.cir = prev.mdr;
          break;
        case 4: // decode (no state change — the Decoder just works out what CIR means)
          break;
        case 5: { // execute
          if (instr.opcode === 'LDA') next.acc = next.memory[instr.operand];
          else if (instr.opcode === 'ADD') next.acc = prev.acc + next.memory[instr.operand];
          else if (instr.opcode === 'STA') next.memory[instr.operand] = prev.acc;
          break;
        }
      }
      const isLastSubStep = prev.subStep === 5;
      const isLastInstruction = prev.instructionIndex === INSTRUCTIONS.length - 1;
      next.subStep = isLastSubStep ? 0 : prev.subStep + 1;
      // Only advance instructionIndex if there's actually another
      // instruction to move to — advancing unconditionally on the final
      // step pushed it one past the end of INSTRUCTIONS, and every render
      // after that read INSTRUCTIONS[instructionIndex].opcode on
      // `undefined`, crashing the whole page.
      next.instructionIndex = isLastSubStep && !isLastInstruction ? prev.instructionIndex + 1 : prev.instructionIndex;
      next.finished = isLastSubStep && isLastInstruction;
      return next;
    });
  };

  const handleReset = () => setState(INITIAL_STATE);

  const activeId = state.finished ? null : STEP_ACTIVE_PART[state.subStep];
  const stepDescription = state.finished ? 'Program finished — every instruction has run.' : FETCH_EXECUTE_STEPS[state.subStep].text;
  const stepDescriptionZh = state.finished ? '程序已结束——每条指令都已执行完毕。' : FETCH_EXECUTE_STEPS_ZH[FETCH_EXECUTE_STEPS[state.subStep].id];

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <p className="text-xs text-slate-400 flex-1 min-w-[200px]">
          Running: <span className="font-mono text-slate-200">{currentInstruction.opcode} {currentInstruction.operand}</span>
          {' '}(instruction {Math.min(state.instructionIndex + 1, INSTRUCTIONS.length)} of {INSTRUCTIONS.length})
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 cursor-pointer"
            title="Reset the simulation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextStep}
            disabled={state.finished}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Next Step
          </button>
        </div>
      </div>

      <div className="bg-amber-950/20 border border-amber-800/50 rounded-lg px-3 py-2 mb-3">
        <p className="text-xs text-amber-200"><span className="font-bold">{state.finished ? '' : `Step ${state.subStep + 1}/6 — `}</span>{stepDescription}</p>
        {showChineseSupport && <p className="text-xs text-amber-200/70 mt-1">{stepDescriptionZh}</p>}
      </div>

      <CpuArchitectureDiagram
        activeId={activeId}
        values={{ pc: state.pc, mar: state.mar, mdr: state.mdr, cir: state.cir, acc: state.acc }}
        labelZhById={showChineseSupport ? CPU_COMPONENT_LABELS_ZH : undefined}
      />

      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 mt-3">
        {state.memory.map((val, i) => (
          <div key={i} className={`text-center text-[11px] font-mono rounded px-1 py-1.5 border ${i === state.mar ? 'bg-indigo-900/60 border-indigo-500 text-indigo-100' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
            [{i}] {val}
          </div>
        ))}
      </div>
    </div>
  );
}
