/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Send, Sparkles, CheckCircle2, AlertTriangle, Play, X, Lock } from 'lucide-react';
import { PrepCodeView } from './PrepCodeView';

/** "Ready to submit?" before a student hands in a question (once only):
 *  shows the code being submitted and whether this version was tested,
 *  with a clear way back to run it first. */
export function PrepSubmitModal({ title, marks, code, tested, lastRunFailed, aiMarking, gradient, button, onRunFirst, onCancel, onConfirm }: {
  title: string;
  marks: number;
  code: string;
  tested: boolean;
  lastRunFailed: boolean;
  aiMarking: boolean;
  gradient: string;
  button: string;
  onRunFirst: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const status = !tested
    ? { icon: <AlertTriangle className="w-5 h-5 text-amber-500" />, cls: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-100', text: 'You haven’t run this version of your code yet. Run it first to check it works.' }
    : lastRunFailed
      ? { icon: <AlertTriangle className="w-5 h-5 text-rose-500" />, cls: 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/30 dark:border-rose-900 dark:text-rose-100', text: 'The last time you ran this code it had an error. Fix it before submitting if you can.' }
      : { icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />, cls: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-900 dark:text-emerald-100', text: 'You’ve tested this code and it ran without errors.' };

  return createPortal(
    <div className="fixed inset-0 z-[12000] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onCancel}>
      <div role="dialog" aria-modal="true" className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
        <div className={`h-1.5 bg-gradient-to-r ${gradient}`} />
        <div className="flex items-start gap-3 px-6 pt-5 pb-3">
          <div className={`shrink-0 w-11 h-11 rounded-2xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow`}>{aiMarking ? <Sparkles className="w-5 h-5" /> : <Send className="w-5 h-5" />}</div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Ready to submit?</h3>
            <p className="text-sm text-slate-500 truncate">{title} · {marks} mark{marks === 1 ? '' : 's'}</p>
          </div>
          <button type="button" onClick={onCancel} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" aria-label="Close"><X className="w-5 h-5" /></button>
        </div>

        <div className="px-6 pb-4 space-y-3 overflow-y-auto">
          <div className={`flex items-start gap-2.5 p-3 rounded-xl border text-sm ${status.cls}`}>{status.icon}<span>{status.text}</span></div>
          <PrepCodeView code={code} />
          <p className="flex items-center gap-1.5 text-xs text-slate-500"><Lock className="w-3.5 h-3.5" /> You can only submit each question <b>once</b>. After that your code can&rsquo;t be changed.</p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 px-6 py-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">Keep editing</button>
          {(!tested || lastRunFailed) && (
            <button type="button" onClick={onRunFirst} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-sm cursor-pointer"><Play className="w-4 h-4 fill-current" /> {tested ? 'Run again' : 'Run it first'}</button>
          )}
          <button type="button" onClick={onConfirm} autoFocus={tested && !lastRunFailed} className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-white text-sm font-bold shadow-sm cursor-pointer ${tested && !lastRunFailed ? button : 'bg-slate-500 hover:bg-slate-600'}`}>
            {aiMarking ? <Sparkles className="w-4 h-4" /> : <Send className="w-4 h-4" />} {tested && !lastRunFailed ? 'Submit' : 'Submit anyway'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
