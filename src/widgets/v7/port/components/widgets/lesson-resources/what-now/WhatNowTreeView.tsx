/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, BookOpen, ExternalLink, Plus, GraduationCap, AlertTriangle, CalendarClock } from 'lucide-react';
import { WhatNowYearNode } from './whatNowUtils';
import { getWidgetIcon } from '../../../../utils/widgetUtils';

interface WhatNowTreeViewProps {
  nodes: WhatNowYearNode[];
  onOpenBlock: (blockId: string, edit?: boolean) => void;
  onCreateLesson: (yearNode: WhatNowYearNode, topic: string, unitId: string, lessonId: string) => void;
  creatingKey: string | null;
}

export function WhatNowTreeView({ nodes, onOpenBlock, onCreateLesson, creatingKey }: WhatNowTreeViewProps) {
  // Tracks which rows have been explicitly EXPANDED — starting empty means
  // every year group defaults to closed, and a row only opens once the
  // teacher clicks it (rather than tracking collapsed rows, which would
  // have defaulted every row to open).
  const [expandedYears, setExpandedYears] = useState<Record<string, boolean>>({});

  const toggleYear = (id: string) => setExpandedYears((prev) => ({ ...prev, [id]: !prev[id] }));

  if (nodes.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400 italic">
        No year groups with a Year Planner found on this site yet — add one to a year group's page to see suggestions here.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {nodes.map((node) => {
        // A combined page (e.g. GCSE covering Years 10 and 11) produces one
        // node per year sharing the same yearGroup.id — key/collapse-state
        // on yearKey too, or the two rows would collapse in lockstep and
        // React would warn about duplicate keys.
        const rowKey = `${node.yearGroup.id}::${node.yearKey}`;
        const isCollapsed = !expandedYears[rowKey];
        const dotColor = node.yearGroup.color || 'bg-indigo-500';
        // The topic(s) actually being taught this row's week, shown as a
        // preview under the year group's name so a collapsed row is
        // informative on its own instead of just a name + a chevron.
        const topicPreview = node.topics.map((t) => t.topic).filter(Boolean).join(' · ');
        return (
          <div
            key={rowKey}
            className={`rounded-2xl border overflow-hidden bg-white dark:bg-slate-900 transition-shadow ${
              isCollapsed ? 'border-slate-200 dark:border-slate-800 hover:shadow-sm' : 'border-indigo-300 dark:border-indigo-700 shadow-sm'
            }`}
          >
            <button
              type="button"
              onClick={() => toggleYear(rowKey)}
              className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${dotColor} text-white shadow-sm`}>
                <GraduationCap className="w-4 h-4" />
              </div>

              <div className="min-w-0 flex-1">
                <span className="font-black text-sm text-slate-900 dark:text-white truncate block">
                  {node.yearGroup.title}{node.yearKeyLabel ? ` — ${node.yearKeyLabel}` : ''}
                </span>
                {isCollapsed && topicPreview && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate block mt-0.5">{topicPreview}</span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {node.termName && node.weekLabel && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                    <CalendarClock className="w-3 h-3 text-slate-400" /> {node.termName} · {node.weekLabel}
                  </span>
                )}
                {node.isBeyondPlannedWeeks && (
                  <span
                    title="Past the last planned week — showing the most recent topic on record."
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 px-2 py-1 rounded-full"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span className="hidden md:inline">Beyond plan</span>
                  </span>
                )}
                {isCollapsed ? <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-indigo-500 shrink-0" />}
              </div>
            </button>

            {!isCollapsed && (
              <div className="p-3.5 space-y-3">
                {!node.yearPlannerBlock ? (
                  <p className="text-xs text-slate-500 italic px-1">No Year Planner widget on this year group's page yet.</p>
                ) : node.topics.length === 0 ? (
                  <p className="text-xs text-slate-500 italic px-1">No topic scheduled for this week in the Year Planner.</p>
                ) : (
                  node.topics.map((topicNode) => (
                    <div key={topicNode.topic} className="rounded-xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/40 dark:bg-indigo-950/20 overflow-hidden">
                      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-indigo-200/60 dark:border-indigo-900/40">
                        <div className="flex items-center gap-2 min-w-0">
                          <GraduationCap className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="font-bold text-xs text-indigo-900 dark:text-indigo-200 truncate">{topicNode.topic}</span>
                        </div>
                        {topicNode.lessonPosition && (
                          <span
                            title={topicNode.lessonPosition.isPastEnd ? 'This topic has run longer than the Scheme of Work has lessons written for — showing the last one on record.' : undefined}
                            className={`shrink-0 text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                              topicNode.lessonPosition.isPastEnd
                                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                                : 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                            }`}
                          >
                            Lesson {topicNode.lessonPosition.index + 1} of {topicNode.lessonPosition.total}{topicNode.lessonPosition.isPastEnd ? ' (last written)' : ''}
                          </span>
                        )}
                      </div>

                      {!topicNode.sowBlock ? (
                        <p className="text-xs text-slate-500 italic px-3.5 py-3">No Scheme of Work linked to this topic yet.</p>
                      ) : topicNode.lessons.length === 0 ? (
                        <p className="text-xs text-slate-500 italic px-3.5 py-3">This Scheme of Work has no lessons yet.</p>
                      ) : (
                        <div className="divide-y divide-indigo-200/40 dark:divide-indigo-900/30">
                          {topicNode.lessons.map(({ unit, lesson, linkedBlocks }) => {
                            const key = `${node.yearGroup.id}::${unit.id}::${lesson.id}`;
                            return (
                              <div key={lesson.id} className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => onOpenBlock(topicNode.sowBlock!.id)}
                                  className="flex items-start gap-2 text-left min-w-0 group cursor-pointer"
                                  title="Open Scheme of Work"
                                >
                                  <BookOpen className="w-3.5 h-3.5 text-fuchsia-500 mt-0.5 shrink-0" />
                                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-fuchsia-600 dark:group-hover:text-fuchsia-400">
                                    {lesson.title || `Lesson ${lesson.lessonNumber}`}
                                  </span>
                                </button>

                                <div className="flex items-center gap-1.5 flex-wrap sm:justify-end min-w-0">
                                  {linkedBlocks.map((lb) => {
                                    const isLessonPlan = lb.type === 'lesson_planner';
                                    const Icon = getWidgetIcon(lb.type);
                                    const displayTitle = (isLessonPlan && lb.lessonPlannerData?.subjectTopic?.trim())
                                      ? lb.lessonPlannerData.subjectTopic.trim()
                                      : (lb.title || 'Widget');
                                    return (
                                      <button
                                        key={lb.id}
                                        type="button"
                                        onClick={() => onOpenBlock(lb.id)}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-colors cursor-pointer ${
                                          isLessonPlan
                                            ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-900 ring-1 ring-indigo-300 dark:ring-indigo-800'
                                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900'
                                        }`}
                                        title={`Open "${displayTitle}"${isLessonPlan ? ' (Lesson Plan)' : ''}`}
                                      >
                                        <Icon className="w-3 h-3" />
                                        <span className="max-w-[140px] truncate">{displayTitle}</span>
                                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                                      </button>
                                    );
                                  })}
                                  <button
                                    type="button"
                                    onClick={() => onCreateLesson(node, topicNode.topic, unit.id, lesson.id)}
                                    disabled={creatingKey === key}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-[10.5px] font-bold transition-colors cursor-pointer shrink-0"
                                    title="Create a new lesson plan for this lesson"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>{creatingKey === key ? 'Creating…' : 'New Lesson'}</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
