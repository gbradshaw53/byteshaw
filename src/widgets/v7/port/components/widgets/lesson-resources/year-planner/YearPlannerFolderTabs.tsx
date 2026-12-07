/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles } from 'lucide-react';
import { getTermContinuousWeekRange } from './yearPlannerWeekEvents';
import { getWeekTopics } from './yearPlannerUtils';

interface YearPlannerFolderTabsProps {
  terms: any[];
  selectedTermId: string;
  onSelectTerm: (termId: string) => void;
  yearTopicsList: any[];
}

export function YearPlannerFolderTabs({
  terms,
  selectedTermId,
  onSelectTerm,
  yearTopicsList,
}: YearPlannerFolderTabsProps) {
  return (
    <div className="relative font-sans text-left pt-2">
      {/* Straight Normal Folder Tabs Row */}
      <div className="flex items-end gap-2 overflow-x-auto pr-4 border-b border-indigo-500/40">
        {terms.map((term, tIdx) => {
          const isSelected = selectedTermId === term.id;
          const range = getTermContinuousWeekRange(terms, tIdx);

          // Extract topics allocated to this term
          const termTopicsSet = new Set<string>();
          (term.weeks || []).forEach((w: any) => {
            getWeekTopics(w).forEach(t => termTopicsSet.add(t));
          });
          const termTopics = Array.from(termTopicsSet);
          const topicsSummary = termTopics.length > 0
            ? termTopics.slice(0, 2).join(', ') + (termTopics.length > 2 ? '...' : '')
            : 'General Curriculum';

          return (
            <button
              key={term.id}
              type="button"
              onClick={() => onSelectTerm(term.id)}
              className={`group relative px-6 py-3.5 transition-all cursor-pointer text-left border-t-2 rounded-t-2xl shrink-0 ${
                isSelected
                  ? 'bg-white dark:bg-slate-900 border-indigo-600 dark:border-indigo-500 text-slate-900 dark:text-white z-10 shadow-lg ring-1 ring-indigo-500/30'
                  : 'bg-slate-100 dark:bg-slate-950/80 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className={`text-[11px] font-black uppercase tracking-wider ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300'}`}>
                  {range.label ? `Weeks ${range.label}` : `Term ${tIdx + 1}`}
                </span>
                {isSelected && (
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                )}
              </div>

              <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5 leading-snug">
                {term.name}
              </div>

              <div className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[200px]">
                {topicsSummary}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
