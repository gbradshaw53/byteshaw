/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Calendar as CalendarIcon, CheckCircle2, Circle, ExternalLink, Flame, Layers } from 'lucide-react';
import { YearPlannerData, SectionConfig } from '../../../../types';
import { getWeekCommencingDate, getWeekCommencingDateShort, getHalfTermBreakInfo, formatBreakDateRange } from './yearPlannerDateUtils';
import { getContinuousWeekNumber } from './yearPlannerWeekEvents';
import { getWeekTopics } from './yearPlannerUtils';

interface YearPlannerCardsViewProps {
  term?: { id: string; name: string; weeks: any[] };
  currentTerm?: { id: string; name: string; weeks: any[] };
  termIdx?: number;
  terms?: any[];
  data?: YearPlannerData;
  sections?: SectionConfig[];
  completedKeys?: string[];
  getTopicColorClasses?: (topic: string) => string;
  handleOpenSchemeOfWork?: (e: React.MouseEvent, topic: string) => void;
  toggleWeekDone?: (weekId: string) => void;
  currentYearGroup?: string;
}

export const YearPlannerCardsView: React.FC<YearPlannerCardsViewProps> = ({
  term,
  currentTerm,
  termIdx = 0,
  terms = [],
  data,
  sections = [],
  completedKeys = [],
  getTopicColorClasses = () => 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800',
  handleOpenSchemeOfWork = () => {},
  toggleWeekDone = () => {},
  currentYearGroup,
}) => {
  const activeTerm = term || currentTerm || { id: 'term-1', name: 'Term', weeks: [] };
  const weeks = activeTerm.weeks || [];

  // Same half-term break position/date logic as the Table and Matrix views
  // (see yearPlannerDateUtils.ts) — this view previously had no half-term
  // indication at all.
  const htInfo = data ? getHalfTermBreakInfo(activeTerm.id, data, sections) : null;
  const halfTermIndex = htInfo ? htInfo.diffWeeks - 1 : 4;

  // Group consecutive weeks by PRIMARY topic for clean Unit Cards layout — a
  // week can carry more than one topic, so each group also collects the full
  // union of topics across its weeks (topics) for the heading text, while
  // `topic` (the primary) still drives which weeks merge and the colour.
  const topicGroups = useMemo(() => {
    const groups: { topic: string; topics: string[]; weeks: { week: any; wIdx: number }[] }[] = [];
    weeks.forEach((w: any, wIdx: number) => {
      const topicName = w.topic || 'General Unit';
      const weekTopics = getWeekTopics(w).length > 0 ? getWeekTopics(w) : ['General Unit'];
      if (groups.length === 0 || groups[groups.length - 1].topic !== topicName) {
        groups.push({ topic: topicName, topics: weekTopics, weeks: [{ week: w, wIdx }] });
      } else {
        const group = groups[groups.length - 1];
        group.weeks.push({ week: w, wIdx });
        weekTopics.forEach(t => { if (!group.topics.includes(t)) group.topics.push(t); });
      }
    });
    return groups;
  }, [weeks]);

  if (weeks.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 italic">
        No cards scheduled for this term.
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left font-sans animate-fade-in">
      {topicGroups.map((group, gIdx) => (
        <div key={`card-group-${gIdx}-${group.topic}`} className="space-y-3">
          {/* Unit Header Card */}
          <div className="flex items-center justify-between p-3.5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl border border-indigo-500/30 shadow-md">
            <div className="flex items-center gap-2.5">
              <span className={`px-3.5 py-1 rounded-xl font-black text-xs border shadow-sm ${getTopicColorClasses(group.topic)}`}>
                <Layers className="w-3.5 h-3.5 inline mr-1" />
                <span>UNIT: {group.topics.join(' + ')}</span>
              </span>
              <span className="text-xs font-extrabold text-indigo-200/90">
                • {group.weeks.length} {group.weeks.length === 1 ? 'Week' : 'Weeks'}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => handleOpenSchemeOfWork(e, group.topic)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 border border-indigo-400/60 shadow-md hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>Open SOW</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Cards Grid under this Topic Unit */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {group.weeks.map(({ week, wIdx }) => {
              const isDone = completedKeys.includes(week.id);
              const weekDateStr = data ? getWeekCommencingDate(activeTerm.id, wIdx, data, sections) : 'w/c Date';
              const weekDateShort = data ? getWeekCommencingDateShort(activeTerm.id, wIdx, data, sections) : null;
              const globalWkNo = terms.length > 0 ? getContinuousWeekNumber(terms, termIdx, wIdx) : wIdx + 1;
              const isHalfTermSplit = wIdx === halfTermIndex && weeks.length > 5;

              return (
                <React.Fragment key={week.id}>
                <div
                  className={`rounded-2xl border p-4.5 transition-all shadow-md flex flex-col justify-between hover:border-indigo-400 hover:shadow-lg ${
                    isDone
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Card Header Bar */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-black text-xs border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5">
                        <span>Week {globalWkNo}</span>
                        {weekDateShort && (
                          <span className="font-bold text-indigo-400 dark:text-indigo-500">{weekDateShort}</span>
                        )}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleWeekDone(week.id)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                          isDone
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-100 hover:text-emerald-800'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5 text-slate-400" />}
                        <span>{isDone ? 'Done' : 'Mark'}</span>
                      </button>
                    </div>

                    {/* Date Pill */}
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md w-fit">
                      <CalendarIcon className="w-3 h-3 text-indigo-500" /> w/c {weekDateStr}
                    </div>

                    {/* Title */}
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                      {week.title}
                    </h4>

                    {/* Objectives */}
                    {week.objectives && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        🎯 {week.objectives}
                      </p>
                    )}

                    {/* Assessment */}
                    {week.assessment && (
                      <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 p-2 rounded-lg border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Assessment: {week.assessment}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Half-Term Break Card. Shows the break's real School
                    Settings dates (not derived from the surrounding cards'
                    "w/c" labels) so it can't be mistaken for starting on
                    the previous card's date. */}
                {isHalfTermSplit && (
                  <div className="col-span-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border-2 border-dashed border-sky-300 dark:border-sky-800">
                    <span>🏖️</span>
                    <span className="text-xs font-black text-sky-900 dark:text-sky-200">
                      HALF-TERM BREAK{htInfo ? `: ${formatBreakDateRange(htInfo.startDate, htInfo.endDate)}` : ''}
                    </span>
                  </div>
                )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
