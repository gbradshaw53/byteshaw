/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Eraser, CornerDownLeft } from 'lucide-react';
import { RunLine } from './usePrepPythonRun';

/** The output box under the editor: what the program printed, what the
 *  student typed for input(), and any error explained in plain English.
 *  When the program asks for input, a box appears to type the answer. */
export function PrepRunConsole({ lines, running, waitingPrompt, onInput, onClear }: {
  lines: RunLine[];
  running: boolean;
  waitingPrompt: string | null;
  onInput: (v: string) => void;
  onClear: () => void;
}) {
  const [typed, setTyped] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [lines, waitingPrompt]);
  useEffect(() => { if (waitingPrompt !== null) inputRef.current?.focus({ preventScroll: true }); }, [waitingPrompt]);

  const colour = (k: RunLine['kind']) => (k === 'err' ? 'text-rose-300' : k === 'in' ? 'text-cyan-300' : k === 'info' ? 'text-slate-500' : 'text-slate-100');
  const empty = lines.length === 0 && waitingPrompt === null;

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400"><Terminal className="w-3.5 h-3.5" /> Output{running && <span className="ml-1 inline-flex items-center gap-1 text-emerald-400"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> running</span>}</span>
        {!empty && !running && <button type="button" onClick={onClear} className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-white cursor-pointer"><Eraser className="w-3.5 h-3.5" /> Clear</button>}
      </div>
      <div className="max-h-64 min-h-[5.5rem] overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words">
        {empty ? <span className="text-slate-600">Press <b className="text-slate-400">Run</b> to test your code. Nothing is marked until you submit.</span>
          : lines.map((l, i) => <span key={i} className={colour(l.kind)}>{l.text}</span>)}
        {waitingPrompt !== null && (
          <form className="mt-2 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); onInput(typed); setTyped(''); }}>
            <span className="text-cyan-400">›</span>
            <input ref={inputRef} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type your answer and press Enter" className="flex-1 bg-slate-900 border border-cyan-800 rounded-md px-2 py-1 text-cyan-200 outline-none focus:border-cyan-500" />
            <button type="submit" className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-semibold cursor-pointer"><CornerDownLeft className="w-3.5 h-3.5" /> Enter</button>
          </form>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
