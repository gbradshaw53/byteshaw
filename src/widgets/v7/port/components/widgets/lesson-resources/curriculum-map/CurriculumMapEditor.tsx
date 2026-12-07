/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, ArrowUp, ArrowDown, Map, Sparkles, Trophy, Crown, BookOpen, Briefcase, Award, Check, Layers, Move, Download } from 'lucide-react';
import { CurriculumMapData, CurriculumMapYear, CurriculumMapChecklistGroup } from './curriculumMapTypes';
import { CurriculumMapInteractiveView } from './CurriculumMapInteractiveView';
import { CurriculumMapImportModal } from './CurriculumMapImportModal';
import { getYearGroupDisplayName } from '../../../../utils/yearGroupUtils';
import { CurriculumPages } from '../../../../types';

interface CurriculumMapEditorProps {
  data: CurriculumMapData;
  onChange: (next: CurriculumMapData) => void;
  allPages?: CurriculumPages;
}

function newId(): string {
  return Math.random().toString(36).slice(2, 9);
}

function linesToArray(s: string): string[] {
  return s.split('\n').map((l) => l.trim()).filter(Boolean);
}

const labelCls = 'block text-[11px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1';
const inputCls = 'w-full text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all';
const textareaCls = `${inputCls} font-normal resize-y`;

export function CurriculumMapEditor({ data, onChange, allPages }: CurriculumMapEditorProps) {
  const [activeTab, setActiveTab] = useState<'realms' | 'citadel' | 'settings' | 'layout'>('realms');
  const [showImportModal, setShowImportModal] = useState(false);

  const update = (patch: Partial<CurriculumMapData>) => onChange({ ...data, ...patch });

  const updateYear = (yearId: string, patch: Partial<CurriculumMapYear>) => {
    update({ years: data.years.map((y) => (y.id === yearId ? { ...y, ...patch } : y)) });
  };

  const addYear = () => {
    const nextNum = (data.years.length + 7).toString();
    const newY: CurriculumMapYear = {
      id: newId(),
      num: nextNum,
      badgeIndex: 0,
      upper: [],
      chevron: [
        { id: newId(), title: 'Introduction & Core Concepts', color: 'blue', items: ['Lesson 1 Objectives', 'Key Vocabulary'] },
        { id: newId(), title: 'Practical Application', color: 'gold', items: ['Hands-on Exercise', 'Problem Solving'] },
      ],
    };
    update({ years: [...data.years, newY] });
  };

  const deleteYear = (yearId: string) => update({ years: data.years.filter((y) => y.id !== yearId) });

  const moveYear = (idx: number, dir: 'up' | 'down') => {
    const next = [...data.years];
    const swap = dir === 'up' ? idx - 1 : idx + 1;
    if (swap < 0 || swap >= next.length) return;
    [next[idx], next[swap]] = [next[swap], next[idx]];
    update({ years: next });
  };

  // Add/Edit Stage Node in a Year Realm
  const addStageTopic = (yearId: string) => {
    const yr = data.years.find((y) => y.id === yearId);
    if (!yr) return;
    const newTopic: CurriculumMapChecklistGroup = {
      id: newId(),
      title: 'New Topic Quest',
      color: 'blue',
      items: ['Objective 1', 'Objective 2'],
    };
    updateYear(yearId, { chevron: [...yr.chevron, newTopic] });
  };

  const updateStageTopic = (yearId: string, topicId: string, patch: Partial<CurriculumMapChecklistGroup>) => {
    const yr = data.years.find((y) => y.id === yearId);
    if (!yr) return;
    // Check both chevron and upper lists
    const inChevron = yr.chevron.some(t => t.id === topicId);
    if (inChevron) {
      updateYear(yearId, {
        chevron: yr.chevron.map(t => t.id === topicId ? { ...t, ...patch } : t)
      });
    } else {
      updateYear(yearId, {
        upper: yr.upper.map(t => t.id === topicId ? { ...t, ...patch } : t)
      });
    }
  };

  const deleteStageTopic = (yearId: string, topicId: string) => {
    const yr = data.years.find((y) => y.id === yearId);
    if (!yr) return;
    updateYear(yearId, {
      chevron: yr.chevron.filter(t => t.id !== topicId),
      upper: yr.upper.filter(t => t.id !== topicId),
    });
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      
      {/* Editor Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl shadow-lg">
            🎮
          </div>
          <div>
            <h2 className="text-base font-black text-white tracking-tight">Curriculum Game Map Settings</h2>
            <p className="text-xs text-slate-400 font-medium">Customize map title, year group realms, topic quests, and victory citadel details.</p>
          </div>
        </div>

        {/* Editor Tabs */}
        <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('realms')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'realms' ? 'bg-indigo-600 text-white font-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Year Realms</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('citadel')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'citadel' ? 'bg-indigo-600 text-white font-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Victory Citadel</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('layout')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'layout' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Move className="w-3.5 h-3.5 text-amber-400" />
            <span>Move Boxes & Trail</span>
          </button>
        </div>
      </div>

      {/* TAB 1: YEAR REALMS & TOPICS */}
      {activeTab === 'realms' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Year Group Quest Realms ({data.years.length})</span>
            </h3>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowImportModal(true)}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                title="Pull topics straight from a Year Planner widget instead of retyping them"
              >
                <Download className="w-4 h-4" />
                <span>Import from Year Planner</span>
              </button>
              <button
                type="button"
                onClick={addYear}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Year Realm</span>
              </button>
            </div>
          </div>

          {showImportModal && (
            <CurriculumMapImportModal
              allPages={allPages}
              data={data}
              onImport={onChange}
              onClose={() => setShowImportModal(false)}
            />
          )}

          <div className="space-y-5">
            {data.years.map((yr, idx) => {
              const allTopics = [...yr.upper, ...yr.chevron];

              return (
                <div key={yr.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-5 shadow-lg">
                  
                  {/* Year Realm Header Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="w-10 h-10 rounded-2xl bg-indigo-950 text-indigo-300 font-black text-sm border border-indigo-700/60 flex items-center justify-center">
                        Y{yr.num || '?'}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 max-w-lg">
                        <div>
                          <label className={labelCls}>Year Number</label>
                          <input
                            type="text"
                            value={yr.num}
                            onChange={(e) => updateYear(yr.id, { num: e.target.value })}
                            placeholder="e.g. 7"
                            className={inputCls}
                          />
                          {yr.num && (
                            <p className="text-[10px] text-slate-500 mt-1">
                              Displays as: <span className="text-slate-300 font-bold">{getYearGroupDisplayName(yr.num)}</span>
                            </p>
                          )}
                        </div>
                        <div>
                          <label className={labelCls}>Tag / Caption</label>
                          <input
                            type="text"
                            value={yr.tag || ''}
                            onChange={(e) => updateYear(yr.id, { tag: e.target.value })}
                            placeholder="e.g. Trial Exams"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Order & Delete */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveYear(idx, 'up')}
                        disabled={idx === 0}
                        className="p-2 text-slate-400 hover:text-white disabled:opacity-20 rounded-xl transition-all cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveYear(idx, 'down')}
                        disabled={idx === data.years.length - 1}
                        className="p-2 text-slate-400 hover:text-white disabled:opacity-20 rounded-xl transition-all cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteYear(yr.id)}
                        className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-xl transition-all cursor-pointer"
                        title="Delete Year Realm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Assessment Boss Checkpoint Setting */}
                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/80 space-y-1">
                    <label className={labelCls}>Assessment Boss Checkpoint Title</label>
                    <input
                      type="text"
                      value={yr.connectorAssessment || ''}
                      onChange={(e) => updateYear(yr.id, { connectorAssessment: e.target.value })}
                      placeholder="e.g. End of Year Assessment (Leave blank to hide)"
                      className={inputCls}
                    />
                  </div>

                  {/* Stage Quests / Topics List */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-cyan-300 flex items-center gap-1.5">
                        <span>📜 Topic Quests & Missions ({allTopics.length})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => addStageTopic(yr.id)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs rounded-xl border border-cyan-500/30 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Topic Quest</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {allTopics.map((topic) => (
                        <div key={topic.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={topic.title}
                              onChange={(e) => updateStageTopic(yr.id, topic.id, { title: e.target.value })}
                              placeholder="Topic Quest Title"
                              className={`${inputCls} font-bold text-white flex-1`}
                            />
                            <select
                              value={topic.color}
                              onChange={(e) => updateStageTopic(yr.id, topic.id, { color: e.target.value as 'blue' | 'gold' })}
                              className="text-xs font-bold border border-slate-700 rounded-xl px-2 py-1.5 bg-slate-900 text-white cursor-pointer"
                            >
                              <option value="blue">📜 Foundation</option>
                              <option value="gold">⚡ Core Quest</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => deleteStageTopic(yr.id, topic.id)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-xl cursor-pointer"
                              title="Delete Topic Quest"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                              Mission Checklist Objectives (One per line)
                            </label>
                            <textarea
                              value={topic.items.join('\n')}
                              onChange={(e) => updateStageTopic(yr.id, topic.id, { items: linesToArray(e.target.value) })}
                              placeholder="Enter mission checklist items (one per line)..."
                              rows={3}
                              className={textareaCls}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: VICTORY CITADEL */}
      {activeTab === 'citadel' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center gap-2 text-sm font-black text-amber-300">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span>Mastery Citadel & Career Pathways</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelCls}>Further Study Pathways (One per line)</label>
              <textarea
                value={(data.furtherStudy || []).join('\n')}
                onChange={(e) => update({ furtherStudy: linesToArray(e.target.value) })}
                placeholder="e.g. A Level Computer Science&#10;T-Level Digital & Software"
                rows={4}
                className={textareaCls}
              />
            </div>

            <div>
              <label className={labelCls}>Career Paths & Industry Roles (One per line)</label>
              <textarea
                value={(data.careerPaths || []).join('\n')}
                onChange={(e) => update({ careerPaths: linesToArray(e.target.value) })}
                placeholder="e.g. Software Engineer&#10;Cybersecurity Specialist"
                rows={4}
                className={textareaCls}
              />
            </div>

            <div>
              <label className={labelCls}>Core Industry Skills (One per line)</label>
              <textarea
                value={(data.skills || []).join('\n')}
                onChange={(e) => update({ skills: linesToArray(e.target.value) })}
                placeholder="e.g. Problem Solving&#10;Data Analysis&#10;System Design"
                rows={4}
                className={textareaCls}
              />
            </div>

            <div>
              <label className={labelCls}>Continued Passion Note</label>
              <textarea
                value={data.interestNote || ''}
                onChange={(e) => update({ interestNote: e.target.value })}
                placeholder="e.g. A continued passion and love for computational problem solving and coding."
                rows={4}
                className={textareaCls}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MAP TITLE & SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div>
            <label className={labelCls}>Game Map Banner Heading</label>
            <input
              type="text"
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              className={inputCls}
              placeholder="e.g. CS CURRICULUM MAP"
            />
          </div>
        </div>
      )}

      {/* TAB 4: MOVE BOXES & MAP TRAIL LAYOUT */}
      {activeTab === 'layout' && (
        <div className="space-y-4">
          <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl text-xs text-amber-300 font-semibold flex items-center justify-between">
            <span>💡 <strong>Teacher Move Mode Active:</strong> Click and drag any node box or topic label directly on the game map below to customize its position. The SVG trail path will dynamically recalculate to connect them!</span>
          </div>
          <CurriculumMapInteractiveView
            data={data}
            blockId="editor-layout-preview"
            isTeacherMode={true}
            onUpdateData={onChange}
          />
        </div>
      )}

    </div>
  );
}
