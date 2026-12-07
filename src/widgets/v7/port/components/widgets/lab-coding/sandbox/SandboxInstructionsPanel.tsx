/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Maximize2, Target, Bot } from 'lucide-react';
import { Exercise, ExerciseSet } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';

interface SandboxInstructionsPanelProps {
  selectedExercise: Exercise;
  selectedExerciseIndex: number;
  selectedSet: ExerciseSet;
  activeTab: 'instructions' | 'guide';
  setActiveTab: (tab: 'instructions' | 'guide') => void;
  setIsTheoryZoomed: (zoomed: boolean) => void;
  setIsByteOpen: (open: boolean) => void;
}

/** The left-hand card: the step's title, then its Task or the Theory
 *  behind it (if the teacher wrote one), plus Ask Byte for help. */
export function SandboxInstructionsPanel({
  selectedExercise,
  selectedExerciseIndex,
  selectedSet,
  activeTab,
  setActiveTab,
  setIsTheoryZoomed,
  setIsByteOpen,
}: SandboxInstructionsPanelProps) {
  const hasGuide = !!selectedExercise.guideContent;
  const showingGuide = hasGuide && activeTab === 'guide';
  const tab = (on: boolean) => `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${on ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`;

  return (
    <div className="instructions-card-bg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="flex items-start gap-3 px-5 pt-4 pb-3">
        <span className="shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white text-sm font-bold flex items-center justify-center shadow">{selectedExerciseIndex + 1}</span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-snug">{selectedExercise.title}</h3>
          <p className="text-xs text-slate-500">Step {selectedExerciseIndex + 1} of {selectedSet?.exercises?.length || 1}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-5 pb-3 border-b border-slate-100 dark:border-slate-800">
        {hasGuide && (
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button type="button" onClick={() => setActiveTab('instructions')} className={tab(!showingGuide)}><Target className="w-3.5 h-3.5" /> Task</button>
            <button type="button" onClick={() => setActiveTab('guide')} className={tab(showingGuide)}><BookOpen className="w-3.5 h-3.5" /> Theory</button>
          </div>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          {showingGuide && (
            <button type="button" onClick={() => setIsTheoryZoomed(true)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Open the theory full screen">
              <Maximize2 className="w-3.5 h-3.5" /> Expand
            </button>
          )}
          <button type="button" onClick={() => setIsByteOpen(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40 hover:bg-violet-100 dark:hover:bg-violet-900/40 cursor-pointer" title="Ask Byte, the AI helper, for a clue">
            <Bot className="w-3.5 h-3.5" /> Ask Byte
          </button>
        </div>
      </div>

      <div className="px-5 py-4 text-slate-800 dark:text-slate-200">
        <div className="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed">
          <RichTextRenderer content={showingGuide ? selectedExercise.guideContent! : selectedExercise.instructions} />
        </div>
        {showingGuide && selectedExercise.guideImages && selectedExercise.guideImages.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
            {selectedExercise.guideImages.map((imgUrl, idx) => (
              <div key={idx} className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
                <img src={imgUrl} alt="Step illustration" referrerPolicy="no-referrer" className="max-h-28 object-contain rounded-lg" />
              </div>
            ))}
          </div>
        )}
        {showingGuide && (
          <button type="button" onClick={() => setActiveTab('instructions')} className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 cursor-pointer">
            <Target className="w-3.5 h-3.5" /> Got it, show me the task
          </button>
        )}
      </div>
    </div>
  );
}
