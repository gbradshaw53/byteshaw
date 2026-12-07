/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Code, 
  GraduationCap, 
  Layers, 
  RotateCcw, 
  CheckCircle2, 
  BookOpen, 
  Table, 
  Sparkles, 
  FileText, 
  Copy, 
  Check, 
  Calculator,
  HelpCircle,
  ShieldAlert,
  FolderOpen,
  ArrowRight,
  Grid
} from 'lucide-react';
import { CurriculumBlock } from '../../../types';
import { PYTHON_CODE } from './aqaPaper1Code';
import { useAqaPaper1Guide } from './useAqaPaper1Guide';
import { AqaPaper1WalkthroughStart } from './AqaPaper1WalkthroughStart';
import { AqaPaper1WalkthroughMore } from './AqaPaper1WalkthroughMore';
import { AqaPaper1SimulatorTab } from './AqaPaper1SimulatorTab';
import { AqaPaper1CodeTabs } from './AqaPaper1CodeTabs';
import { AqaPaper1ExamTasksTab } from './AqaPaper1ExamTasksTab';

export interface TileData {
  symbol: string;
  points: number;
}

export interface PileData {
  tiles: TileData[];
  max: number;
  bonus: number;
}

export interface PlayerData {
  name: string;
  score: number;
}

export function AqaPaper1GuideBlock({ block }: { block?: CurriculumBlock }) {
  const s = useAqaPaper1Guide({ block });
  const { activeTab, setActiveTab, walkthroughStep, setWalkthroughStep } = s;
  return (
    <div className="w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans">
      {/* Header */}
      <div className="p-4 md:p-6 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-tr from-rose-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/20">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold tracking-tight text-white">
                AQA A-Level CS Paper 1 (June 2027)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-semibold border border-rose-500/30">
                Preliminary Material: Piles O' Tiles
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Interactive Preliminary Material Walkthrough • 2D Simulator • Python Code Explorer • OOP/UML • Section D Practice
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('walkthrough')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === 'walkthrough' ? 'bg-rose-600 text-white shadow font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Preliminary Material Walkthrough</span>
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === 'simulator' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Game Simulator</span>
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === 'code' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>Skeleton Code</span>
          </button>
          <button
            onClick={() => setActiveTab('uml')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === 'uml' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>UML & OOP</span>
          </button>
          <button
            onClick={() => setActiveTab('exam_tasks')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === 'exam_tasks' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Section D Tasks</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-4 md:p-6 space-y-6">
        {/* TAB 1: PRELIMINARY MATERIAL WALKTHROUGH */}
        {activeTab === 'walkthrough' && (
          <div className="space-y-6">
            {/* Walkthrough Header & Stepper Bar */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                    Interactive Workbook & Guide
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    Working Through the AQA Preliminary Material
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                    Master every line of code, data structure, mathematical formula, file parsing mechanic, and OOP relationship in the 2027 *Piles O' Tiles* Skeleton Program before your exam.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('simulator')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow transition"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>Launch Simulator</span>
                  </button>
                </div>
              </div>

              {/* Step Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-800/80">
                {[
                  { num: 1, title: 'Game Rules & Loop', icon: Gamepad2 },
                  { num: 2, title: 'Coordinate Mapping', icon: Grid },
                  { num: 3, title: 'OOP & Classes', icon: Layers },
                  { num: 4, title: 'File Format (game1)', icon: FolderOpen },
                  { num: 5, title: 'Traps & Unused Code', icon: ShieldAlert },
                  { num: 6, title: 'Section D Strategy', icon: Sparkles }
                ].map((s) => {
                  const Icon = s.icon;
                  const isActive = walkthroughStep === s.num;
                  return (
                    <button
                      key={s.num}
                      onClick={() => setWalkthroughStep(s.num)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                        isActive
                          ? 'bg-rose-950/80 border-rose-500 text-rose-200 shadow-lg ring-1 ring-rose-500/50'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg ${isActive ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider opacity-70">Step {s.num}</div>
                        <div className="text-xs font-semibold truncate">{s.title}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 1: GAME RULES & LOOP */}
            <AqaPaper1WalkthroughStart s={s} />

            {/* STEP 3: OOP & CLASSES */}
            <AqaPaper1WalkthroughMore s={s} />
          </div>
        )}

        {/* TAB 2: INTERACTIVE SIMULATOR */}
        <AqaPaper1SimulatorTab s={s} />

        {/* TAB 3: CODE EXPLORER */}
        <AqaPaper1CodeTabs s={s} />

        {/* TAB 5: SECTION D PRACTICE TASKS */}
        <AqaPaper1ExamTasksTab s={s} />
      </div>
    </div>
  );
}
