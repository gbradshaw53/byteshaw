/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of LessonPlannerBlock.tsx (which was over the project's
// 500-line convention) — the "Lesson Planner Widget Settings" panel
// (title + theme toggle) shown when a teacher is editing this widget's
// own settings, extracted verbatim.

import React from 'react';
import { Sparkles, Sun, Moon } from 'lucide-react';
import { CurriculumBlock, LessonPlannerData } from '../../../../types';

interface LessonPlannerWidgetSettingsPanelProps {
  isLight: boolean;
  block: CurriculumBlock;
  data: LessonPlannerData;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  updateData: (fields: Partial<LessonPlannerData>) => void;
}

export function LessonPlannerWidgetSettingsPanel({ isLight, block, data, onUpdateBlock, updateData }: LessonPlannerWidgetSettingsPanelProps) {
  return (
    <div className={`${isLight ? 'bg-amber-50 border-b border-amber-200' : 'bg-amber-950/60 border-b border-amber-500/40'} p-4 space-y-3`}>
      <div className={`flex items-center gap-2 ${isLight ? 'text-amber-800' : 'text-amber-400'} font-black text-xs uppercase tracking-wider`}>
        <Sparkles className="w-4 h-4" />
        <span>Lesson Planner Widget Settings</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={`block text-xs font-extrabold ${isLight ? 'text-amber-900' : 'text-amber-200/90'} mb-1`}>Widget Title</label>
          <input
            type="text"
            value={block.title || ''}
            onChange={(e) => {
              const newTitle = e.target.value;
              onUpdateBlock({
                ...block,
                title: newTitle,
                lessonPlannerData: { ...data, subjectTopic: newTitle }
              });
            }}
            placeholder="e.g. Lesson Plan: Network Topologies"
            className={`w-full ${isLight ? 'bg-white border-amber-300 text-slate-900 focus:border-amber-500' : 'bg-slate-900 border-amber-500/50 text-slate-100 focus:border-amber-400'} border rounded-xl px-3.5 py-2 text-sm font-bold focus:outline-none`}
          />
        </div>
        <div>
          <label className={`block text-xs font-extrabold ${isLight ? 'text-amber-900' : 'text-amber-200/90'} mb-1`}>Appearance Theme</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => updateData({ theme: 'dark' })}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                !isLight ? 'bg-amber-500 text-slate-950 shadow-sm font-extrabold' : isLight ? 'bg-white text-slate-700 border border-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark Mode</span>
            </button>
            <button
              type="button"
              onClick={() => updateData({ theme: 'light' })}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isLight ? 'bg-amber-500 text-slate-950 shadow-sm font-extrabold' : 'bg-slate-900 text-slate-300 border border-slate-700'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light Mode</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
