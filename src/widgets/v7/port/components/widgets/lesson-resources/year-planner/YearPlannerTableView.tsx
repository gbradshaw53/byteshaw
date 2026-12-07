// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, ExternalLink, Flame, Layers, Calendar, ChevronDown } from 'lucide-react';
import { YearPlannerData, SectionConfig } from '../../../../types';
import { getWeekCommencingDate, getWeekCommencingDateShort, getHalfTermBreakInfo, formatBreakDateRange } from './yearPlannerDateUtils';
import { getContinuousWeekNumber, getEventsForWeek, formatEventDateShort } from './yearPlannerWeekEvents';
import { getWeekTopics } from './yearPlannerUtils';

interface YearPlannerTableViewProps {
  term: { id: string; name: string; weeks: any[] };
  termIdx: number;
  terms: any[];
  data: YearPlannerData;
  sections: SectionConfig[];
  completedKeys: string[];
  isTeacherMode: boolean;
  onUpdateBlock?: (updatedBlock: any) => void;
  getTopicColorClasses: (topic: string) => string;
  handleOpenSchemeOfWork: (e: React.MouseEvent, topic: string) => void;
  handleUpdateWeekTitle: (weekId: string, title: string) => void;
  toggleWeekDone: (weekId: string) => void;
  currentYearGroup?: string;
}

export const YearPlannerTableView: React.FC<YearPlannerTableViewProps> = ({
  term,
  termIdx,
  terms,
  data,
  sections,
  completedKeys,
  isTeacherMode,
  onUpdateBlock,
  getTopicColorClasses,
  handleOpenSchemeOfWork,
  handleUpdateWeekTitle,
  toggleWeekDone,
  currentYearGroup,
}) => {
  // Group consecutive weeks by PRIMARY topic so topic names don't repeat
  // unnecessarily on every row — a week can carry more than one topic, so
  // each group also collects the full union of topics across its weeks
  // (topics) for the heading text, while `topic` (the primary) still drives
  // which weeks merge together and the header's colour.
  const topicGroups = useMemo(() => {
    const groups: { topic: string; topics: string[]; weeks: { week: any; wIdx: number }[] }[] = [];
    (term.weeks || []).forEach((w: any, wIdx: number) => {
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
  }, [term.weeks]);

  const htInfo = getHalfTermBreakInfo(term.id, data, sections);
  const halfTermIndex = htInfo ? htInfo.diffWeeks - 1 : 4;

  // A unit's weeks can carry more than one topic — each with its own separate
  // Scheme of Work. Rather than always jumping straight to the PRIMARY topic's
  // SOW (leaving the second/third topic's document unreachable from here),
  // track which group's picker menu is open so multi-topic units can offer a
  // choice instead of silently defaulting to just one.
  const [openPickerGroup, setOpenPickerGroup] = useState<number | null>(null);

  return (
    <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl font-sans text-left">
      <table className="w-full text-left border-collapse min-w-[720px]">
        <thead>
          <tr className="border-b-2 border-indigo-500/30 text-xs uppercase tracking-wider text-indigo-300 font-black bg-slate-950 text-white shadow-xs">
            <th className="py-3.5 px-4 w-28">DATE</th>
            <th className="py-3.5 px-4 w-24 text-center">WEEK</th>
            <th className="py-3.5 px-4">LESSON FOCUS & OBJECTIVES</th>
            <th className="py-3.5 px-4 w-64">HOLIDAYS & KEY DATES</th>
            <th className="py-3.5 px-4 w-28 text-center">STATUS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
          {topicGroups.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-slate-400 dark:text-slate-500 italic">
                No weeks scheduled for this term.
              </td>
            </tr>
          ) : (
            topicGroups.map((group, gIdx) => (
              <React.Fragment key={`group-${gIdx}-${group.topic}`}>
                {/* Vibrant Unit Header Banner (Topic displayed ONCE per unit block) */}
                <tr className="bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950 border-y-2 border-indigo-500/40 text-white shadow-md">
                  <td colSpan={5} className="py-3 px-4">
                    {/* items-start + shrink-0 on the button side (rather than
                        flex-wrap on this whole row): when a unit covers
                        several topics, the pill text below can wrap onto
                        its own extra line(s) without dragging "View Scheme
                        of Work" down onto a new, left-aligned line with it
                        — the button stays pinned top-right regardless. */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3 min-w-0">
                        <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-xl font-black text-xs border shadow-sm ${getTopicColorClasses(group.topic)}`}>
                          <Layers className="w-3.5 h-3.5" />
                          <span>UNIT: {group.topics.join(' + ')}</span>
                        </span>
                        <span className="text-xs font-extrabold text-indigo-200/90">
                          • {group.weeks.length} {group.weeks.length === 1 ? 'Week' : 'Weeks'}
                        </span>
                      </div>

                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            if (group.topics.length > 1) {
                              e.preventDefault();
                              setOpenPickerGroup(openPickerGroup === gIdx ? null : gIdx);
                              return;
                            }
                            handleOpenSchemeOfWork(e, group.topic);
                          }}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 border border-indigo-400/60 shadow-md hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <span>View Scheme of Work</span>
                          {group.topics.length > 1 ? <ChevronDown className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                        </button>

                        {/* Unit spans more than one topic — each has its own SOW,
                            so let the user pick which one to open instead of
                            always jumping to just the primary topic's. */}
                        {group.topics.length > 1 && openPickerGroup === gIdx && (
                          <div className="absolute right-0 top-full mt-1.5 z-20 w-56 rounded-xl bg-slate-900 border border-indigo-500/40 shadow-2xl overflow-hidden">
                            {group.topics.map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={(e) => {
                                  setOpenPickerGroup(null);
                                  handleOpenSchemeOfWork(e, t);
                                }}
                                className="w-full text-left px-3.5 py-2 text-xs font-bold text-indigo-100 hover:bg-indigo-600/40 transition-colors cursor-pointer flex items-center justify-between gap-2"
                              >
                                <span className="truncate">{t}</span>
                                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>

                {/* Week Rows under this Topic */}
                {group.weeks.map(({ week, wIdx }) => {
                  const isDone = completedKeys.includes(week.id);
                  const weekDateStr = getWeekCommencingDate(term.id, wIdx, data, sections);
                  const weekDateShort = getWeekCommencingDateShort(term.id, wIdx, data, sections);
                  const globalWkNo = getContinuousWeekNumber(terms, termIdx, wIdx);
                  const activeYearGroup = currentYearGroup || data?.sectionName || data?.yearGroup || sections?.find(s => s.id === data?.sectionId)?.title;
                  const evtInfo = getEventsForWeek(term.id, wIdx, weekDateStr, data, sections, undefined, activeYearGroup);
                  const isHalfTermSplit = wIdx === halfTermIndex && (term.weeks || []).length > 5;

                  return (
                    <React.Fragment key={week.id}>
                      <tr
                        className={`transition-colors ${
                          // Event-type highlighting (INSET/holiday/exam) is
                          // light-mode only — the week already gets its own
                          // colour-coded badge in the Holidays & Events
                          // column, so tinting the entire row on top of that
                          // in dark mode just made the whole row glow rather
                          // than drawing attention to the actual event.
                          evtInfo.isInset
                            ? 'bg-amber-50/70 dark:bg-transparent'
                            : evtInfo.isHalfTerm || evtInfo.isHoliday
                            ? 'bg-sky-50/70 dark:bg-transparent'
                            : evtInfo.isExam
                            ? 'bg-rose-50/70 dark:bg-transparent'
                            : isDone
                            ? 'bg-emerald-50/60 dark:bg-transparent'
                            // Same reasoning as the event-type tints above —
                            // a full-row glow on hover across every column
                            // in dark mode reads as noise rather than a
                            // useful hover cue, so dark mode skips it.
                            : 'hover:bg-slate-50 dark:hover:bg-transparent'
                        }`}
                      >
                        {/* DATE */}
                        <td className="py-3.5 px-4 align-top font-black text-slate-800 dark:text-slate-200 text-xs whitespace-nowrap">
                          w/c {weekDateShort}
                        </td>

                        {/* WEEK */}
                        <td className="py-3.5 px-4 align-top text-center font-black">
                          <span className="inline-block px-2.5 py-1 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 text-white font-black text-xs shadow-xs">
                            WK {globalWkNo < 10 ? `0${globalWkNo}` : globalWkNo}
                          </span>
                        </td>

                        {/* LESSON FOCUS & OBJECTIVES */}
                        <td className="py-3.5 px-4 align-top space-y-1">
                          {isTeacherMode && onUpdateBlock ? (
                            <input
                              type="text"
                              value={week.title}
                              onChange={(e) => handleUpdateWeekTitle(week.id, e.target.value)}
                              className="w-full font-black text-slate-900 dark:text-white text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500"
                              title="Edit lesson title"
                            />
                          ) : (
                            <div className="font-extrabold text-slate-900 dark:text-white text-sm leading-snug">
                              {week.title}
                            </div>
                          )}

                          {week.objectives && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {week.objectives}
                            </p>
                          )}

                          {week.assessment && (
                            <div className="pt-0.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                              <Flame className="w-3.5 h-3.5 text-amber-500" /> Assessment: {week.assessment}
                            </div>
                          )}
                        </td>

                        {/* HOLIDAYS & KEY DATES — badges wrap side-by-side
                            instead of stacking one-per-line, so a week with
                            several events (exeat + parents' meeting + exam
                            start, say) doesn't blow its row out to 3-4x the
                            height of every other row in the term. */}
                        <td className="py-3.5 px-4 align-top">
                          {evtInfo.eventTitles.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                            {evtInfo.eventTitles.map((t, tIdx) => {
                              const evtDateShort = formatEventDateShort(evtInfo.eventEntries[tIdx]?.date || '');
                              return (
                              <div
                                key={`evt-badge-${tIdx}`}
                                className={`text-[10.5px] font-extrabold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 max-w-full ${
                                  evtInfo.isInset
                                    ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                                    : evtInfo.isHalfTerm || evtInfo.isHoliday
                                    ? 'bg-sky-100 dark:bg-sky-950/70 text-sky-900 dark:text-sky-300 border-sky-300 dark:border-sky-800'
                                    : evtInfo.isExam
                                    ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-900 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                                    : 'bg-purple-100 dark:bg-purple-950/70 text-purple-900 dark:text-purple-300 border-purple-300 dark:border-purple-800'
                                }`}
                              >
                                <Calendar className="w-3 h-3 shrink-0" />
                                <span className="break-words">{t}</span>
                                {evtDateShort && <span className="opacity-70 font-mono">{evtDateShort}</span>}
                              </div>
                              );
                            })}
                            </div>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-600 text-xs font-bold">-</span>
                          )}
                        </td>

                        {/* STATUS / PROGRESS */}
                        <td className="py-3.5 px-4 align-top text-center">
                          <button
                            type="button"
                            onClick={() => toggleWeekDone(week.id)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isDone
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950 hover:text-emerald-700 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {isDone ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                                <span>Done</span>
                              </>
                            ) : (
                              <>
                                <Circle className="w-3.5 h-3.5 text-slate-400" />
                                <span>Mark</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Half-Term Break Separator Row. Shows the break's
                          real School Settings dates (not derived from the
                          surrounding weeks' "w/c" labels) so it can't be
                          mistaken for starting on the previous row's date —
                          that ambiguity is exactly what made a correctly
                          computed last-teaching-week date (e.g. "w/c 19 Oct")
                          read as if IT were the half-term start, when the
                          break itself actually begins the following Monday. */}
                      {isHalfTermSplit && (
                        <tr className="bg-sky-50/90 dark:bg-transparent border-y-2 border-sky-300 dark:border-slate-800">
                          <td colSpan={5} className="py-2.5 px-4 text-center">
                            <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-900 dark:text-sky-200 font-black text-xs border border-sky-300 dark:border-sky-700 shadow-2xs">
                              <span>🏖️</span>
                              <span>
                                HALF-TERM BREAK{htInfo ? `: ${formatBreakDateRange(htInfo.startDate, htInfo.endDate)}` : ' (1 WEEK)'}
                              </span>
                            </span>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </React.Fragment>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
