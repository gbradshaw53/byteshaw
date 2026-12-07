/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, Layers } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';

interface WeeklyPlannerSettingsHeaderProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  state: WeeklyPlannerState;
}

export function WeeklyPlannerSettingsHeader({ block, onUpdateBlock, state }: WeeklyPlannerSettingsHeaderProps) {
  const { editTab, setEditTab } = state;

  return (
    <>
          <div className="flex flex-col xl:flex-row xl:items-center justify-between border-b border-indigo-100 pb-4 gap-4">
            <div>
              <span className="text-sm font-black text-indigo-950 uppercase tracking-wider block">Weekly Planner Configuration</span>
              <span className="text-xs text-slate-500 font-semibold mt-0.5 block">Manage lessons, sequence chronology, organize syllabus, and select theme.</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="flex items-center gap-2.5 bg-white border border-indigo-100 px-3 py-1.5 rounded-xl shadow-3xs">
                <span className="text-xs text-indigo-950 font-bold uppercase tracking-wider">Planner Title:</span>
                <input
                  type="text"
                  value={block.weeklyPlannerData.title}
                  onChange={(e) => {
                    onUpdateBlock({
                      ...block,
                      weeklyPlannerData: {
                        ...block.weeklyPlannerData!,
                        title: e.target.value,
                      },
                    });
                  }}
                  className="border border-indigo-100 rounded-lg px-2.5 py-1 text-xs bg-slate-50 font-bold w-40 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  placeholder="Planner Title"
                />
              </div>
              <div className="flex items-center gap-2.5 bg-white border border-indigo-100 px-3 py-1.5 rounded-xl shadow-3xs">
                <span className="text-xs text-indigo-950 font-bold uppercase tracking-wider">Widget Title:</span>
                <input
                  type="text"
                  value={block.title}
                  onChange={(e) => {
                    onUpdateBlock({
                      ...block,
                      title: e.target.value,
                      weeklyPlannerData: {
                        ...block.weeklyPlannerData!,
                        title: e.target.value,
                      }
                    });
                  }}
                  className="border border-indigo-100 rounded-lg px-2.5 py-1 text-xs bg-slate-50 font-bold w-40 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  placeholder="Widget Title"
                />
              </div>
              <div className="flex items-center gap-2.5 bg-white border border-indigo-100 px-3 py-1.5 rounded-xl shadow-3xs">
                <span className="text-xs text-indigo-950 font-bold uppercase tracking-wider">Theme:</span>
                <select
                  value={block.weeklyPlannerData.theme || 'fun'}
                  onChange={(e) => {
                    onUpdateBlock({
                      ...block,
                      weeklyPlannerData: {
                        ...block.weeklyPlannerData!,
                        theme: e.target.value as 'fun' | 'playful' | 'clean' | 'teen' | 'modern' | 'dark-pop' | 'artistic' | 'technology' | 'cubism' | 'monet' | 'futuristic',
                      }
                    });
                  }}
                  className="border border-indigo-100 rounded-lg px-2.5 py-1 text-xs bg-slate-50 font-bold w-28 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                >
                  <option value="fun">Fun</option>
                  <option value="playful">Playful</option>
                  <option value="teen">Teenager</option>
                  <option value="clean">Corporate</option>
                  <option value="modern">Modern</option>
                  <option value="dark-pop">Dark Pop</option>
                  <option value="artistic">Artistic</option>
                  <option value="technology">Technology</option>
                  <option value="cubism">Cubism</option>
                  <option value="monet">Monet</option>
                  <option value="futuristic">Futuristic</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section/Task Navigation Tabs */}
          <div className="flex border-b border-slate-200/80 gap-1 overflow-x-auto pb-px shrink-0">
            <button
              type="button"
              onClick={() => setEditTab('weeks')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-black rounded-t-xl border-t border-x -mb-px transition-all duration-150 cursor-pointer ${
                editTab === 'weeks'
                  ? 'bg-white border-slate-200 border-b-transparent text-indigo-700 shadow-3xs'
                  : 'bg-transparent border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/30'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>1. Syllabus Content & Sequencing</span>
            </button>
            <button
              type="button"
              onClick={() => setEditTab('settings')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-black rounded-t-xl border-t border-x -mb-px transition-all duration-150 cursor-pointer ${
                editTab === 'settings'
                  ? 'bg-white border-slate-200 border-b-transparent text-indigo-700 shadow-3xs'
                  : 'bg-transparent border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/30'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>2. Configure Terms & Structure</span>
            </button>
          </div>

    </>
  );
}
