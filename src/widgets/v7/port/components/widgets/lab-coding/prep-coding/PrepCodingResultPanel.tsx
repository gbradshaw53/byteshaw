/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Check, Clock, MessageSquareQuote, KeyRound, Eye } from 'lucide-react';
import { PrepCodingResult } from './usePrepCodingState';
import { PrepMarkdown } from './PrepMarkdown';

/** Under the editor: the AI's suggested mark (or "handed in"), the
 * teacher's own mark + comment once given, and the model answer if the
 * widget's settings allow it. */
export function PrepCodingResultPanel({ result, teacher, modelAnswer, canSeeAnswer, maxMarks }: {
  result?: PrepCodingResult;
  teacher?: { marks: number | null; comment: string; by?: string };
  modelAnswer?: string;
  canSeeAnswer: boolean;
  maxMarks: number;
}) {
  const [showAnswer, setShowAnswer] = useState(false);
  const full = !!result && !result.pending && result.marks >= result.max;
  return (
    <div className="space-y-2.5">
      {result?.pending && (
        <div className="flex items-start gap-3 p-3.5 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/30">
          <Clock className="w-5 h-5 shrink-0 text-sky-600" />
          <div className="text-sm text-sky-900 dark:text-sky-200"><b>Handed in.</b> Your teacher will mark this and leave feedback.</div>
        </div>
      )}
      {result && !result.pending && (
        <div className={`flex items-start gap-3 p-3.5 rounded-xl border ${full ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30' : 'border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/30'}`}>
          <div className={`shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center text-white shadow ${full ? 'bg-emerald-500' : 'bg-indigo-500'}`}>
            <span className="text-base font-bold leading-none">{result.marks}</span>
            <span className="text-[10px] opacity-80">/ {result.max}</span>
          </div>
          <div className="min-w-0">
            <p className={`flex items-center gap-1.5 text-sm font-semibold ${full ? 'text-emerald-800 dark:text-emerald-200' : 'text-indigo-900 dark:text-indigo-200'}`}>
              {full ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />} AI feedback
              <span className="text-xs font-normal opacity-70">· a suggested mark, your teacher has the final say</span>
            </p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{result.feedback}</p>
          </div>
        </div>
      )}
      {teacher && (teacher.comment || teacher.marks !== null) && (
        <div className="flex items-start gap-3 p-3.5 rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-950/30">
          <MessageSquareQuote className="w-5 h-5 shrink-0 text-violet-600" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-violet-900 dark:text-violet-200">
              {teacher.by || 'Your teacher'}{teacher.marks !== null ? ` · ${teacher.marks}/${maxMarks}` : ''}
            </p>
            {teacher.comment && <div className="mt-1 text-sm text-slate-700 dark:text-slate-200"><PrepMarkdown text={teacher.comment} /></div>}
          </div>
        </div>
      )}
      {canSeeAnswer && modelAnswer && (
        showAnswer ? (
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 overflow-hidden">
            <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200"><KeyRound className="w-3.5 h-3.5" /> Model answer: one way to solve it</div>
            <pre className="bg-slate-950 text-emerald-300 text-xs font-mono p-3 overflow-x-auto">{modelAnswer}</pre>
          </div>
        ) : (
          <button type="button" onClick={() => setShowAnswer(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"><Eye className="w-3.5 h-3.5" /> Show model answer</button>
        )
      )}
    </div>
  );
}
