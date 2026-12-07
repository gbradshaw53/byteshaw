/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowDown, ArrowUp, BookOpen, Layers, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { WeeklyPlannerTermHandlers } from './useWeeklyPlannerTermHandlers';
import { WeeklyPlannerTopicHandlers } from './useWeeklyPlannerTopicHandlers';
import { appConfirm } from '../../../../utils/appDialog';

interface WeeklyPlannerTermsTopicsTabProps {
  block: CurriculumBlock;
  termHandlers: WeeklyPlannerTermHandlers;
  topicHandlers: WeeklyPlannerTopicHandlers;
}

export function WeeklyPlannerTermsTopicsTab({ block, termHandlers, topicHandlers }: WeeklyPlannerTermsTopicsTabProps) {
  const {
    handleToggleUseTerms, handleAddTerm, handleUpdateTerm, handleDeleteTerm,
    handleMoveTermUp, handleMoveTermDown, handleSyncTermsFromSchoolSettings,
  } = termHandlers;

  const handleSyncClick = async () => {
    if ((await appConfirm("Replace this planner's terms with what's currently set up in School Settings > Calendar Dates?\n\n" +
      "Existing weeks stay grouped the same way (matched by term position), but term names/dates will change to match School Settings."))) {
      handleSyncTermsFromSchoolSettings();
    }
  };
  const {
    handleToggleUseTopics, handleAddTopic, handleUpdateTopic, handleDeleteTopic,
    handleMoveTopicUp, handleMoveTopicDown,
  } = topicHandlers;

  return (
            <div className="space-y-5 animate-fade-in text-left">
              {/* Term Structure Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white border border-indigo-100 p-4 rounded-xl gap-3 text-left shadow-3xs">
                <div>
                  <span className="text-xs font-black text-indigo-950 block uppercase tracking-wider">Term-Based Subdivisions</span>
                  <span className="text-[11px] text-slate-500 font-semibold block mt-0.5">Organize weeks into Autumn, Spring, Summer terms or custom blocks.</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={!!block.weeklyPlannerData.useTerms} 
                      onChange={(e) => handleToggleUseTerms(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                    <span className="ml-2.5 text-xs font-bold text-slate-700">
                      {block.weeklyPlannerData.useTerms ? "Enabled" : "Disabled"}
                    </span>
                  </label>
                </div>
              </div>

              {/* Terms Configurator */}
              {block.weeklyPlannerData.useTerms && (
                <div className="space-y-3 bg-white border border-slate-200 rounded-xl p-4 animate-fade-in shadow-3xs text-left">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Configure Terms / Subdivisions</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleSyncClick}
                        title="Replace these terms with what's currently set up in School Settings > Calendar Dates"
                        className="flex items-center gap-1 text-[11px] font-black text-slate-600 hover:text-slate-800 bg-slate-100 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer border border-slate-200"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Sync from School Settings
                      </button>
                      <button
                        type="button"
                        onClick={handleAddTerm}
                        className="flex items-center gap-1 text-[11px] font-black text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer border border-indigo-100"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Term
                      </button>
                    </div>
                  </div>

                  {(!block.weeklyPlannerData.terms || block.weeklyPlannerData.terms.length === 0) ? (
                    <div className="text-center py-4 text-xs text-slate-400 italic font-semibold">
                      No terms created. Click "Add Term" to start.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {block.weeklyPlannerData.terms.map((term, idx) => (
                        <div key={term.id} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                          <Layers className="w-4 h-4 text-slate-400 shrink-0" />
                          <input
                            type="text"
                            value={term.title}
                            onChange={(e) => handleUpdateTerm(term.id, e.target.value)}
                            className="flex-1 border border-slate-300 hover:border-slate-400 focus:border-indigo-500 rounded-lg px-2.5 py-1 text-xs font-bold bg-white focus:outline-none"
                            placeholder="e.g. Autumn Term 1"
                          />
                          
                          {/* Reordering & deleting terms */}
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMoveTermUp(term.id)}
                              disabled={idx === 0}
                              className={`p-1 rounded-lg border border-slate-200 transition-colors ${
                                idx === 0
                                  ? 'text-gray-300 bg-slate-50 cursor-not-allowed'
                                  : 'text-indigo-600 bg-white hover:bg-slate-100 cursor-pointer'
                              }`}
                              title="Move Term Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveTermDown(term.id)}
                              disabled={idx === (block.weeklyPlannerData!.terms?.length || 0) - 1}
                              className={`p-1 rounded-lg border border-slate-200 transition-colors ${
                                idx === (block.weeklyPlannerData!.terms?.length || 0) - 1
                                  ? 'text-gray-300 bg-slate-50 cursor-not-allowed'
                                  : 'text-indigo-600 bg-white hover:bg-slate-100 cursor-pointer'
                              }`}
                              title="Move Term Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTerm(term.id)}
                              className="p-1 text-red-500 bg-white hover:bg-red-50 border border-red-100 rounded-lg cursor-pointer transition-colors"
                              title="Delete Term"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {/* Topic Structure Toggle & Configurator */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white border border-purple-100 p-4 rounded-xl gap-3 text-left shadow-3xs">
                <div>
                  <span className="text-xs font-black text-purple-950 block uppercase tracking-wider">Topic-Based Subdivisions</span>
                  <span className="text-[11px] text-slate-500 font-semibold block mt-0.5">Organize weeks into thematic Topics or Units (e.g., Topic 1: Algorithms, Topic 2: Networks).</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={!!block.weeklyPlannerData.useTopics} 
                      onChange={(e) => handleToggleUseTopics(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                    <span className="ml-2.5 text-xs font-bold text-slate-700">
                      {block.weeklyPlannerData.useTopics ? "Enabled" : "Disabled"}
                    </span>
                  </label>
                </div>
              </div>

              {/* Topics Configurator */}
              {block.weeklyPlannerData.useTopics && (
                <div className="space-y-3 bg-white border border-slate-200 rounded-xl p-4 animate-fade-in shadow-3xs text-left">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Configure Topics / Units</span>
                    <button
                      type="button"
                      onClick={handleAddTopic}
                      className="flex items-center gap-1 text-[11px] font-black text-purple-700 hover:text-purple-800 bg-purple-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer border border-purple-100"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Topic
                    </button>
                  </div>

                  {(!block.weeklyPlannerData.topics || block.weeklyPlannerData.topics.length === 0) ? (
                    <div className="text-center py-4 text-xs text-slate-400 italic font-semibold">
                      No topics created yet. Click "Add Topic" to start.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {block.weeklyPlannerData.topics.map((topic, idx) => (
                        <div key={topic.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-purple-600 shrink-0" />
                            <input
                              type="text"
                              value={topic.title}
                              onChange={(e) => handleUpdateTopic(topic.id, { title: e.target.value })}
                              className="flex-1 border border-slate-300 hover:border-slate-400 focus:border-purple-500 rounded-lg px-2.5 py-1 text-xs font-bold bg-white focus:outline-none"
                              placeholder="e.g. Topic 1: Systems Architecture"
                            />
                            
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleMoveTopicUp(topic.id)}
                                disabled={idx === 0}
                                className={`p-1 rounded-lg border border-slate-200 transition-colors ${
                                  idx === 0 ? 'text-gray-300 bg-slate-50 cursor-not-allowed' : 'text-purple-600 bg-white hover:bg-slate-100 cursor-pointer'
                                }`}
                                title="Move Topic Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveTopicDown(topic.id)}
                                disabled={idx === (block.weeklyPlannerData!.topics?.length || 0) - 1}
                                className={`p-1 rounded-lg border border-slate-200 transition-colors ${
                                  idx === (block.weeklyPlannerData!.topics?.length || 0) - 1 ? 'text-gray-300 bg-slate-50 cursor-not-allowed' : 'text-purple-600 bg-white hover:bg-slate-100 cursor-pointer'
                                }`}
                                title="Move Topic Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTopic(topic.id)}
                                className="p-1 text-red-500 bg-white hover:bg-red-50 border border-red-100 rounded-lg cursor-pointer transition-colors"
                                title="Delete Topic"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <input
                              type="text"
                              value={topic.description || ''}
                              onChange={(e) => handleUpdateTopic(topic.id, { description: e.target.value })}
                              className="flex-1 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-semibold bg-white text-slate-600 focus:outline-none"
                              placeholder="Brief topic overview..."
                            />
                            {block.weeklyPlannerData.useTerms && block.weeklyPlannerData.terms && block.weeklyPlannerData.terms.length > 0 && (
                              <select
                                value={topic.termId || ''}
                                onChange={(e) => handleUpdateTopic(topic.id, { termId: e.target.value || undefined })}
                                className="border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold bg-white text-slate-700 cursor-pointer focus:outline-none"
                              >
                                <option value="">All Terms</option>
                                {block.weeklyPlannerData.terms.map(t => (
                                  <option key={t.id} value={t.id}>{t.title}</option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
  );
}
