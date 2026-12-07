// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of YearPlannerEditor.tsx (which was over the project's
// 500-line convention) — the "Weekly Planning" tab: the Year
// Group/Term selector bar, the term topics banner with its three AI
// action buttons, and the YearPlannerWeeksEditor itself.

import React from 'react';
import { Sparkles } from 'lucide-react';
import { YearPlannerWeeksEditor } from './YearPlannerWeeksEditor';
import { getTermContinuousWeekRange } from './yearPlannerWeekEvents';
import { YearPlannerWeek } from '../../../../types';

interface YearPlannerWeeklyPlanningTabProps {
  yearGroupKeys: string[];
  selectedYearKey: string;
  setSelectedYearKey: (key: string) => void;
  schoolYearGroupConfigs: any[];
  currentYearData: any;
  terms: any[];
  selectedTermId: string;
  setSelectedTermId: (id: string) => void;
  currentTerm: any;
  termAllocatedTopics: string[];
  setIsAiTopicsOpen: (v: boolean) => void;
  setIsAiWeeksOpen: (v: boolean) => void;
  setIsAiSuggestOpen: (v: boolean) => void;
  currentTermCalculatedWeeks: { calendarWeeks: number; teachingWeeks: number };
  filteredWeeksForEditing: any[];
  editingTopicFilter: string;
  setEditingTopicFilter: (filter: string) => void;
  yearTopicsList: any[];
  batchTopic: string;
  setBatchTopic: (v: string) => void;
  batchStartWeek: string;
  setBatchStartWeek: (v: string) => void;
  batchEndWeek: string;
  setBatchEndWeek: (v: string) => void;
  sowTopics: string[];
  handleAddWeek: () => void;
  handleFillRemainingWeeks: () => void;
  handleApplyBatchTopic: () => void;
  handleUpdateWeek: (weekId: string, field: keyof YearPlannerWeek, value: any) => void;
  handleToggleWeekTopic: (weekId: string, topic: string) => void;
  handleMoveWeek: (index: number, direction: 'up' | 'down') => void;
  handleDeleteWeek: (weekId: string) => void;
  handleUpdateTopicColor: (topic: string, color: string) => void;
}

export function YearPlannerWeeklyPlanningTab({
  yearGroupKeys, selectedYearKey, setSelectedYearKey, schoolYearGroupConfigs, currentYearData, terms,
  selectedTermId, setSelectedTermId, currentTerm, termAllocatedTopics,
  setIsAiTopicsOpen, setIsAiWeeksOpen, setIsAiSuggestOpen,
  currentTermCalculatedWeeks, filteredWeeksForEditing, editingTopicFilter, setEditingTopicFilter, yearTopicsList,
  batchTopic, setBatchTopic, batchStartWeek, setBatchStartWeek, batchEndWeek, setBatchEndWeek, sowTopics,
  handleAddWeek, handleFillRemainingWeeks, handleApplyBatchTopic, handleUpdateWeek, handleToggleWeekTopic,
  handleMoveWeek, handleDeleteWeek, handleUpdateTopicColor,
}: YearPlannerWeeklyPlanningTabProps) {
  return (
    <div className="space-y-5 animate-fade-in">
      {/* Year Group & Term Selector Bar */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-500">Year Group:</span>
          {yearGroupKeys.map(ygKey => {
            const isSelected = selectedYearKey === ygKey;
            return (
              <button
                key={ygKey}
                type="button"
                onClick={() => setSelectedYearKey(ygKey)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {schoolYearGroupConfigs.find(y => String(y.key) === ygKey)?.shortName || `Y${ygKey}`}
              </button>
            );
          })}
        </div>

        {currentYearData && (
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-500">Selected Term:</span>
            {currentYearData.terms.map((t: any, tIdx: number) => {
              const range = getTermContinuousWeekRange(terms, tIdx);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTermId(t.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    selectedTermId === t.id
                      ? 'bg-sky-600 text-white shadow-sm scale-105'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t.name} {range.label ? `(${range.label})` : ''}
                </button>
              );
            })}
          </div>
        )}

        {/* Term Topics Banner */}
        {currentTerm && (
          <div className="p-3.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                Topics allocated in <span className="font-black text-indigo-600 dark:text-indigo-400">{currentTerm.name}</span>:
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {termAllocatedTopics.length === 0 ? (
                <span className="text-xs italic text-slate-500">No topics allocated yet. Assign topics in the week editor below.</span>
              ) : (
                termAllocatedTopics.map(top => (
                  <span key={top} className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 text-xs font-black border border-indigo-200 dark:border-indigo-800 shadow-xs">
                    {top}
                  </span>
                ))
              )}
            </div>
          </div>
        )}

        {currentTerm && (
          <div className="flex justify-end gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsAiTopicsOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-extrabold shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95"
              title="Let AI suggest a set of topics for this subject and year group"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Suggest Topics</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAiWeeksOpen(true)}
              disabled={currentTerm.weeks.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-extrabold shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
              title="Given a topic and how many weeks it spans, let AI plan what to cover each week"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Plan Weeks for a Topic</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAiSuggestOpen(true)}
              disabled={currentTerm.weeks.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-xl text-xs font-extrabold shadow-sm transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
              title="Let AI suggest topics AND a full week-by-week plan together for this term, in one go"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Suggest Topics & Weekly Plan (Full Term)</span>
            </button>
          </div>
        )}
      </div>

      <YearPlannerWeeksEditor
        currentTerm={currentTerm}
        terms={terms}
        currentTermCalculatedWeeks={currentTermCalculatedWeeks}
        filteredWeeksForEditing={filteredWeeksForEditing}
        editingTopicFilter={editingTopicFilter}
        setEditingTopicFilter={setEditingTopicFilter}
        yearTopicsList={yearTopicsList}
        termAllocatedTopics={termAllocatedTopics}
        currentYearData={currentYearData}
        batchTopic={batchTopic}
        setBatchTopic={setBatchTopic}
        batchStartWeek={batchStartWeek}
        setBatchStartWeek={setBatchStartWeek}
        batchEndWeek={batchEndWeek}
        setBatchEndWeek={setBatchEndWeek}
        sowTopics={sowTopics}
        handleAddWeek={handleAddWeek}
        handleFillRemainingWeeks={handleFillRemainingWeeks}
        handleApplyBatchTopic={handleApplyBatchTopic}
        handleUpdateWeek={handleUpdateWeek}
        handleToggleWeekTopic={handleToggleWeekTopic}
        handleMoveWeek={handleMoveWeek}
        handleDeleteWeek={handleDeleteWeek}
        handleUpdateTopicColor={handleUpdateTopicColor}
      />
    </div>
  );
}
