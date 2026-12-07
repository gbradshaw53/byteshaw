/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Filter, Plus, Trash2, Layers, CalendarPlus } from 'lucide-react';
import { COLOR_PRESETS } from './YearPlannerTopicManager';
import { getContinuousWeekNumber } from './yearPlannerWeekEvents';
import { getWeekTopics } from './yearPlannerUtils';
import { YearPlannerWeekTopicPicker } from './YearPlannerWeekTopicPicker';

interface YearPlannerWeeksEditorProps {
  currentTerm: any;
  terms: any[];
  currentTermCalculatedWeeks: { teachingWeeks: number; calendarWeeks: number };
  filteredWeeksForEditing: any[];
  editingTopicFilter: string;
  setEditingTopicFilter: (filter: string) => void;
  yearTopicsList: any[];
  termAllocatedTopics?: string[];
  currentYearData: any;
  batchTopic: string;
  setBatchTopic: (topic: string) => void;
  batchStartWeek: number;
  setBatchStartWeek: (wk: number) => void;
  batchEndWeek: number;
  setBatchEndWeek: (wk: number) => void;
  sowTopics: string[];
  handleAddWeek: () => void;
  handleFillRemainingWeeks: () => void;
  handleApplyBatchTopic: () => void;
  handleUpdateWeek: (weekId: string, field: string, value: any) => void;
  handleToggleWeekTopic: (weekId: string, topicName: string) => void;
  handleMoveWeek: (idx: number, dir: 'up' | 'down') => void;
  handleDeleteWeek: (weekId: string) => void;
  handleUpdateTopicColor?: (topic: string, colorClass: string) => void;
}

export const YearPlannerWeeksEditor: React.FC<YearPlannerWeeksEditorProps> = ({
  currentTerm,
  terms,
  currentTermCalculatedWeeks,
  filteredWeeksForEditing,
  editingTopicFilter,
  setEditingTopicFilter,
  yearTopicsList,
  termAllocatedTopics = [],
  currentYearData,
  batchTopic,
  setBatchTopic,
  batchStartWeek,
  setBatchStartWeek,
  batchEndWeek,
  setBatchEndWeek,
  sowTopics,
  handleAddWeek,
  handleFillRemainingWeeks,
  handleApplyBatchTopic,
  handleUpdateWeek,
  handleToggleWeekTopic,
  handleMoveWeek,
  handleDeleteWeek,
  handleUpdateTopicColor,
}) => {
  if (!currentTerm) return null;

  // How many weeks this term is short of a full term as School Settings'
  // own configured dates define it — nothing else here nudges a teacher
  // toward that count, so a term left short (e.g. stopping right at the
  // half-term break) silently ends there in the Matrix view and printing
  // instead of continuing through to the term's real end date.
  const missingWeeksCount = Math.max(0, currentTermCalculatedWeeks.teachingWeeks - (currentTerm.weeks?.length || 0));

  // Extract topics allocated ONLY to the selected term — a week can be
  // assigned more than one topic, so this flattens every week's full topic
  // set rather than just each week's single primary one.
  const termSpecificTopics = Array.from(
    new Set((currentTerm.weeks || []).flatMap((w: any) => getWeekTopics(w)))
  ) as string[];

  const getBadgeColor = (topicName: string) => {
    if (currentYearData?.topicColors?.[topicName]) {
      return currentYearData.topicColors[topicName];
    }
    const matched = (yearTopicsList || []).find((t: any) => (typeof t === 'string' ? t === topicName : t.title === topicName));
    if (matched && typeof matched === 'object' && matched.color) {
      return matched.color;
    }
    return COLOR_PRESETS[0].value;
  };

  const getTopicTitleString = (tObj: any) => typeof tObj === 'string' ? tObj : tObj.title;

  return (
    <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800 font-sans text-left">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 flex-wrap">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2 flex-wrap">
          <span>Editing Weeks for {currentTerm.name}</span>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-extrabold border border-indigo-200 dark:border-indigo-900">
            {currentTermCalculatedWeeks.teachingWeeks} teaching weeks ({currentTermCalculatedWeeks.calendarWeeks} calendar weeks from dates)
          </span>
        </h3>
        <div className="flex items-center gap-2 shrink-0">
          {missingWeeksCount > 0 && (
            <button
              type="button"
              onClick={handleFillRemainingWeeks}
              title="Add the remaining weeks so this term runs through to its real end date, not just up to wherever data entry stopped"
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
            >
              <CalendarPlus className="w-3.5 h-3.5" /> Fill to Full Term (+{missingWeeksCount})
            </button>
          )}
          <button
            type="button"
            onClick={handleAddWeek}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add Week
          </button>
        </div>
      </div>

      {/* 1. Assign Topic to Multiple Weeks (Batch Assign Banner) */}
      <div className="bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/60 p-3.5 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="text-xs font-black text-indigo-950 dark:text-indigo-200">Assign Topic across Weeks:</span>
          <select
            value={batchTopic}
            onChange={(e) => setBatchTopic(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Topic...</option>
            {yearTopicsList.map(top => {
              const name = getTopicTitleString(top);
              return <option key={name} value={name}>{name}</option>;
            })}
            {yearTopicsList.length === 0 && sowTopics.map(top => (
              <option key={top} value={top}>{top}</option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
            <span>Weeks</span>
            <select
              value={batchStartWeek}
              onChange={(e) => setBatchStartWeek(Number(e.target.value))}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-bold"
            >
              {currentTerm.weeks.map((w: any, wIdx: number) => (
                <option key={w.id} value={w.weekNumber}>
                  Wk {getContinuousWeekNumber(terms, terms.findIndex(t => t.id === currentTerm.id), wIdx)}
                </option>
              ))}
            </select>
            <span>to</span>
            <select
              value={batchEndWeek}
              onChange={(e) => setBatchEndWeek(Number(e.target.value))}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-bold"
            >
              {currentTerm.weeks.map((w: any, wIdx: number) => (
                <option key={w.id} value={w.weekNumber}>
                  Wk {getContinuousWeekNumber(terms, terms.findIndex(t => t.id === currentTerm.id), wIdx)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleApplyBatchTopic}
          disabled={!batchTopic}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black disabled:opacity-40 cursor-pointer transition-all shadow-sm shrink-0"
        >
          Apply Topic Span
        </button>
      </div>

      {/* 2. Topic Category Buttons & Colour/Style Editor (NO "ALL" Button) */}
      <div className="space-y-3 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-indigo-500" />
            Topic Category Buttons ({termSpecificTopics.length}):
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            Click category to filter • Use colour dots to edit style
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {termSpecificTopics.length === 0 ? (
            <span className="text-xs italic text-slate-400">No topics assigned to weeks in this term yet.</span>
          ) : (
            termSpecificTopics.map(top => {
              const topicWeekCount = currentTerm.weeks.filter((w: any) => getWeekTopics(w).includes(top)).length;
              const isSelected = editingTopicFilter === top;
              const badgeColor = getBadgeColor(top);

              return (
                <div
                  key={top}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black transition-all duration-200 hover:scale-105 active:scale-95 ${
                    isSelected 
                      ? 'ring-2 ring-indigo-500 scale-105 shadow-md ' + badgeColor 
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:dark:border-slate-500'
                  }`}
                >
                  {/* Click topic name to filter */}
                  <button
                    type="button"
                    onClick={() => setEditingTopicFilter(isSelected ? 'ALL' : top)}
                    className="cursor-pointer hover:underline text-left"
                    title="Click to filter weeks by this category"
                  >
                    {top} ({topicWeekCount})
                  </button>

                  {/* Direct Colour & Style Picker Dots right on the Category Button */}
                  <div className="flex items-center gap-1 ml-1 pl-1.5 border-l border-slate-300 dark:border-slate-700">
                    {COLOR_PRESETS.map(p => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (handleUpdateTopicColor) {
                            handleUpdateTopicColor(top, p.value);
                          }
                        }}
                        title={`Change ${top} category style to ${p.label}`}
                        className={`w-3 h-3 rounded-full transition-all cursor-pointer ${p.dot} ${
                          badgeColor === p.value ? 'ring-2 ring-indigo-600 scale-125 z-10' : 'opacity-50 hover:opacity-100 hover:scale-110'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
          Showing {filteredWeeksForEditing.length} of {currentTerm.weeks.length} weeks
        </div>
      </div>

      {/* 3. Weekly Schedule List */}
      <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
        {filteredWeeksForEditing.map((week, idx) => {
          const currentTermIdx = terms.findIndex(t => t.id === currentTerm.id);
          const wIdxInTerm = currentTerm.weeks.findIndex((w: any) => w.id === week.id);
          const globalWkNo = getContinuousWeekNumber(terms, currentTermIdx, wIdxInTerm >= 0 ? wIdxInTerm : idx);

          return (
            <div 
              key={week.id}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-3 hover:border-indigo-400 transition-all shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-extrabold text-xs">
                    Week {globalWkNo} (Term Wk {week.weekNumber})
                  </span>
                  {/* Compact glance summary — the full editable list lives in the
                      topic picker below, so this only needs to say "what" not "all of it". */}
                  {getWeekTopics(week).length === 0 ? (
                    <span className="px-2.5 py-1 rounded-lg font-bold text-xs border bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700">
                      Unassigned
                    </span>
                  ) : (
                    <>
                      <span className={`px-2.5 py-1 rounded-lg font-bold text-xs border ${getBadgeColor(getWeekTopics(week)[0])}`}>
                        {getWeekTopics(week)[0]}
                      </span>
                      {getWeekTopics(week).length > 1 && (
                        <span className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold">
                          +{getWeekTopics(week).length - 1} more
                        </span>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMoveWeek(wIdxInTerm >= 0 ? wIdxInTerm : idx, 'up')}
                    disabled={(wIdxInTerm >= 0 ? wIdxInTerm : idx) === 0}
                    className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-20 cursor-pointer text-xs font-bold"
                    title="Move week up"
                  >
                    ▲ Up
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveWeek(wIdxInTerm >= 0 ? wIdxInTerm : idx, 'down')}
                    disabled={(wIdxInTerm >= 0 ? wIdxInTerm : idx) === currentTerm.weeks.length - 1}
                    className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-20 cursor-pointer text-xs font-bold"
                    title="Move week down"
                  >
                    ▼ Down
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteWeek(week.id)}
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer text-xs font-bold"
                    title="Delete week"
                  >
                    <Trash2 className="w-3.5 h-3.5 inline" /> Delete
                  </button>
                </div>
              </div>

              {/* Title & Topic Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Lesson(s) / Main Focus</label>
                  <input
                    type="text"
                    value={week.title}
                    onChange={(e) => handleUpdateWeek(week.id, 'title', e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    Assigned Topic(s) Lessons
                  </label>
                  <YearPlannerWeekTopicPicker
                    week={week}
                    yearTopicsList={yearTopicsList}
                    getBadgeColor={getBadgeColor}
                    handleToggleWeekTopic={handleToggleWeekTopic}
                  />
                </div>
              </div>

              {/* Objectives & Assessment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Learning Objectives</label>
                  <textarea
                    rows={2}
                    value={week.objectives || ''}
                    onChange={(e) => handleUpdateWeek(week.id, 'objectives', e.target.value)}
                    placeholder="Enter core learning outcomes..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Assessment / Checkpoint (Optional)</label>
                  <input
                    type="text"
                    value={week.assessment || ''}
                    onChange={(e) => handleUpdateWeek(week.id, 'assessment', e.target.value)}
                    placeholder="e.g. End of Unit Quiz / Coding Task..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
