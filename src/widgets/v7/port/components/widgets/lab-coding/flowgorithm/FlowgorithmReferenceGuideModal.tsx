/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { X, BookOpen, Sigma } from 'lucide-react';

interface FlowgorithmReferenceGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SYMBOLS: { label: string; color: string; desc: string }[] = [
  { label: 'Start / End', color: 'bg-emerald-500', desc: 'Marks where the subroutine begins and finishes running.' },
  { label: 'Declare', color: 'bg-purple-500', desc: 'Creates a new variable of a given type (Integer, Real, String, Boolean) before it is used.' },
  { label: 'Assign', color: 'bg-blue-500', desc: 'Stores the result of an expression into an existing variable, e.g. total = total + 1.' },
  { label: 'Input', color: 'bg-teal-500', desc: 'Pauses the program and asks the user to type a value into a variable.' },
  { label: 'Output', color: 'bg-sky-500', desc: 'Prints a message or the value of an expression to the console.' },
  { label: 'If Branch', color: 'bg-amber-400', desc: 'Splits the flow into two paths (Then / Else) depending on whether a condition is true.' },
  { label: 'While Loop', color: 'bg-amber-500', desc: 'Repeats a block of steps for as long as a condition stays true — condition checked first.' },
  { label: 'For Loop', color: 'bg-orange-500', desc: 'Repeats a block of steps a set number of times, counting a variable up (or down) automatically.' },
  { label: 'Sub Call', color: 'bg-indigo-500', desc: 'Runs another subroutine/function, optionally passing it parameters and collecting a return value.' },
];

const OPERATORS: { group: string; ops: { sym: string; desc: string }[] }[] = [
  { group: 'Arithmetic', ops: [
    { sym: '+  -  *  /', desc: 'Add, subtract, multiply, divide' },
    { sym: 'MOD', desc: 'Remainder after division, e.g. 7 MOD 2 = 1' },
  ]},
  { group: 'Comparison', ops: [
    { sym: '=', desc: 'Equal to' },
    { sym: '<>', desc: 'Not equal to' },
    { sym: '<   >   <=   >=', desc: 'Less than, greater than, less/greater-or-equal' },
  ]},
  { group: 'Logical', ops: [
    { sym: 'AND  /  OR', desc: 'Combine two conditions — both true / either true' },
    { sym: 'NOT', desc: 'Flips a true/false condition' },
  ]},
  { group: 'Text', ops: [
    { sym: '&', desc: 'Joins ("concatenates") text together, e.g. "Score: " & total' },
  ]},
];

export const FlowgorithmReferenceGuideModal: React.FC<FlowgorithmReferenceGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return createPortal(
    // z-[100010]: matches the app's own convention for portal-rendered
    // dialogs that must always be visible/clickable above everything else
    // on the page (ModalsStack.tsx, the export modals, etc. all use
    // 100000+) — plain z-50 could end up visually buried behind other
    // layered widget UI on a busy curriculum page.
    <div className="fixed inset-0 z-[100010] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-3xl max-h-[85vh] shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 shrink-0">
          <h3 className="text-base font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" /> Reference Guide
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-6 text-xs">
          {/* SYMBOL GUIDE */}
          <section className="space-y-2">
            <h4 className="font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-sm">
              <BookOpen className="w-4 h-4 text-indigo-500" /> Symbol Guidelines
            </h4>
            <div className="grid sm:grid-cols-2 gap-2">
              {SYMBOLS.map((s) => (
                <div key={s.label} className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
                  <span className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${s.color}`} />
                  <div>
                    <div className="font-bold text-slate-700 dark:text-slate-200">{s.label}</div>
                    <div className="text-slate-500 dark:text-slate-400 text-[11px] leading-snug">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* OPERATOR REFERENCE */}
          <section className="space-y-2">
            <h4 className="font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-sm">
              <Sigma className="w-4 h-4 text-indigo-500" /> Operator Reference
            </h4>
            <div className="space-y-2.5">
              {OPERATORS.map((group) => (
                <div key={group.group}>
                  <div className="text-[10px] font-black uppercase text-slate-400 mb-1">{group.group}</div>
                  <div className="space-y-1">
                    {group.ops.map((op) => (
                      <div key={op.sym} className="flex items-center gap-3 text-[11px]">
                        <code className="shrink-0 px-2 py-0.5 bg-slate-900 text-emerald-300 dark:bg-slate-950 rounded font-mono font-bold min-w-[110px] text-center">{op.sym}</code>
                        <span className="text-slate-500 dark:text-slate-400">{op.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
};
