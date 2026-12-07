/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Undo2, Loader2, ChevronDown, Minus, Plus, Clock, MessageSquareText, ClipboardCheck } from 'lucide-react';
import { PrepCodingQuestion } from '../../../../typesPrepCoding';
import { AutoGrowTextarea } from '../../assessments/assessment-block/AutoGrowTextarea';
import { PrepCodeView } from './PrepCodeView';
import { PrepMarkdown } from './PrepMarkdown';

export interface PrepAiMark {
  question: string;
  answer: string;
  marks: number;
  max: number;
  feedback: string;
  at: string;
  /** Handed in with AI marking off (no AI mark). */
  pending?: boolean;
}

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** One question in Review submissions: the task (folded away), the
 *  student's code properly formatted, the AI's suggestion, and the
 *  teacher's own mark + comment. */
export function PrepReviewQuestionCard({ q, index, mark, allocated, onAllocate, comment, onComment, onUnsubmit, unsubmitting, busy }: {
  q: PrepCodingQuestion;
  index: number;
  mark?: PrepAiMark;
  allocated: number;
  onAllocate: (n: number) => void;
  comment: string;
  onComment: (s: string) => void;
  onUnsubmit: () => void;
  unsubmitting: boolean;
  busy: boolean;
}) {
  const [showTask, setShowTask] = useState(false);
  const [showScheme, setShowScheme] = useState(false);
  const full = allocated >= q.maxMarks;
  const set = (n: number) => onAllocate(Math.max(0, Math.min(q.maxMarks, n)));
  const status = !mark
    ? { text: 'Not submitted', cls: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400' }
    : mark.pending
      ? { text: 'Handed in', cls: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300' }
      : { text: `AI ${mark.marks}/${mark.max}`, cls: mark.marks >= mark.max ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : mark.marks === 0 ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <header className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80">
        <span className="shrink-0 w-8 h-8 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold flex items-center justify-center">{index + 1}</span>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{q.title || `Question ${index + 1}`}</h4>
          <button type="button" onClick={() => setShowTask((v) => !v)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer">
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showTask ? 'rotate-180' : ''}`} /> {showTask ? 'Hide task' : 'Show task'}
          </button>
          {q.markScheme && (
            <button type="button" onClick={() => setShowScheme((v) => !v)} className="ml-3 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer">
              <ClipboardCheck className="w-3.5 h-3.5" /> {showScheme ? 'Hide mark scheme' : 'Mark scheme'}
            </button>
          )}
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${status.cls}`}>{status.text}</span>
        <div className={`flex items-center rounded-xl border ${full ? 'border-emerald-300 dark:border-emerald-800' : 'border-slate-200 dark:border-slate-700'} bg-white dark:bg-slate-950 overflow-hidden`} title="Your mark">
          <button type="button" onClick={() => set(allocated - 1)} className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" aria-label="One mark less"><Minus className="w-3.5 h-3.5" /></button>
          <input
            type="number" min={0} max={q.maxMarks} value={allocated}
            onChange={(e) => { const v = parseInt(e.target.value, 10); set(isNaN(v) ? 0 : v); }}
            className={`w-10 text-center text-sm font-bold bg-transparent outline-none ${full ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}
          />
          <span className="pr-1 text-xs font-semibold text-slate-400">/ {q.maxMarks}</span>
          <button type="button" onClick={() => set(allocated + 1)} className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" aria-label="One mark more"><Plus className="w-3.5 h-3.5" /></button>
        </div>
      </header>

      <div className="p-4 space-y-3">
        {showTask && <div className="text-sm text-slate-700 dark:text-slate-200 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"><PrepMarkdown text={q.prompt} /></div>}
        {showScheme && q.markScheme && <div className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">{q.markScheme}</div>}

        {!mark ? (
          <p className="py-6 text-center text-sm text-slate-400 italic rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">Not submitted yet.</p>
        ) : (
          <>
            <PrepCodeView code={mark.answer} />
            {mark.pending ? (
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">Handed in for you to mark (AI marking is off).</p>
            ) : (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 text-sm">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-indigo-500" />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold text-indigo-900 dark:text-indigo-200">AI suggested {mark.marks}/{mark.max}</span>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5">{mark.feedback}</p>
                </div>
                {allocated !== mark.marks && <button type="button" onClick={() => set(mark.marks)} className="shrink-0 px-2 py-1 rounded-md text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 cursor-pointer">Use {mark.marks}</button>}
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400"><Clock className="w-3 h-3" /> Submitted {when(mark.at)}</span>
              <button type="button" onClick={onUnsubmit} disabled={busy} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 disabled:opacity-50 text-[11px] font-bold cursor-pointer" title="Let the student edit and submit this question again">
                {unsubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Undo2 className="w-3 h-3" />} Unsubmit: let them redo it
              </button>
            </div>
          </>
        )}

        <div className="flex items-start gap-2">
          <MessageSquareText className="w-4 h-4 shrink-0 mt-2 text-violet-500" />
          <AutoGrowTextarea
            value={comment}
            onChange={(e) => onComment(e.target.value)}
            rows={1}
            placeholder="Your feedback on this question (the student sees it; Markdown works)…"
            className="w-full rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50/30 dark:bg-slate-950 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
          />
        </div>
      </div>
    </section>
  );
}
