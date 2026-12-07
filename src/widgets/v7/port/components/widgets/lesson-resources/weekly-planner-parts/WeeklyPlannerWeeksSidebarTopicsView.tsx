/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowDown, ArrowUp, BookOpen, GripVertical, Plus } from 'lucide-react';
import { CurriculumBlock, WeeklyPlannerWeek } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import { WeeklyPlannerWeekHandlers } from './useWeeklyPlannerWeekHandlers';
import { resolveWeekContent, getWeekSowLinks } from './weeklyPlannerSowLink';

interface WeeklyPlannerWeeksSidebarTopicsViewProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  state: WeeklyPlannerState;
  weekHandlers: WeeklyPlannerWeekHandlers;
  allBlocks: CurriculumBlock[];
}

export function WeeklyPlannerWeeksSidebarTopicsView({ block, onUpdateBlock, state, weekHandlers, allBlocks }: WeeklyPlannerWeeksSidebarTopicsViewProps) {
  const { currentActiveWeekId, draggedWeekIndex, dragOverWeekIndex, setActivePlannerWeekId } = state;
  const { handleWeekDoubleClick, handleWeekDragStart, handleWeekDragOver, handleWeekDragEnd, handleWeekDrop, handleMovePlannerWeekUp, handleMovePlannerWeekDown, handleUpdatePlannerWeek } = weekHandlers;

  return (
                  <div className="space-y-5 max-h-[600px] overflow-y-auto pr-1">
                    {block.weeklyPlannerData.topics.map((topic) => {
                      const topicWeeks = block.weeklyPlannerData!.weeks.filter(w => w.topicId === topic.id);
                      return (
                        <div
                          key={topic.id}
                          className="space-y-2 p-2 rounded-2xl border border-transparent hover:border-purple-200 hover:bg-purple-50/30 transition-all"
                          onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                          onDrop={(e) => {
                            if (topicWeeks.length === 0) {
                              handleWeekDrop(e, block.weeklyPlannerData!.weeks.length, topic.id);
                            }
                          }}
                        >
                          <span className="text-[9px] font-black text-purple-900 bg-purple-50/90 border border-purple-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 uppercase tracking-wider">
                            <BookOpen className="w-3 h-3 text-purple-600" />
                            <span>{topic.title}</span>
                          </span>
                          <div className="space-y-1.5">
                            {topicWeeks.map((week) => {
                              const isActive = week.id === currentActiveWeekId;
                              const weekIdx = block.weeklyPlannerData!.weeks.findIndex(w => w.id === week.id);
                              const isDragging = weekIdx === draggedWeekIndex;
                              const isOver = weekIdx === dragOverWeekIndex;
                              const displayTitle = getWeekSowLinks(week).length > 0 ? resolveWeekContent(week, allBlocks).title : week.title;
                              return (
                                <div
                                  key={week.id}
                                  draggable
                                  data-week-drag-handle
                                  onDragStart={(e) => handleWeekDragStart(e, weekIdx)}
                                  onDragOver={(e) => handleWeekDragOver(e, weekIdx)}
                                  onDragEnd={handleWeekDragEnd}
                                  onDrop={(e) => handleWeekDrop(e, weekIdx, topic.id)}
                                  onClick={() => setActivePlannerWeekId(week.id)}
                                  onDoubleClick={() => handleWeekDoubleClick(week)}
                                  title="Click to select, double-click to view main, drag up/down to reorder"
                                  className={`group flex items-center justify-between p-2.5 rounded-xl border transition-all duration-150 cursor-pointer select-none ${
                                    isDragging 
                                      ? 'opacity-40 border-dashed border-purple-400 bg-purple-50/20 scale-[0.98]' 
                                      : isOver 
                                        ? 'border-purple-400 bg-purple-50/25 translate-x-1 shadow-xs' 
                                        : isActive
                                          ? 'bg-purple-600 border-purple-600 text-white shadow-sm shadow-purple-100'
                                          : 'bg-white border-slate-200/80 text-slate-700 hover:border-slate-400 hover:shadow-3xs'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 overflow-hidden min-w-0">
                                    <GripVertical className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-purple-200' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                    <div className="min-w-0 text-left">
                                      <span className={`text-[9px] font-black uppercase tracking-wider block ${isActive ? 'text-purple-100' : 'text-purple-600'}`}>
                                        W{week.weekNumber}
                                      </span>
                                      <span className="block text-xs font-bold truncate" title={displayTitle}>
                                        {displayTitle || 'Untitled Focus'}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0 ml-1" onClick={(e) => e.stopPropagation()}>
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 group-hover:hidden transition-all ${
                                      isActive ? 'bg-purple-800 text-purple-100' : 'bg-slate-100 text-slate-500'
                                    }`}>
                                      {week.items?.length || 0} items
                                    </span>

                                    <div className="hidden group-hover:flex items-center gap-0.5">
                                      <button
                                        type="button"
                                        onClick={() => handleMovePlannerWeekUp(week.id)}
                                        disabled={weekIdx === 0}
                                        className={`p-1 rounded-md transition-all ${
                                          weekIdx === 0
                                            ? 'opacity-20 cursor-not-allowed text-slate-300'
                                            : isActive 
                                              ? 'text-white hover:bg-black/20 cursor-pointer' 
                                              : 'text-slate-500 hover:text-purple-600 hover:bg-purple-50 cursor-pointer'
                                        }`}
                                        title="Move Week Up"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleMovePlannerWeekDown(week.id)}
                                        disabled={weekIdx === block.weeklyPlannerData!.weeks.length - 1}
                                        className={`p-1 rounded-md transition-all ${
                                          weekIdx === block.weeklyPlannerData!.weeks.length - 1
                                            ? 'opacity-20 cursor-not-allowed text-slate-300'
                                            : isActive 
                                              ? 'text-white hover:bg-black/20 cursor-pointer' 
                                              : 'text-slate-500 hover:text-purple-600 hover:bg-purple-50 cursor-pointer'
                                        }`}
                                        title="Move Week Down"
                                      >
                                        <ArrowDown className="w-3.5 h-3.5" />
                                      </button>
                                      {block.weeklyPlannerData.topics && block.weeklyPlannerData.topics.length > 0 && (
                                        <select
                                          value={week.topicId || ''}
                                          onChange={(e) => handleUpdatePlannerWeek(week.id, { topicId: e.target.value || undefined })}
                                          className={`text-[9px] font-bold rounded-md px-1 py-0.5 border focus:outline-none cursor-pointer max-w-[75px] truncate ${
                                            isActive 
                                              ? 'bg-purple-800 text-white border-purple-400' 
                                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-purple-300'
                                          }`}
                                          title="Move to Topic"
                                        >
                                          <option value="">Unassigned</option>
                                          {block.weeklyPlannerData.topics.map(t => (
                                            <option key={t.id} value={t.id}>{t.title}</option>
                                          ))}
                                        </select>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => {
                                if (!block.weeklyPlannerData) return;
                                const newWeek: WeeklyPlannerWeek = {
                                  id: `wp-w-${Date.now()}`,
                                  weekNumber: block.weeklyPlannerData.weeks.length + 1,
                                  title: 'New Week Focus',
                                  objectives: 'Specify core weekly target and milestone outcomes.',
                                  items: [],
                                  topicId: topic.id,
                                };
                                const weeks = [...block.weeklyPlannerData.weeks, newWeek];
                                onUpdateBlock({
                                  ...block,
                                  weeklyPlannerData: {
                                    ...block.weeklyPlannerData,
                                    weeks,
                                  },
                                });
                                setActivePlannerWeekId(newWeek.id);
                              }}
                              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-purple-50/40 hover:bg-purple-100/50 border border-dashed border-purple-200 text-purple-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5 text-purple-500" />
                              <span>Add Week to {topic.title}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Unassigned Weeks Group for Topics */}
                    {(() => {
                      const unassignedWeeks = block.weeklyPlannerData!.weeks.filter(w => !w.topicId || !block.weeklyPlannerData!.topics?.some(t => t.id === w.topicId));
                      if (unassignedWeeks.length > 0) {
                        return (
                          <div className="space-y-2 pt-3 border-t border-slate-200/60">
                            <span className="text-[9px] font-black text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full inline-block uppercase tracking-wider">Unassigned Topic Weeks ({unassignedWeeks.length})</span>
                            <div className="space-y-1.5">
                              {unassignedWeeks.map((week) => {
                                const isActive = week.id === currentActiveWeekId;
                                const weekIdx = block.weeklyPlannerData!.weeks.findIndex(w => w.id === week.id);
                                const isDragging = weekIdx === draggedWeekIndex;
                                const isOver = weekIdx === dragOverWeekIndex;
                                const displayTitle = getWeekSowLinks(week).length > 0 ? resolveWeekContent(week, allBlocks).title : week.title;
                                return (
                                  <div
                                    key={week.id}
                                    draggable
                                    data-week-drag-handle
                                    onDragStart={(e) => handleWeekDragStart(e, weekIdx)}
                                    onDragOver={(e) => handleWeekDragOver(e, weekIdx)}
                                    onDragEnd={handleWeekDragEnd}
                                    onDrop={(e) => handleWeekDrop(e, weekIdx, 'unassigned')}
                                    onClick={() => setActivePlannerWeekId(week.id)}
                                    onDoubleClick={() => handleWeekDoubleClick(week)}
                                    title="Click to select, double-click to view main, drag up/down to reorder"
                                    className={`group flex items-center justify-between p-2.5 rounded-xl border transition-all duration-150 cursor-pointer select-none ${
                                      isDragging 
                                        ? 'opacity-40 border-dashed border-amber-400 bg-amber-50/20 scale-[0.98]' 
                                        : isOver 
                                          ? 'border-amber-400 bg-amber-50/25 translate-x-1 shadow-xs' 
                                          : isActive
                                            ? 'bg-amber-600 border-amber-600 text-white shadow-sm shadow-amber-100'
                                            : 'bg-white border-slate-200/80 text-slate-700 hover:border-slate-400 hover:shadow-3xs'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 overflow-hidden min-w-0">
                                      <GripVertical className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-amber-200' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                      <div className="min-w-0 text-left">
                                        <span className={`text-[9px] font-black uppercase tracking-wider block ${isActive ? 'text-amber-100' : 'text-amber-600'}`}>
                                          W{week.weekNumber}
                                        </span>
                                        <span className="block text-xs font-bold truncate" title={displayTitle}>
                                          {displayTitle || 'Untitled Focus'}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0 ml-1" onClick={(e) => e.stopPropagation()}>
                                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 group-hover:hidden transition-all ${
                                        isActive ? 'bg-amber-800 text-amber-100' : 'bg-slate-100 text-slate-500'
                                      }`}>
                                        {week.items?.length || 0} items
                                      </span>

                                      <div className="hidden group-hover:flex items-center gap-0.5">
                                        <button
                                          type="button"
                                          onClick={() => handleMovePlannerWeekUp(week.id)}
                                          disabled={weekIdx === 0}
                                          className={`p-1 rounded-md transition-all ${
                                            weekIdx === 0
                                              ? 'opacity-20 cursor-not-allowed text-slate-300'
                                              : isActive 
                                                ? 'text-white hover:bg-black/20 cursor-pointer' 
                                                : 'text-slate-500 hover:text-amber-600 hover:bg-amber-50 cursor-pointer'
                                          }`}
                                          title="Move Week Up"
                                        >
                                          <ArrowUp className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleMovePlannerWeekDown(week.id)}
                                          disabled={weekIdx === block.weeklyPlannerData!.weeks.length - 1}
                                          className={`p-1 rounded-md transition-all ${
                                            weekIdx === block.weeklyPlannerData!.weeks.length - 1
                                              ? 'opacity-20 cursor-not-allowed text-slate-300'
                                              : isActive 
                                                ? 'text-white hover:bg-black/20 cursor-pointer' 
                                                : 'text-slate-500 hover:text-amber-600 hover:bg-amber-50 cursor-pointer'
                                          }`}
                                          title="Move Week Down"
                                        >
                                          <ArrowDown className="w-3.5 h-3.5" />
                                        </button>
                                        {block.weeklyPlannerData.topics && block.weeklyPlannerData.topics.length > 0 && (
                                          <select
                                            value={week.topicId || ''}
                                            onChange={(e) => handleUpdatePlannerWeek(week.id, { topicId: e.target.value || undefined })}
                                            className={`text-[9px] font-bold rounded-md px-1 py-0.5 border focus:outline-none cursor-pointer max-w-[75px] truncate ${
                                              isActive 
                                                ? 'bg-amber-800 text-white border-amber-400' 
                                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-300'
                                            }`}
                                            title="Move to Topic"
                                          >
                                            <option value="">Unassigned</option>
                                            {block.weeklyPlannerData.topics.map(t => (
                                              <option key={t.id} value={t.id}>{t.title}</option>
                                            ))}
                                          </select>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
  );
}
