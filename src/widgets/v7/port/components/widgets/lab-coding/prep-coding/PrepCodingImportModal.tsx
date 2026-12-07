/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FileJson, Upload, X, AlertTriangle, CheckCircle2, Download } from 'lucide-react';
import { parsePrepJson, PrepImport, PREP_JSON_TEMPLATE, downloadText } from './prepCodingJson';
import { DIFFICULTY } from './prepCodingTheme';

/** Paste or choose a JSON file of tasks, see what will come in, then add
 * them to the widget or replace what's there. */
export function PrepCodingImportModal({ onImport, onClose }: {
  onImport: (result: PrepImport, mode: 'append' | 'replace') => void;
  onClose: () => void;
}) {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'append' | 'replace'>('append');
  const fileRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo((): { ok: PrepImport } | { err: string } | null => {
    if (!text.trim()) return null;
    try { return { ok: parsePrepJson(text) }; } catch (e) { return { err: e instanceof Error ? e.message : String(e) }; }
  }, [text]);

  const readFile = (f: File | undefined) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setText(String(reader.result || ''));
    reader.readAsText(f);
  };

  return createPortal(
    <div className="fixed inset-0 z-[12000] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-3xl max-h-[88vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 bg-gradient-to-r from-sky-500 to-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5"><FileJson className="w-6 h-6" /><div><h3 className="font-black">Import tasks from JSON</h3><p className="text-xs opacity-90">Paste JSON or choose a .json file</p></div></div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-3 overflow-y-auto">
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"><Upload className="w-3.5 h-3.5" /> Choose .json file</button>
            <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => readFile(e.target.files?.[0])} />
            <button onClick={() => setText(PREP_JSON_TEMPLATE)} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">Load an example</button>
            <button onClick={() => downloadText('prep-coding-template.json', PREP_JSON_TEMPLATE)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"><Download className="w-3.5 h-3.5" /> Download template</button>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); readFile(e.dataTransfer.files?.[0]); }}
            placeholder='Paste JSON here, or drop a .json file. e.g. {"questions":[{"prompt":"Print hello","maxMarks":1}]}'
            className="w-full h-48 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-950 text-emerald-300 font-mono text-xs p-3"
          />
          <p className="text-[11px] text-slate-500">Each question needs a <code>prompt</code>; it can also have <code>title</code>, <code>difficulty</code> (easy/medium/hard), <code>starterCode</code>, <code>hint</code>, <code>markScheme</code>, <code>modelAnswer</code> and <code>maxMarks</code>.</p>

          {parsed && 'err' in parsed && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 text-xs font-semibold"><AlertTriangle className="w-4 h-4 shrink-0" />{parsed.err}</div>
          )}
          {parsed && 'ok' in parsed && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-black text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="w-4 h-4" /> {parsed.ok.questions.length} question{parsed.ok.questions.length === 1 ? '' : 's'} ready{parsed.ok.title ? ` from "${parsed.ok.title}"` : ''} · {parsed.ok.questions.filter((q) => q.modelAnswer).length} with model answers</div>
              {parsed.ok.warnings.map((w, i) => <p key={i} className="text-[11px] text-amber-700 dark:text-amber-300">⚠ {w}</p>)}
              <div className="grid sm:grid-cols-2 gap-2">
                {parsed.ok.questions.map((q, i) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2"><b className="truncate text-slate-800 dark:text-white">{i + 1}. {q.title || q.prompt.slice(0, 40)}</b><span className="shrink-0 text-slate-400">{q.maxMarks} mk</span></div>
                    {q.difficulty && <span className={`inline-block mt-1 px-1.5 rounded-md border text-[10px] font-bold ${DIFFICULTY[q.difficulty].pill}`}>{DIFFICULTY[q.difficulty].label}</span>}
                    <span className={`inline-block mt-1 ml-1 px-1.5 rounded-md border text-[10px] font-bold ${q.modelAnswer ? 'border-emerald-200 text-emerald-700 dark:border-emerald-900 dark:text-emerald-300' : 'border-slate-200 text-slate-400 dark:border-slate-700'}`}>{q.modelAnswer ? 'Model answer ✓' : 'No model answer'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300">
            <label className="flex items-center gap-1.5 cursor-pointer"><input type="radio" checked={mode === 'append'} onChange={() => setMode('append')} /> Add to my questions</label>
            <label className="flex items-center gap-1.5 cursor-pointer"><input type="radio" checked={mode === 'replace'} onChange={() => setMode('replace')} /> Replace all questions</label>
          </div>
          <button
            disabled={!parsed || !('ok' in parsed)}
            onClick={() => parsed && 'ok' in parsed && onImport(parsed.ok, mode)}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-black disabled:opacity-40 cursor-pointer"
          >Import</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
