/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowLeft, Check, Trophy } from 'lucide-react';
import { CurriculumBlock, ExerciseSet } from '../../../../types';

interface SandboxNavigationProps {
  block: CurriculumBlock;
  selectedSet: ExerciseSet;
  setSelectedSetId: (id: string | null) => void;
  selectedExerciseId: string | null;
  setSelectedExerciseId: (id: string | null) => void;
  completedExerciseIds: string[];
}

/** One header card for a topic: back to all topics, the topic name with
 *  this topic's progress, the step buttons, and the whole lab's progress. */
export function SandboxNavigation({
  block,
  selectedSet,
  setSelectedSetId,
  selectedExerciseId,
  setSelectedExerciseId,
  completedExerciseIds,
}: SandboxNavigationProps) {
  if (!selectedSet) return null;
  const steps = selectedSet.exercises || [];
  const doneHere = steps.filter((e) => completedExerciseIds.includes(e.id)).length;
  const allEx = (block.sandboxData?.exerciseSets || []).flatMap((s) => s.exercises || []);
  const doneAll = allEx.filter((e) => completedExerciseIds.includes(e.id)).length;
  const pctAll = allEx.length ? Math.round((doneAll / allEx.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setSelectedSetId(null)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All topics
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-base font-bold text-slate-900 dark:text-white truncate">{selectedSet.title}</div>
          <div className="text-xs text-slate-500">{doneHere} of {steps.length} step{steps.length === 1 ? '' : 's'} done in this topic</div>
        </div>
        {steps.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {steps.map((ex, i) => {
              const current = selectedExerciseId === ex.id;
              const done = completedExerciseIds.includes(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedExerciseId(ex.id)}
                  title={`${i + 1}. ${ex.title}`}
                  className={`shrink-0 w-9 h-9 rounded-xl text-sm font-bold flex items-center justify-center cursor-pointer transition-all hover:-translate-y-0.5 ${
                    current
                      ? 'lab-glow bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md'
                      : done
                        ? 'lab-pop bg-emerald-500 text-white hover:bg-emerald-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {done && !current ? <Check className="w-4 h-4" /> : i + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {allEx.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 shrink-0">Whole lab</span>
          <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="lab-stripes h-full rounded-full bg-cyan-500 transition-all duration-700 ease-out" style={{ width: `${pctAll}%` }} />
          </div>
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 shrink-0 inline-flex items-center gap-1">
            {pctAll === 100 && <Trophy className="w-3.5 h-3.5 text-amber-500" />}{doneAll}/{allEx.length} challenges
          </span>
        </div>
      )}
    </div>
  );
}
