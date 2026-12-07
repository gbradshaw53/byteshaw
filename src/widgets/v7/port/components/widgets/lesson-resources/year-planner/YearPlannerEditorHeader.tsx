// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of YearPlannerEditor.tsx (which was over the project's
// 500-line convention) — the top bar (title + Export/Reset buttons),
// the General Settings row (Planner Title/Description/Default View),
// and the main tabbed navigation bar, extracted verbatim.

import React from 'react';
import { CalendarRange, Edit3, RotateCcw, Printer, Calendar, Layers, BookOpen } from 'lucide-react';
import { YearPlannerData } from '../../../../types';

export type YearPlannerEditorTab = 'weeks' | 'dates' | 'topics' | 'sow';

interface YearPlannerEditorHeaderProps {
  onOpenExport?: () => void;
  handleResetDefaults: () => void;
  data: YearPlannerData;
  handleUpdateTitle: (title: string) => void;
  handleUpdateDescription: (description: string) => void;
  onUpdateBlock: (updatedBlock: any) => void;
  block: any;
  activeEditorTab: YearPlannerEditorTab;
  setActiveEditorTab: (tab: YearPlannerEditorTab) => void;
}

export function YearPlannerEditorHeader({
  onOpenExport, handleResetDefaults, data, handleUpdateTitle, handleUpdateDescription, onUpdateBlock, block,
  activeEditorTab, setActiveEditorTab,
}: YearPlannerEditorHeaderProps) {
  return (
    <>
      {/* Editor Top Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md">
            <Edit3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">Edit Academic Year Planner</h2>
            <p className="text-xs text-slate-500">Configure terms, dates, allocated topics, and weekly lesson plans</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenExport && (
            <button
              type="button"
              onClick={onOpenExport}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all cursor-pointer hover:scale-105 active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Export / Print</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 dark:bg-slate-800 dark:hover:bg-red-950/40 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
          </button>
        </div>
      </div>

      {/* General Settings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Planner Title</label>
          <input
            type="text"
            value={data.title || ''}
            onChange={(e) => handleUpdateTitle(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
          <input
            type="text"
            value={data.description || ''}
            onChange={(e) => handleUpdateDescription(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Default Display View</label>
          <select
            value={data.defaultDisplayOption || data.defaultViewMode || 'table'}
            onChange={(e) => onUpdateBlock({
              ...block,
              yearPlannerData: {
                ...data,
                defaultDisplayOption: e.target.value,
                defaultViewMode: e.target.value
              }
            })}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="table">📊 Weekly Table View</option>
            <option value="cards">🎴 Grid Cards View</option>
            <option value="matrix">🗓️ Academic Year Matrix View</option>
          </select>
        </div>
      </div>

      {/* Main Tabbed Navigation Bar (Styled to match screenshot) */}
      <div className="w-full bg-[#0b0f19] p-1.5 rounded-[20px] border border-slate-800/80 flex items-center gap-1.5 overflow-x-auto shadow-md">
        <button
          type="button"
          onClick={() => setActiveEditorTab('weeks')}
          className={`px-4 py-2 rounded-[14px] text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 ${
            activeEditorTab === 'weeks'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/50'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <CalendarRange className="w-4 h-4" />
          <span>Weekly Planning</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveEditorTab('dates')}
          className={`px-4 py-2 rounded-[14px] text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 ${
            activeEditorTab === 'dates'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/50'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Dates & Terms Calendar</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveEditorTab('topics')}
          className={`px-4 py-2 rounded-[14px] text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 ${
            activeEditorTab === 'topics'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/50'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Topics & Schemes of Work</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveEditorTab('sow')}
          className={`px-4 py-2 rounded-[14px] text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 ${
            activeEditorTab === 'sow'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/50'
              : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Schemes of Work</span>
        </button>
      </div>
    </>
  );
}
