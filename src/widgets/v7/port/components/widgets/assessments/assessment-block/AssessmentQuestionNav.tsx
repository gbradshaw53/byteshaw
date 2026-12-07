/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** One question at a time + Prev/Next arrows, instead of scrolling a long
 * vertical list of every question in the section — the question card
 * stays in the same place on screen; only its content swaps. Shared by
 * MCQ/Written (any tab with more than one same-shaped question card).
 * Local-only (not persisted) — same as every other UI-nav-only state in
 * this widget (e.g. which tab is active), see useAssessmentState.ts's own
 * PersistedAssessmentProgress for what IS worth persisting vs not. */
export function useQuestionNav(count: number) {
  const [index, setIndex] = useState(0);
  // Clamp if the question count ever shrinks under the current index
  // (e.g. a teacher regenerates with fewer questions while a student's
  // tab is still open) — never leaves the nav pointing past the end.
  useEffect(() => {
    if (index > count - 1) setIndex(Math.max(0, count - 1));
  }, [count, index]);
  return {
    index: Math.min(index, Math.max(0, count - 1)),
    setIndex,
    goPrev: () => setIndex((i) => Math.max(0, i - 1)),
    goNext: () => setIndex((i) => Math.min(count - 1, i + 1)),
  };
}

export type QuestionDotStatus = 'correct' | 'incorrect' | 'done' | 'todo';

interface AssessmentQuestionNavProps {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  dotStatus: (index: number) => QuestionDotStatus;
  themeMode?: 'light' | 'dark' | 'sepia';
}

const DOT_COLOR: Record<QuestionDotStatus, string> = {
  correct: 'bg-emerald-500',
  incorrect: 'bg-rose-500',
  done: 'bg-indigo-500',
  todo: 'bg-slate-300 dark:bg-slate-700',
};

export function AssessmentQuestionNav({ current, total, onPrev, onNext, onJump, dotStatus, themeMode = 'light' }: AssessmentQuestionNavProps) {
  if (total <= 1) return null;
  return (
    <div className={`flex items-center justify-between gap-3 p-2.5 rounded-2xl border ${
      themeMode === 'dark' ? 'bg-slate-900/60 border-slate-800' : themeMode === 'sepia' ? 'bg-[#f4e8cb] border-[#e1d0a5]' : 'bg-white border-slate-200 shadow-2xs'
    }`}>
      <button
        type="button"
        onClick={onPrev}
        disabled={current === 0}
        title="Previous question"
        className="shrink-0 p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed text-white cursor-pointer transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Question {current + 1} of {total}</span>
        <div className="flex items-center gap-1 flex-wrap justify-center max-w-full">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onJump(i)}
              title={`Go to question ${i + 1}`}
              className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${DOT_COLOR[dotStatus(i)]} ${i === current ? 'scale-150 ring-2 ring-offset-1 ring-indigo-400 dark:ring-offset-slate-900' : 'hover:scale-125'}`}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={current === total - 1}
        title="Next question"
        className="shrink-0 p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed text-white cursor-pointer transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
