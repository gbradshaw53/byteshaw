/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Minus, Check, X, BookOpen } from 'lucide-react';
import { getWeekTopics } from './yearPlannerUtils';

interface YearPlannerWeekTopicPickerProps {
  week: any;
  yearTopicsList: any[];
  getBadgeColor: (topicName: string) => string;
  handleToggleWeekTopic: (weekId: string, topicName: string, action?: 'add' | 'remove' | 'removeIndex', index?: number) => void;
}

const getTopicTitleString = (t: any) => typeof t === 'string' ? t : t.title;

export function YearPlannerWeekTopicPicker({ 
  week, 
  yearTopicsList, 
  getBadgeColor, 
  handleToggleWeekTopic 
}: YearPlannerWeekTopicPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const assigned = getWeekTopics(week);

  // Count occurrences of each topic in this week
  const topicCounts: Record<string, number> = {};
  assigned.forEach(name => {
    topicCounts[name] = (topicCounts[name] || 0) + 1;
  });

  return (
    <div className="relative">
      {/* Assigned Badges with Lesson Numbers when multi-lesson */}
      <div className="flex flex-wrap items-center gap-1.5">
        {assigned.map((name, idx) => {
          const totalOfThisTopic = topicCounts[name] || 1;
          const isMultiLesson = assigned.length > 1;
          
          return (
            <span 
              key={`${name}-${idx}`} 
              className={`flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-lg font-bold text-[11px] border ${getBadgeColor(name)}`}
            >
              <span>{isMultiLesson ? `L${idx + 1}: ${name}` : name}</span>
              <button
                type="button"
                onClick={() => handleToggleWeekTopic(week.id, name, 'removeIndex', idx)}
                title={`Remove Lesson ${idx + 1} (${name}) from this week`}
                className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          );
        })}

        <button
          type="button"
          onClick={() => setIsOpen(o => !o)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-[11px] font-bold text-slate-600 dark:text-slate-400 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer transition-colors"
        >
          <Plus className="w-3 h-3" /> {assigned.length === 0 ? 'Assign Topic' : 'Add Lesson'}
        </button>
      </div>

      {isOpen && (
        <>
          {/* Transparent full-screen backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute z-50 mt-1.5 left-0 w-72 max-h-64 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-2 space-y-1 text-left">
            <div className="px-2 py-1 border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Assign Topics / Lessons</span>
              <span className="text-[9px] text-indigo-500 font-bold">Multiple = L1 & L2</span>
            </div>

            {yearTopicsList.length === 0 ? (
              <div className="px-2 py-2 text-[11px] italic text-slate-400">
                No topics defined yet — add one in Topic Manager.
              </div>
            ) : (
              yearTopicsList.map(t => {
                const name = getTopicTitleString(t);
                const count = topicCounts[name] || 0;

                return (
                  <div
                    key={name}
                    className={`flex items-center justify-between p-1.5 rounded-lg transition-colors ${
                      count > 0 
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200' 
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => handleToggleWeekTopic(week.id, name, count > 0 ? 'remove' : 'add')}
                        className="flex items-center gap-2 text-xs font-semibold truncate cursor-pointer text-left flex-1"
                      >
                        <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          count > 0 ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 dark:border-slate-600'
                        }`}>
                          {count > 0 && <Check className="w-3 h-3 text-white" />}
                        </span>
                        <span className="truncate">{name}</span>
                      </button>
                    </div>

                    {/* Lesson Counter controls */}
                    <div className="flex items-center gap-1 shrink-0">
                      {count > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-200 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200">
                          {count} {count === 1 ? 'lesson' : 'lessons'}
                        </span>
                      )}

                      {count > 0 && (
                        <button
                          type="button"
                          onClick={() => handleToggleWeekTopic(week.id, name, 'remove')}
                          title={`Remove 1 lesson of ${name}`}
                          className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950/50 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleWeekTopic(week.id, name, 'add')}
                        title={`Add another lesson of ${name} to this week`}
                        className="p-1 rounded hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-500 hover:text-indigo-600 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
