/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { YearPlannerData, SectionConfig } from '../../../../types';
import { getWeekCommencingDate, getHalfTermBreakInfo, formatBreakDateRange } from './yearPlannerDateUtils';
import { getContinuousWeekNumber } from './yearPlannerWeekEvents';
import { getWeekTopics } from './yearPlannerUtils';

interface YearPlannerMatrixViewProps {
  terms: any[];
  data: YearPlannerData;
  sections: SectionConfig[];
  completedKeys?: string[];
  getTopicColorClasses?: (topic: string) => string;
  toggleWeekDone?: (weekId: string) => void;
  handleOpenSchemeOfWork?: (topic: string) => void;
  currentYearGroup?: string;
}

export const YearPlannerMatrixView: React.FC<YearPlannerMatrixViewProps> = ({
  terms,
  data,
  sections,
  completedKeys = [],
  getTopicColorClasses = () => 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800',
  toggleWeekDone = () => {},
  handleOpenSchemeOfWork,
  currentYearGroup,
}) => {
  return (
    <div className="space-y-8 font-sans text-left animate-fade-in">
      {terms.map((term, termIdx) => {
        const weeks = term.weeks || [];
        if (weeks.length === 0) return null;

        // Group consecutive weeks by PRIMARY topic for merged Row 2 Topic
        // Spans — a week can carry more than one topic, so each span also
        // collects the full union of topics across its weeks (topics) for
        // the label text, while `topic` (the primary) still drives which
        // weeks merge and the cell's colour.
        const topicSpans: { topic: string; topics: string[]; count: number; startIndex: number; weeks: any[] }[] = [];
        weeks.forEach((w: any, idx: number) => {
          const weekTopics = getWeekTopics(w).length > 0 ? getWeekTopics(w) : ['General Unit'];
          if (idx === 0 || weeks[idx - 1].topic !== w.topic) {
            topicSpans.push({
              topic: w.topic || 'General Unit',
              topics: weekTopics,
              count: 1,
              startIndex: idx,
              weeks: [w],
            });
          } else {
            const span = topicSpans[topicSpans.length - 1];
            span.count++;
            span.weeks.push(w);
            weekTopics.forEach(t => { if (!span.topics.includes(t)) span.topics.push(t); });
          }
        });

        const htInfo = getHalfTermBreakInfo(term.id, data, sections);
        const halfTermIndex = htInfo ? htInfo.diffWeeks - 1 : 4;
        return (
          <div key={`matrix-term-${term.id}`} className="space-y-2">
            {/* Term Title Banner */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 text-white rounded-xl shadow-md border border-slate-800">
              <h3 className="text-xs font-black uppercase tracking-wider text-indigo-300 flex items-center gap-2">
                <span>{term.name} Matrix Overview</span>
                <span className="text-[10.5px] font-bold text-slate-400">({weeks.length} Teaching Weeks)</span>
              </h3>
              <span className="text-[10.5px] font-bold text-slate-400">
                Click any topic cell to view Scheme of Work
              </span>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl shadow-lg">
              <table className="w-full text-center border-collapse text-xs min-w-[850px]">
                <thead>
                  {/* Row 1: Term Weeks Header (Blue Header Row) */}
                  <tr className="border-b border-slate-300 dark:border-slate-800 bg-[#305496] text-white">
                    <th className="py-2.5 px-3 border-r border-slate-300 dark:border-slate-800 font-black text-left w-36 uppercase sticky left-0 z-10 bg-[#305496]">
                      Term Weeks
                    </th>
                    {weeks.map((w: any, wIdx: number) => {
                      const globalWkNo = getContinuousWeekNumber(terms, termIdx, wIdx);
                      const isHalfTermSplit = wIdx === halfTermIndex && weeks.length > 5;
                      return (
                        <React.Fragment key={`wk-${w.id}`}>
                          <th className="py-2.5 px-2 border-r border-slate-300 dark:border-slate-800 font-black text-xs min-w-[54px]">
                            WK {globalWkNo < 10 ? `0${globalWkNo}` : globalWkNo}
                          </th>
                          {isHalfTermSplit && (
                            // Shows the break's real School Settings dates
                            // (not derived from the surrounding weeks' "w/c"
                            // labels) so it can't read as if the half-term
                            // starts on the previous week column's date.
                            <th
                              className="py-1.5 px-1 border-r border-slate-300 dark:border-slate-800 bg-sky-100/90 dark:bg-sky-950/50 text-sky-900 dark:text-sky-300 font-black text-[9px] min-w-[42px] max-w-[50px] uppercase"
                              title={htInfo ? `Half Term: ${formatBreakDateRange(htInfo.startDate, htInfo.endDate)}` : 'Half Term'}
                            >
                              <div>Half Term</div>
                              {htInfo && <div className="normal-case font-bold text-[8px] opacity-80">{formatBreakDateRange(htInfo.startDate, htInfo.endDate)}</div>}
                            </th>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tr>

                  {/* Row 2: Topic Unit (Green/Color Banner Spans) */}
                  <tr className="border-b border-slate-300 dark:border-slate-800">
                    <td className="py-2 px-3 border-r border-slate-300 dark:border-slate-800 bg-emerald-700 text-white font-black text-left text-[11px] uppercase sticky left-0 z-10 shadow-xs">
                      Topic Unit
                    </td>
                    {topicSpans.map((span, sIdx) => {
                      const containsHalfTerm = span.startIndex <= halfTermIndex && (span.startIndex + span.count) > halfTermIndex && weeks.length > 5;

                      if (!containsHalfTerm) {
                        return (
                          <td
                            key={`span-${sIdx}`}
                            colSpan={span.count}
                            onClick={() => handleOpenSchemeOfWork && handleOpenSchemeOfWork(span.topic)}
                            title={`Click to view Scheme of Work for ${span.topic}`}
                            className={`py-2 px-2 border-r border-slate-300 dark:border-slate-800 font-black text-xs truncate cursor-pointer hover:opacity-80 transition-all ${getTopicColorClasses(span.topic)}`}
                          >
                            {span.topics.join(" + ")}
                          </td>
                        );
                      }

                      // Handle span that crosses Half Term break
                      const leftCount = halfTermIndex + 1 - span.startIndex;
                      const rightCount = span.count - leftCount;

                      return (
                        <React.Fragment key={`span-split-${sIdx}`}>
                          {leftCount > 0 && (
                            <td
                              colSpan={leftCount}
                              onClick={() => handleOpenSchemeOfWork && handleOpenSchemeOfWork(span.topic)}
                              title={`Click to view Scheme of Work for ${span.topic}`}
                              className={`py-2 px-2 border-r border-slate-300 dark:border-slate-800 font-black text-xs truncate cursor-pointer hover:opacity-80 transition-all ${getTopicColorClasses(span.topic)}`}
                            >
                              {span.topics.join(" + ")}
                            </td>
                          )}
                          <td className="py-1 px-1 border-r border-slate-300 dark:border-slate-800 bg-sky-50/80 dark:bg-sky-950/30 text-sky-800 dark:text-sky-300 font-bold text-[9px] min-w-[42px] max-w-[50px]">
                            Break
                          </td>
                          {rightCount > 0 && (
                            <td
                              colSpan={rightCount}
                              onClick={() => handleOpenSchemeOfWork && handleOpenSchemeOfWork(span.topic)}
                              title={`Click to view Scheme of Work for ${span.topic}`}
                              className={`py-2 px-2 border-r border-slate-300 dark:border-slate-800 font-black text-xs truncate cursor-pointer hover:opacity-80 transition-all ${getTopicColorClasses(span.topic)}`}
                            >
                              {span.topics.join(" + ")}
                            </td>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tr>

                  {/* Row 3: Start Date (Orange Header Row) */}
                  <tr className="border-b border-slate-300 dark:border-slate-800">
                    <td className="py-2 px-3 border-r border-slate-300 dark:border-slate-800 bg-[#fce4d6] dark:bg-amber-950/80 text-[#c65911] dark:text-amber-200 font-black text-left text-[11px] uppercase sticky left-0 z-10 shadow-xs">
                      Start Date
                    </td>
                    {weeks.map((w: any, wIdx: number) => {
                      const dStr = getWeekCommencingDate(term.id, wIdx, data, sections);
                      const isHalfTermSplit = wIdx === halfTermIndex && weeks.length > 5;
                      return (
                        <React.Fragment key={`sd-${w.id}`}>
                          <td className="py-2 px-1.5 border-r border-slate-300 dark:border-slate-800 bg-[#fce4d6]/60 dark:bg-amber-950/40 text-[#c65911] dark:text-amber-300 font-bold text-[10.5px] whitespace-nowrap">
                            {dStr}
                          </td>
                          {isHalfTermSplit && (
                            <td
                              className="py-1 px-1 border-r border-slate-300 dark:border-slate-800 bg-sky-50/60 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 font-medium text-[8.5px] min-w-[42px] max-w-[50px]"
                              title={htInfo ? `Half Term: ${formatBreakDateRange(htInfo.startDate, htInfo.endDate)}` : undefined}
                            >
                              {htInfo ? formatBreakDateRange(htInfo.startDate, htInfo.endDate) : '1 Wk'}
                            </td>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tr>
                </thead>

                {/* Row 4: Lesson(s) / Main Focus */}
                <tbody className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  <tr>
                    <td className="py-3 px-3 border-r border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 font-black text-left text-[11px] uppercase sticky left-0 z-10 shadow-xs">
                      Lesson(s) / Main Focus
                    </td>
                    {weeks.map((w: any, wIdx: number) => {
                      const isDone = completedKeys.includes(w.id);
                      const isHalfTermSplit = wIdx === halfTermIndex && weeks.length > 5;

                      return (
                        <React.Fragment key={`lf-${w.id}`}>
                          <td
                            className={`py-3 px-2 border-r border-slate-300 dark:border-slate-800 align-top transition-all ${
                              isDone ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-white dark:bg-slate-900'
                            }`}
                          >
                            <div className="font-bold text-slate-900 dark:text-white text-xs leading-snug text-left">
                              {w.title}
                            </div>
                            {w.objectives && (
                              <div className="mt-1 text-[10.5px] text-slate-500 dark:text-slate-400 line-clamp-2 text-left">
                                {w.objectives}
                              </div>
                            )}
                          </td>
                          {isHalfTermSplit && (
                            <td className="py-2 px-1 border-r border-slate-300 dark:border-slate-800 bg-sky-50/40 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 italic text-[9px]">
                              Break
                            </td>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
};
