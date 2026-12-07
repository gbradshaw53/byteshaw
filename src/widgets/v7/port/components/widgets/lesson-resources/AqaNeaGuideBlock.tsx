/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ClipboardCheck, GraduationCap, CalendarClock, Sparkles, AlertTriangle, Check, Plus, Trash2, ChevronRight, Lightbulb } from 'lucide-react';
import { AqaNeaGuideData, CurriculumBlock, NeaChecklistItem, NeaStage } from '../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../utils/safeStorage';
import { useAqaNeaGuideBlock } from './useAqaNeaGuideBlock';

export interface AqaNeaGuideBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export const EMPTY_DATA: AqaNeaGuideData = { stages: [], commonPitfalls: [] };

/** Interactive, teacher-editable guide to the AQA Computer Science NEA
 * (Non-Exam Assessment / programming project): an overview, one tab per
 * stage with guidance/tips/a tickable checklist, and a Tips & Pitfalls tab.
 * Every field — including mark notes and deadlines, which change between
 * specification versions — is editable, since this ships with generic,
 * stable guidance rather than anything asserted as this year's exact spec.
 * Checklist ticks are per-browser (not tied to a login), matching
 * ActivitiesBlock's own `completed-${block.id}` convention — this is study
 * guidance, not markbook-tracked work. */
export function AqaNeaGuideBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: AqaNeaGuideBlockProps) {
  const s = useAqaNeaGuideBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock });
  const { data, stages, activeTab, setActiveTab, editingStageId, setEditingStageId, completed, toggleChecklistItem, persist, updateStage, addStage, removeStage, totalChecklistItems, completedChecklistItems, progressPct } = s;
  if (isTeacherMode && isEditingSettings) {
    const editingStage = stages.find((s) => s.id === editingStageId) || null;

    return (
      <div className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-teal-500 to-emerald-600 text-white p-4 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-4.5 h-4.5" />
          </div>
          <span className="text-sm font-bold">Editing: {data.title || 'AQA NEA Guide'}</span>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Widget Title</label>
              <input
                type="text"
                value={data.title || ''}
                onChange={(e) => persist({ title: e.target.value })}
                className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Level</label>
              <input
                type="text"
                value={data.level || ''}
                onChange={(e) => persist({ level: e.target.value })}
                placeholder="e.g. A-Level"
                className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Total Marks Note</label>
            <input
              type="text"
              value={data.totalMarksNote || ''}
              onChange={(e) => persist({ totalMarksNote: e.target.value })}
              placeholder="e.g. 75 marks total — 20% of the A-level grade"
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Deadline Note (your own dates — not seeded, since these change every year)</label>
            <input
              type="text"
              value={data.deadlineNote || ''}
              onChange={(e) => persist({ deadlineNote: e.target.value })}
              placeholder="e.g. Draft due Friday 12 Dec — final submission Friday 20 Mar"
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Overview</label>
            <textarea
              value={data.overview || ''}
              onChange={(e) => persist({ overview: e.target.value })}
              rows={3}
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white resize-y"
            />
          </div>

          {/* Stage picker + editor */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-gray-500">Stages</label>
              <button
                type="button"
                onClick={addStage}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Stage
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {stages.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setEditingStageId(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    editingStageId === s.id ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {s.title || 'Untitled Stage'}
                </button>
              ))}
            </div>

            {editingStage && (
              <div className="space-y-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={editingStage.title}
                    onChange={(e) => updateStage(editingStage.id, { title: e.target.value })}
                    className="flex-1 border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white font-bold"
                    placeholder="Stage title"
                  />
                  <button
                    type="button"
                    onClick={() => removeStage(editingStage.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer shrink-0"
                    title="Remove stage"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <input
                  type="text"
                  value={editingStage.summary}
                  onChange={(e) => updateStage(editingStage.id, { summary: e.target.value })}
                  placeholder="One-line summary"
                  className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-900 dark:text-white"
                />

                <textarea
                  value={editingStage.guidance}
                  onChange={(e) => updateStage(editingStage.id, { guidance: e.target.value })}
                  rows={4}
                  placeholder="What should this stage cover?"
                  className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-900 dark:text-white resize-y"
                />

                <input
                  type="text"
                  value={editingStage.marksNote || ''}
                  onChange={(e) => updateStage(editingStage.id, { marksNote: e.target.value })}
                  placeholder="Marks note, e.g. ~9 marks (check current spec)"
                  className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-900 dark:text-white"
                />

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Worked Example (illustrative only — not a template your students must copy)</label>
                  <textarea
                    value={editingStage.example || ''}
                    onChange={(e) => updateStage(editingStage.id, { example: e.target.value })}
                    rows={5}
                    placeholder="A concrete example of what this stage might look like for a sample project"
                    className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-900 dark:text-white resize-y"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tips (one per line)</label>
                  <textarea
                    value={editingStage.tips.join('\n')}
                    onChange={(e) => updateStage(editingStage.id, { tips: e.target.value.split('\n').filter((l) => l.trim()) })}
                    rows={3}
                    className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-900 dark:text-white resize-y"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Checklist</label>
                  <div className="space-y-1.5">
                    {editingStage.checklist.map((item, idx) => (
                      <div key={item.id} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) => {
                            const next = [...editingStage.checklist];
                            next[idx] = { ...item, text: e.target.value };
                            updateStage(editingStage.id, { checklist: next });
                          }}
                          className="flex-1 border border-gray-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs bg-white dark:bg-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => updateStage(editingStage.id, { checklist: editingStage.checklist.filter((_, i) => i !== idx) })}
                          className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const newItem: NeaChecklistItem = { id: `nea-item-${Date.now()}`, text: 'New checklist item' };
                        updateStage(editingStage.id, { checklist: [...editingStage.checklist, newItem] });
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Item
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <label className="block text-xs font-semibold text-gray-500 mb-1">Common Pitfalls (one per line)</label>
            <textarea
              value={data.commonPitfalls.join('\n')}
              onChange={(e) => persist({ commonPitfalls: e.target.value.split('\n').filter((l) => l.trim()) })}
              rows={4}
              className="w-full border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-900 dark:text-white resize-y"
            />
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------
  // DISPLAY MODE
  // ---------------------------------------------------------------------
  const activeStage = stages.find((s) => s.id === activeTab) || null;

  return (
    <div className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-teal-500 to-emerald-600 text-white p-4 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <ClipboardCheck className="w-4.5 h-4.5" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-xs font-black uppercase tracking-wide text-teal-100 block leading-tight">AQA NEA Guide</span>
          <span className="text-sm font-bold truncate block">{data.title || block.title || 'AQA NEA Guide'}</span>
        </div>
        {totalChecklistItems > 0 && (
          <div className="shrink-0 bg-black/20 rounded-xl px-2.5 py-1 text-center">
            <span className="block text-[9px] font-bold uppercase tracking-wider text-teal-100">Progress</span>
            <span className="text-xs font-black">{completedChecklistItems}/{totalChecklistItems} ({progressPct}%)</span>
          </div>
        )}
      </div>

      {stages.length === 0 && data.commonPitfalls.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-400 font-medium">
          {isTeacherMode ? 'Edit this widget to add NEA stages and guidance.' : "This guide hasn't been set up yet."}
        </div>
      ) : (
        <>
          {/* Tab strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto p-3 border-b border-slate-100 dark:border-slate-800 scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                activeTab === 'overview' ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Overview
            </button>
            {stages.map((s) => {
              const stageDone = s.checklist.length > 0 && s.checklist.every((item) => completed.includes(item.id));
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveTab(s.id)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    activeTab === s.id ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {stageDone && <Check className="w-3.5 h-3.5" />}
                  <span>{s.title}</span>
                </button>
              );
            })}
            {data.commonPitfalls.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('pitfalls')}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  activeTab === 'pitfalls' ? 'bg-amber-500 text-white' : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/50'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Tips &amp; Pitfalls</span>
              </button>
            )}
          </div>

          <div className="p-4">
            {activeTab === 'overview' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {data.level && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300">
                      <GraduationCap className="w-3.5 h-3.5" /> {data.level}
                    </span>
                  )}
                  {data.totalMarksNote && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300">
                      <Sparkles className="w-3.5 h-3.5" /> {data.totalMarksNote}
                    </span>
                  )}
                  {data.deadlineNote && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300">
                      <CalendarClock className="w-3.5 h-3.5" /> {data.deadlineNote}
                    </span>
                  )}
                </div>
                {data.overview && <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{data.overview}</p>}
                {stages.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {stages.map((s) => {
                      const doneCount = s.checklist.filter((item) => completed.includes(item.id)).length;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setActiveTab(s.id)}
                          className="flex items-center justify-between gap-2 text-left px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 bg-white dark:bg-slate-900 cursor-pointer transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-black text-slate-800 dark:text-slate-100 truncate">{s.title}</p>
                            {s.summary && <p className="text-[11px] text-slate-400 line-clamp-1">{s.summary}</p>}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {s.checklist.length > 0 && (
                              <span className="text-[10px] font-bold text-slate-400">{doneCount}/{s.checklist.length}</span>
                            )}
                            <ChevronRight className="w-4 h-4 text-slate-300" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeStage && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">{activeStage.title}</h4>
                  {activeStage.marksNote && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">{activeStage.marksNote}</span>
                  )}
                </div>
                {activeStage.guidance && <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{activeStage.guidance}</p>}

                {activeStage.example && (
                  <div className="bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-xl p-3 space-y-1.5">
                    <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      <Lightbulb className="w-3.5 h-3.5" /> Worked Example
                    </span>
                    <p className="text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed whitespace-pre-line">{activeStage.example}</p>
                    <p className="text-[10px] text-indigo-400 dark:text-indigo-500 italic">Illustrative only — your own project and success criteria will be different.</p>
                  </div>
                )}

                {activeStage.tips.length > 0 && (
                  <div className="bg-teal-50/60 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/50 rounded-xl p-3 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 dark:text-teal-400">Tips</span>
                    <ul className="space-y-1.5">
                      {activeStage.tips.map((tip, i) => (
                        <li key={i} className="text-xs text-teal-900 dark:text-teal-200 flex items-start gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeStage.checklist.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Checklist</span>
                    {activeStage.checklist.map((item) => {
                      const isDone = completed.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleChecklistItem(item.id)}
                          className="w-full flex items-center gap-2.5 text-left px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                        >
                          <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${isDone ? 'bg-teal-500 border-teal-500' : 'border-slate-300 dark:border-slate-600'}`}>
                            {isDone && <Check className="w-3.5 h-3.5 text-white" />}
                          </span>
                          <span className={`text-xs font-semibold ${isDone ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>{item.text}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'pitfalls' && (
              <div className="space-y-1.5">
                {data.commonPitfalls.map((pitfall, i) => (
                  <div key={i} className="flex items-start gap-2.5 px-3 py-2 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span className="text-xs text-amber-900 dark:text-amber-200 font-medium">{pitfall}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
