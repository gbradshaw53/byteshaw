/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ArrowDown, ArrowUp, BookOpen, Calendar, FileText,
  GraduationCap, Link2, Plus, Trash2, X, Unlink, AlertTriangle,
} from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import FormattingToolbar from '../../../FormattingToolbar';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import { WeeklyPlannerWeekHandlers } from './useWeeklyPlannerWeekHandlers';
import { WeeklyPlannerItemHandlers } from './useWeeklyPlannerItemHandlers';
import { resolveWeekContent, getWeekSowLinks } from './weeklyPlannerSowLink';
import { getWeekTopicIds } from './weeklyPlannerTopicUtils';
import { WeeklyPlannerLinkedItemsList } from './WeeklyPlannerLinkedItemsList';
import { WeeklyPlannerEditableItemsList } from './WeeklyPlannerEditableItemsList';

interface WeeklyPlannerActiveWeekEditorProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  state: WeeklyPlannerState;
  weekHandlers: WeeklyPlannerWeekHandlers;
  itemHandlers: WeeklyPlannerItemHandlers;
  allBlocks: CurriculumBlock[];
}

export function WeeklyPlannerActiveWeekEditor({ block, onUpdateBlock, state, weekHandlers, itemHandlers, allBlocks }: WeeklyPlannerActiveWeekEditorProps) {
  const {
    currentActiveWeekId, useTerms, useTopics, getNormalizedLinks,
    setLinkingItemInfo, setIsModalOpen, setSelectedUrl, setSelectedTitle, setPosition,
    setIsTeacherExportModalOpen,
  } = state;
  const { handleUpdatePlannerWeek, handleMovePlannerWeekUp, handleMovePlannerWeekDown, handleDeletePlannerWeek } = weekHandlers;
  const { handleAddPlannerItem, handleUpdatePlannerItem, handleDeletePlannerItem, handleMovePlannerItem } = itemHandlers;

  return (
    <div className="lg:col-span-8 space-y-6">
              {/* Active Week Details Form */}
              {(() => {
                const activeWeek = block.weeklyPlannerData!.weeks.find(w => w.id === currentActiveWeekId);
                if (!activeWeek) {
                  return (
                    <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200 text-xs text-slate-500 font-bold shadow-3xs">
                      No active weeks configured. Click "Add Week" above to begin formatting your curriculum roadmap.
                    </div>
                  );
                }
                const index = block.weeklyPlannerData!.weeks.findIndex(w => w.id === activeWeek.id);

                // A week linked to a Scheme of Work lesson (via "Import
                // from Scheme of Work") shows that lesson's CURRENT
                // content here, resolved fresh — editing it directly would
                // have no lasting effect, since the student-facing view
                // re-resolves from the live SOW on every render regardless
                // of what's typed here. Detaching bakes this resolved
                // content in as normal editable text and clears the link.
                const sowResolved = getWeekSowLinks(activeWeek).length > 0 ? resolveWeekContent(activeWeek, allBlocks) : null;
                const isLinked = !!sowResolved;
                const handleDetach = () => {
                  if (!sowResolved) return;
                  handleUpdatePlannerWeek(activeWeek.id, {
                    sowLink: undefined,
                    sowLinks: undefined,
                    title: sowResolved.title,
                    objectives: sowResolved.objectives,
                    items: sowResolved.items,
                  });
                };

                return (
                  <div className="space-y-6">
                    {/* Header Banner */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm text-left">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Active Curriculum Block Editor</span>
                        <h3 className="text-base font-black tracking-tight text-white flex items-center gap-2">
                          <Calendar className="w-4.5 h-4.5 text-indigo-400" />
                          <span>Week {activeWeek.weekNumber}: {activeWeek.title || 'Untitled Focus'}</span>
                        </h3>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setIsTeacherExportModalOpen(true)}
                          className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-black shadow-xs transition-all cursor-pointer border border-indigo-400/30 flex items-center gap-1.5 active:scale-95"
                          title="Export plan as PDF or copy for OneNote"
                        >
                          <FileText className="w-3.5 h-3.5 text-indigo-200" />
                          <span>Export Plan (PDF / OneNote)</span>
                        </button>
                        <span className="text-[11px] text-slate-300 font-semibold bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700/60 shrink-0">
                          Index Sequence: #{index + 1} of {block.weeklyPlannerData!.weeks.length} Weeks
                        </span>
                      </div>
                    </div>

                    {/* SOW-linked banner — read-only content, detach to customize */}
                    {isLinked && sowResolved && (
                      <div className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left ${
                        sowResolved.isBroken ? 'bg-amber-50 border-amber-200' : 'bg-indigo-50 border-indigo-200'
                      }`}>
                        <div className="flex items-center gap-2 min-w-0">
                          {sowResolved.isBroken ? (
                            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          ) : (
                            <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
                          )}
                          <span className={`text-xs font-bold truncate ${sowResolved.isBroken ? 'text-amber-800' : 'text-indigo-800'}`}>
                            {sowResolved.isBroken
                              ? "This week's linked Scheme of Work lesson can no longer be found — showing its last known content."
                              : <>Linked to <strong>{sowResolved.sowBlockTitle || 'Scheme of Work'}</strong> — title, objectives, and resource update automatically when it's edited there.</>}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleDetach}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-[11px] font-black transition-colors cursor-pointer shrink-0"
                          title="Stop following the Scheme of Work and make this week freely editable"
                        >
                          <Unlink className="w-3.5 h-3.5" /> Detach & Customize
                        </button>
                      </div>
                    )}

                    {/* Form Layout: Grid for settings */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 border border-slate-200/70 p-4.5 rounded-2xl text-left">
                      {/* Focus Title */}
                      <div className={`space-y-1 ${block.weeklyPlannerData.useTerms || block.weeklyPlannerData.useTopics ? 'md:col-span-1' : 'md:col-span-3'}`}>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">Weekly Focus Theme</label>
                        {isLinked && sowResolved ? (
                          <div className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-100 text-slate-600">
                            {sowResolved.title}
                          </div>
                        ) : (
                          <input
                            type="text"
                            value={activeWeek.title}
                            onChange={(e) => handleUpdatePlannerWeek(activeWeek.id, { title: e.target.value })}
                            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            placeholder="e.g. Intro to Variables & Scope"
                          />
                        )}
                      </div>
                      {/* Term Select */}
                      {block.weeklyPlannerData.useTerms && (
                        <div className="space-y-1 md:col-span-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">Term / Subdivision Group</label>
                          <select
                            value={activeWeek.termId || ''}
                            onChange={(e) => handleUpdatePlannerWeek(activeWeek.id, { termId: e.target.value || undefined })}
                            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-slate-700"
                          >
                            <option value="">-- Unassigned Term --</option>
                            {block.weeklyPlannerData.terms?.map(t => (
                              <option key={t.id} value={t.id}>{t.title}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      {/* Topic Select */}
                      {block.weeklyPlannerData.useTopics && (() => {
                        const allTopics = block.weeklyPlannerData!.topics || [];
                        // getWeekTopicIds()[0] is always topicId itself — the
                        // folder this week is actually filed under, unchanged
                        // by anything below. Entries after that are extra
                        // tags shown on this week's badge/title only.
                        const topicIds = getWeekTopicIds(activeWeek);
                        const extraTopicIds = topicIds.slice(1);
                        return (
                          <div className="space-y-1 md:col-span-1">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">Topic Unit Group</label>
                            <select
                              value={activeWeek.topicId || ''}
                              onChange={(e) => {
                                const newPrimary = e.target.value || undefined;
                                handleUpdatePlannerWeek(activeWeek.id, {
                                  topicId: newPrimary,
                                  topicIds: extraTopicIds.length > 0 && newPrimary
                                    ? [newPrimary, ...extraTopicIds]
                                    : undefined,
                                });
                              }}
                              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer text-slate-700"
                            >
                              <option value="">-- Unassigned Topic --</option>
                              {allTopics.map(top => (
                                <option key={top.id} value={top.id}>{top.title}</option>
                              ))}
                            </select>

                            {/* Extra topic tags — for a week's title/badge to
                                name more than one topic without changing
                                which folder it's actually filed under. */}
                            {activeWeek.topicId && (
                              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                                {extraTopicIds.map((id, extraIdx) => {
                                  const t = allTopics.find(top => top.id === id);
                                  if (!t) return null;
                                  return (
                                    <span
                                      key={id}
                                      className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-lg bg-purple-50 border border-purple-200 text-[10.5px] font-bold text-purple-700"
                                      title="Also shown on this week's title/badge — doesn't move the week out of its filed topic folder"
                                    >
                                      <span className="max-w-[140px] truncate">{t.title}</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const remaining = extraTopicIds.filter((_, i) => i !== extraIdx);
                                          handleUpdatePlannerWeek(activeWeek.id, {
                                            topicIds: remaining.length > 0 ? [activeWeek.topicId!, ...remaining] : undefined,
                                          });
                                        }}
                                        className="p-0.5 hover:text-red-500 rounded cursor-pointer"
                                        title="Remove tag"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </span>
                                  );
                                })}
                                <select
                                  value=""
                                  onChange={(e) => {
                                    if (!e.target.value) return;
                                    handleUpdatePlannerWeek(activeWeek.id, {
                                      topicIds: [activeWeek.topicId!, ...extraTopicIds, e.target.value],
                                    });
                                  }}
                                  className="bg-transparent border border-dashed border-slate-300 rounded-lg px-2 py-0.5 text-[10.5px] font-bold text-slate-500 hover:border-purple-400 max-w-[170px] cursor-pointer"
                                  title="Also tag this week with another topic"
                                >
                                  <option value="">+ Tag another topic</option>
                                  {allTopics.filter(top => !topicIds.includes(top.id)).map(top => (
                                    <option key={top.id} value={top.id}>{top.title}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Reorder and Delete Week Action bar */}
                    <div className="flex items-center justify-between border-b border-slate-200 pb-4 text-left">
                      <span className="text-xs text-slate-400 font-semibold italic">Re-sequence or remove this whole week focus block.</span>
                      <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200/80 p-1 rounded-xl shadow-3xs">
                        <button
                          type="button"
                          onClick={() => handleMovePlannerWeekUp(activeWeek.id)}
                          disabled={index === 0}
                          className={`p-1.5 rounded-lg transition-all ${
                            index === 0
                              ? 'text-gray-300 bg-transparent cursor-not-allowed'
                              : 'text-indigo-600 hover:bg-white hover:shadow-3xs cursor-pointer'
                          }`}
                          title="Move Week Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMovePlannerWeekDown(activeWeek.id)}
                          disabled={index === block.weeklyPlannerData!.weeks.length - 1}
                          className={`p-1.5 rounded-lg transition-all ${
                            index === block.weeklyPlannerData!.weeks.length - 1
                              ? 'text-gray-300 bg-transparent cursor-not-allowed'
                              : 'text-indigo-600 hover:bg-white hover:shadow-3xs cursor-pointer'
                          }`}
                          title="Move Week Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <div className="w-px h-4 bg-slate-300 mx-1"></div>
                        <button
                          type="button"
                          onClick={() => handleDeletePlannerWeek(activeWeek.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg cursor-pointer transition-colors"
                          title="Delete Week Focus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Learning Objectives Input */}
                    <div className="space-y-2 text-left bg-white border border-slate-200 p-4 rounded-2xl shadow-3xs">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-500" />
                        <span className="text-[10px] uppercase font-black text-slate-700 tracking-wider">Weekly Academic Targets & Objectives</span>
                      </div>
                      {isLinked && sowResolved ? (
                        <div className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-600 leading-relaxed min-h-[4.5rem]">
                          {sowResolved.objectives || <span className="italic text-slate-400">No objectives set on this lesson in the Scheme of Work.</span>}
                        </div>
                      ) : (
                        <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-3xs">
                          <FormattingToolbar
                            textareaId={`textarea-objectives-${activeWeek.id}`}
                            value={activeWeek.objectives}
                            onChange={(val) => handleUpdatePlannerWeek(activeWeek.id, { objectives: val })}
                          />
                          <textarea
                            id={`textarea-objectives-${activeWeek.id}`}
                            value={activeWeek.objectives}
                            onChange={(e) => handleUpdatePlannerWeek(activeWeek.id, { objectives: e.target.value })}
                            className="w-full border-t border-slate-200 px-3 py-2.5 text-xs bg-white text-slate-700 leading-relaxed focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                            placeholder="State what students will understand, construct, or execute by the end of this weekly sequence..."
                            rows={3}
                          />
                        </div>
                      )}
                    </div>

                    {/* Week Items / Daily Sessions */}
                    <div className="space-y-4 text-left">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="w-4.5 h-4.5 text-indigo-600" />
                          <span className="text-xs font-black text-slate-800 uppercase tracking-wider">Daily Lessons & Guided Activities</span>
                        </div>
                        {!isLinked && (
                          <button
                            type="button"
                            onClick={() => handleAddPlannerItem(activeWeek.id)}
                            className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/70 px-3.5 py-1.5 rounded-xl border border-indigo-100 cursor-pointer shadow-3xs transition-all"
                          >
                            <Plus className="w-4 h-4" /> Add Lesson Session
                          </button>
                        )}
                      </div>

                      {isLinked && sowResolved ? (
                        // A linked week's daily lessons/widgets come straight from the
                        // live SOW lesson (+ its linked Lesson Plan), same as the
                        // title/objectives above — read-only here, re-resolved fresh
                        // on every render, so a resource added in the Scheme of Work
                        // after this week was synced still shows up without re-syncing.
                        // (Using the sync-time-baked activeWeek.items here instead was
                        // the earlier bug: this list only ever showed what existed at
                        // sync time and went stale the moment the SOW/Lesson Plan
                        // changed afterwards.)
                        <WeeklyPlannerLinkedItemsList
                          items={sowResolved.items}
                          getNormalizedLinks={getNormalizedLinks}
                          setPosition={setPosition}
                          setSelectedUrl={setSelectedUrl}
                          setSelectedTitle={setSelectedTitle}
                          setIsModalOpen={setIsModalOpen}
                        />
                      ) : (
                        <WeeklyPlannerEditableItemsList
                          weekId={activeWeek.id}
                          items={activeWeek.items}
                          handleUpdatePlannerItem={handleUpdatePlannerItem}
                          handleDeletePlannerItem={handleDeletePlannerItem}
                          handleMovePlannerItem={handleMovePlannerItem}
                          getNormalizedLinks={getNormalizedLinks}
                          setLinkingItemInfo={setLinkingItemInfo}
                          setPosition={setPosition}
                          setSelectedUrl={setSelectedUrl}
                          setSelectedTitle={setSelectedTitle}
                          setIsModalOpen={setIsModalOpen}
                        />
                      )}
                    </div>
                  </div>
                );
              })()}
              </div>
  );
}
