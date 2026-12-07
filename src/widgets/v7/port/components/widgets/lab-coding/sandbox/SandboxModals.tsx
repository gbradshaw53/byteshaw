/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { Lightbulb, X } from 'lucide-react';
import { Exercise } from '../../../../types';
import { highlight as prismHighlight, languages } from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

interface SandboxModalsProps {
  selectedExercise: Exercise;
  pendingInputs: { prompt: string; value: string }[] | null;
  setPendingInputs: (inputs: { prompt: string; value: string }[] | null) => void;
  showHint: boolean;
  setShowHint: (show: boolean) => void;
  showSolution: boolean;
  setShowSolution: (show: boolean) => void;
  executeCode: (vals: string[]) => void;
  language?: string;
}

export function SandboxModals({
  selectedExercise,
  pendingInputs,
  setPendingInputs,
  showHint,
  setShowHint,
  showSolution,
  setShowSolution,
  executeCode,
  language = 'python',
}: SandboxModalsProps) {
  return (
    <>
      {/* Input Prompts Modal */}
      {pendingInputs && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-fade-in" id="terminal-inputs-prompt-modal">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden text-slate-900 dark:text-slate-100 p-5 space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-600 block mb-1">User Input Prompt</span>
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 leading-snug">
                Your running code requested input values to execute:
              </h4>
            </div>

            <div className="space-y-3">
              {pendingInputs.map((input, idx) => (
                <div key={idx}>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {input.prompt}
                  </label>
                  <input
                    type="text"
                    value={input.value}
                    onChange={(e) => {
                      const copy = [...pendingInputs];
                      copy[idx].value = e.target.value;
                      setPendingInputs(copy);
                    }}
                    autoFocus={idx === 0}
                    className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-800 dark:text-white font-bold focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                    placeholder="Enter value..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && idx === pendingInputs.length - 1) {
                        const vals = pendingInputs.map(p => p.value);
                        setPendingInputs(null);
                        executeCode(vals);
                      }
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/40">
              <button
                type="button"
                onClick={() => setPendingInputs(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const vals = pendingInputs.map(p => p.value);
                  setPendingInputs(null);
                  executeCode(vals);
                }}
                className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition-all cursor-pointer shadow-md"
              >
                Submit Input
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Show Clue/Hint Alert Box Modal */}
      {showHint && selectedExercise.hint && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-fade-in" id="challenge-hint-clue-modal">
          <div className="bg-amber-50 dark:bg-[#1f1912] rounded-2xl max-w-md w-full shadow-2xl border border-amber-200 dark:border-[#382b1a] overflow-hidden p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-200/50">
                <Lightbulb className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-600 block mb-0.5">Stuck? Here is your Clue:</span>
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-amber-200">
                  {selectedExercise.title}
                </h4>
              </div>
            </div>

            <p className="text-xs md:text-sm text-amber-900 dark:text-amber-300 font-semibold leading-relaxed">
              {selectedExercise.hint}
            </p>

            <div className="flex items-center justify-end pt-3 border-t border-amber-200/40">
              <button
                type="button"
                onClick={() => setShowHint(false)}
                className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold px-5 py-2 rounded-xl text-xs transition-all cursor-pointer shadow-md"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Model Reference Solution reveal panel */}
      {showSolution && selectedExercise.solution && createPortal(
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-fade-in" id="challenge-solution-revealer-modal">
          <div className="bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-800 overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className={`text-[10px] font-black uppercase tracking-widest block mb-0.5 ${language === 'python' ? 'text-sky-400' : 'text-emerald-400'}`}>
                  Model Reference Solution ({language === 'python' ? 'Python' : 'Javascript'})
                </span>
                <h4 className="font-bold text-sm text-white">{selectedExercise.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowSolution(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
              Read it and work out how it works, then close this and write your own version. It can't be copied, and your teacher can see that you looked.
            </p>
            <pre onCopy={(e) => e.preventDefault()} onCut={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()} className="select-none bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs max-h-[350px] overflow-y-auto leading-relaxed text-slate-100">
              <code dangerouslySetInnerHTML={{
                __html: prismHighlight(
                  selectedExercise.solution,
                  language === 'python' ? languages.python : languages.javascript,
                  language
                )
              }} />
            </pre>

            <div className="flex items-center justify-end pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowSolution(false)}
                className={`text-white font-bold px-5 py-2 rounded-xl text-xs transition-all cursor-pointer shadow-md ${
                  language === 'python' 
                    ? 'bg-sky-600 hover:bg-sky-500' 
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                Close Solution
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
