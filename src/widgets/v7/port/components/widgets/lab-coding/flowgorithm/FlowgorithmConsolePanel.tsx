/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Eye, Code, Layers, Terminal } from 'lucide-react';
import { InterpreterState, StackFrame } from './evaluator';
import { ActiveTabType } from './types';

export interface FlowgorithmConsolePanelProps {
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
  interpreter: InterpreterState;
  pseudocodeLines: string[];
  consoleHistory: Array<{ type: 'output' | 'input-prompt' | 'error' | 'info'; text: string }>;
  clearConsole: () => void;
  inputVal: string;
  setInputVal: (val: string) => void;
  handleInputSubmit: (e: React.FormEvent) => void;
}

// The tab bar + tab content only — no outer card/height chrome, so the
// exact same live tabs can be shown either docked in the sidebar
// (FlowgorithmTerminal.tsx) or in the floating, draggable/resizable
// window (FlowgorithmFloatingConsole.tsx) without duplicating this markup.
export const FlowgorithmConsolePanel: React.FC<FlowgorithmConsolePanelProps> = ({
  activeTab,
  setActiveTab,
  interpreter,
  pseudocodeLines,
  consoleHistory,
  clearConsole,
  inputVal,
  setInputVal,
  handleInputSubmit,
}) => {
  const currentVariables = interpreter.callStack[interpreter.callStack.length - 1]?.variables || {};

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3 flex-wrap shrink-0">
        <button
          onClick={() => setActiveTab('output')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'output'
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/45 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Console Output</span>
        </button>

        <button
          onClick={() => setActiveTab('watch')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'watch'
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/45 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Variables ({Object.keys(currentVariables).length})</span>
        </button>

        <button
          onClick={() => setActiveTab('pseudocode')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'pseudocode'
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/45 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Pseudocode</span>
        </button>

        <button
          onClick={() => setActiveTab('console')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'console'
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/45 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Call Stack ({interpreter.callStack.length})</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 min-h-0">
        {activeTab === 'output' && (
          <div className="h-full flex flex-col">
            <div className="flex items-center justify-end mb-2 shrink-0">
              <button
                onClick={clearConsole}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 font-bold text-[10px] rounded-lg transition-colors cursor-pointer border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700"
              >
                Clear Console
              </button>
            </div>
            <div className="flex-1 bg-slate-950 border border-slate-900 text-slate-100 rounded-2xl p-4 shadow-inner flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto space-y-2 font-mono text-sm pr-1 select-text">
                {consoleHistory.length === 0 ? (
                  <div className="text-slate-600 italic">No console output yet. Click Run or Step to start program.</div>
                ) : (
                  consoleHistory.map((line, idx) => (
                    <div
                      key={idx}
                      className={`leading-relaxed ${
                        line.type === 'error'
                          ? 'text-red-400 font-bold'
                          : line.type === 'input-prompt'
                          ? 'text-teal-400 font-bold animate-pulse'
                          : line.type === 'info'
                          ? 'text-slate-500'
                          : 'text-white'
                      }`}
                    >
                      {line.text}
                    </div>
                  ))
                )}
              </div>

              {interpreter.status === 'waiting_input' && (
                <form onSubmit={handleInputSubmit} className="mt-2.5 flex gap-2 border-t border-slate-800 pt-2 shrink-0">
                  <input
                    type="text"
                    required
                    placeholder="Type value here..."
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 bg-teal-500 hover:bg-teal-600 text-slate-900 font-extrabold text-xs rounded-lg cursor-pointer"
                  >
                    Submit
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {activeTab === 'watch' && (
          <div className="space-y-2">
            {Object.keys(currentVariables).length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs italic">
                No declared variables in memory. Add a Declare block!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(currentVariables).map(([name, val]: [string, any]) => (
                  <div key={name} className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center justify-between shadow-xs">
                    <div>
                      <strong className="text-xs font-mono font-bold text-slate-800 block">{name}</strong>
                      <span className="text-[10px] text-slate-400 uppercase">{typeof val.value === 'number' ? (Number.isInteger(val.value) ? 'Integer' : 'Real') : typeof val.value === 'boolean' ? 'Boolean' : 'String'}</span>
                    </div>
                    <span className="font-mono font-black text-sm text-indigo-600 bg-white border border-slate-200 px-2.5 py-1 rounded-xl shadow-inner">
                      {val.isArray ? `[Array: ${val.arrayData?.length || 0}]` : String(val.value)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'pseudocode' && (
          <div className="bg-slate-950 text-slate-200 p-4 rounded-2xl font-mono text-xs space-y-1.5 h-full overflow-y-auto">
            {pseudocodeLines.length === 0 ? (
              <span className="text-slate-600 italic">No instructions generated yet.</span>
            ) : (
              pseudocodeLines.map((line, idx) => (
                // flex (not two inline spans) so a long line wraps under
                // its OWN text column, indented to match — inline spans
                // wrapped back to the container's left edge, underneath
                // the line number instead of lining up with the text.
                <div key={idx} className="flex items-start gap-3 leading-relaxed">
                  <span className="text-slate-600 select-none shrink-0 text-right w-4">{idx + 1}</span>
                  <span className={`whitespace-pre-wrap break-words ${line.includes('Function') || line.includes('While') || line.includes('If') ? 'text-purple-400 font-bold' : 'text-slate-200'}`}>
                    {line}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'console' && (
          <div className="space-y-2">
            {interpreter.callStack.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs italic">Call stack empty.</div>
            ) : (
              interpreter.callStack.map((frame: StackFrame, idx: number) => (
                <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center justify-between text-xs">
                  <div>
                    <strong className="font-bold text-slate-800">Frame #{idx}: {frame.subroutineName}</strong>
                    <span className="text-[10px] text-slate-400 block">Local memory variables: {Object.keys(frame.variables).length}</span>
                  </div>
                  <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg border border-indigo-200">
                    Path depth: {frame.blockPath.length}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
