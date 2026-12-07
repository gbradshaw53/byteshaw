/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Info } from 'lucide-react';
import { CurriculumBlock, HaskellWorkbenchData } from '../../../types';
import { HASKELL_ACTIVITIES } from './haskell-workbench/haskellActivities';
import { useHaskellWorkbenchState } from './haskell-workbench/useHaskellWorkbenchState';
import { HaskellWorkbenchConcept } from './haskell-workbench/HaskellWorkbenchConcept';
import { HaskellWorkbenchEditor } from './haskell-workbench/HaskellWorkbenchEditor';

interface HaskellWorkbenchBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  themeMode?: 'light' | 'dark' | 'sepia';
}

/** A five-step interactive Haskell workbench for A-Level functional
 * programming: pure functions, type signatures, pattern matching &
 * recursion, higher-order functions, and list construction/deconstruction.
 * A live in-browser interpreter (haskellEngine.ts) runs the student's own
 * code against illustrative sample expressions ("Run") and graded tests
 * ("Check"), gating the Next Activity button once all checks pass. Same
 * "shared widget shell, individual student work" split as OO Class
 * Designer / Program Structure — only the title/instructions here are
 * shared block data; each student's own code and progress live in their
 * own browser (see haskellActivities.ts's storageKey), with a summary
 * synced to their Student Profile in Markbook whenever they pass an
 * activity's checks. */
export function HaskellWorkbenchBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock, themeMode = 'dark' }: HaskellWorkbenchBlockProps) {
  const data: HaskellWorkbenchData = block.haskellWorkbenchData || {};
  const persist = (updates: Partial<HaskellWorkbenchData>) => {
    onUpdateBlock({ ...block, haskellWorkbenchData: { ...data, ...updates } });
  };
  const title = data.title || block.title || 'The Haskell Workbench';

  const {
    activity, currentIndex, totalActivities,
    code, setCode, status, consoleLines,
    completed, maxUnlocked,
    runCode, checkAnswer, resetToStarter,
    goToActivity, goPrev, goNext, canGoNext, isLastComplete,
  } = useHaskellWorkbenchState({ blockId: block.id, title });

  return (
    <div className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-violet-600 to-fuchsia-700 text-white p-4 flex flex-wrap items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0 font-serif text-lg font-bold">{'λ'}</div>
        <div className="min-w-0">
          <span className="text-sm font-bold block truncate">{title}</span>
          <span className="text-[11px] text-white/70">A-Level Computer Science {'·'} Functional Programming</span>
        </div>

        <nav className="ml-auto flex items-center gap-1.5" aria-label="Activity progress">
          {HASKELL_ACTIVITIES.map((a, i) => {
            const isDone = !!completed[i];
            const isCurrent = i === currentIndex;
            const locked = i > maxUnlocked;
            return (
              <React.Fragment key={a.label}>
                {i > 0 && <div className="w-3 h-px bg-white/30" />}
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => goToActivity(i)}
                  title={`${a.label} (Activity ${i + 1})`}
                  className={`w-6.5 h-6.5 min-w-[26px] min-h-[26px] rounded-full text-[11px] font-black flex items-center justify-center border transition-colors ${
                    isCurrent ? 'bg-white text-violet-700 border-white' :
                    isDone ? 'bg-emerald-400/90 text-emerald-950 border-emerald-300' :
                    locked ? 'bg-white/10 border-white/20 text-white/40 cursor-not-allowed' :
                    'bg-white/10 border-white/30 text-white hover:bg-white/20 cursor-pointer'
                  }`}
                >
                  {isDone && !isCurrent ? '✓' : i + 1}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {isTeacherMode && isEditingSettings && (
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Widget Title</label>
            <input
              type="text"
              value={data.title || ''}
              onChange={(e) => persist({ title: e.target.value })}
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Instructions shown above the workbench</label>
            <textarea
              value={data.instructions || ''}
              onChange={(e) => persist({ instructions: e.target.value })}
              rows={2}
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-900 dark:text-white resize-y"
            />
          </div>
          <p className="text-[10px] text-slate-400">Each student's own code and progress through the 5 activities is kept in their own browser, not saved here — this panel only controls the title/instructions shown to everyone. A short progress summary is shared to their Student Profile in Markbook whenever they pass an activity's checks.</p>
        </div>
      )}

      <div className="p-4 space-y-4">
        {data.instructions && (
          <div className="flex items-start gap-2 bg-violet-50/60 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900/50 rounded-xl p-3">
            <Info className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
            <p className="text-xs text-violet-900 dark:text-violet-200 leading-relaxed">{data.instructions}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <HaskellWorkbenchConcept activity={activity} activityIndex={currentIndex} totalActivities={totalActivities} />
          <HaskellWorkbenchEditor
            activity={activity}
            code={code}
            onChangeCode={setCode}
            status={status}
            consoleLines={consoleLines}
            onRun={runCode}
            onCheck={checkAnswer}
            onReset={resetToStarter}
            themeMode={themeMode}
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 px-4 py-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-violet-400 hover:text-violet-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {'←'} Previous Activity
          </button>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
            {isLastComplete ? 'All five activities complete — nice work!' : `Step ${currentIndex + 1} of ${totalActivities}`}
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={!canGoNext}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next Activity {'→'}
          </button>
        </div>
      </div>
    </div>
  );
}
