/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, Palette, Layers, Printer, Check, Download, Copy } from 'lucide-react';
import { WeeklyPlannerWeek } from '../../../../types';
import { ExportStyleTheme, ThemeConfig } from './weeklyPlannerExportThemes';

interface ExportControlsPanelProps {
  weeks: WeeklyPlannerWeek[];
  exportScope: 'current-week' | 'current-filter' | 'all';
  setExportScope: (scope: 'current-week' | 'current-filter' | 'all') => void;
  exportStyle: ExportStyleTheme;
  setExportStyle: (style: ExportStyleTheme) => void;
  theme: ThemeConfig;
  includeCompletedStatus: boolean;
  setIncludeCompletedStatus: (v: boolean) => void;
  includeObjectives: boolean;
  setIncludeObjectives: (v: boolean) => void;
  includeLinks: boolean;
  setIncludeLinks: (v: boolean) => void;
  handleExportPDF: () => void;
  handleDownloadWord: () => void;
  handleCopyForOneNote: () => void;
  wordCopied: boolean;
  oneNoteCopied: boolean;
  // "Push to OneNote" (Graph API) is currently pulled from the UI (see the
  // comment where its card used to render, further down) — its handler
  // still exists in WeeklyPlannerExportModal.tsx and still gets passed
  // down here, so these stay optional/accepted rather than requiring a
  // matching change there too.
  handlePushToOneNote?: () => void;
  onenotePushStatus?: 'idle' | 'loading' | 'success' | 'error';
}

/** The left-hand settings column of WeeklyPlannerExportModal: scope, theme, content options, and output actions. */
export function ExportControlsPanel({
  weeks, exportScope, setExportScope, exportStyle, setExportStyle, theme,
  includeCompletedStatus, setIncludeCompletedStatus,
  includeObjectives, setIncludeObjectives,
  includeLinks, setIncludeLinks,
  handleExportPDF, handleDownloadWord, handleCopyForOneNote,
  wordCopied, oneNoteCopied,
}: ExportControlsPanelProps) {
  return (
    <div className="lg:col-span-5 xl:col-span-4 space-y-5 flex flex-col">
      {/* 1. Scope Selection */}
      <div className="space-y-2.5 bg-white dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <label className="block text-xs font-black uppercase text-indigo-950 dark:text-indigo-200 tracking-wider flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>1. Select Export Scope</span>
        </label>

        <div className="space-y-1.5">
          <label
            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
              exportScope === 'current-week'
                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-950 dark:text-indigo-200 shadow-xs'
                : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
            }`}
          >
            <input
              type="radio"
              name="scope"
              value="current-week"
              checked={exportScope === 'current-week'}
              onChange={() => setExportScope('current-week')}
              className="accent-indigo-600 cursor-pointer"
            />
            <span>Current Active Week Only</span>
          </label>

          <label
            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
              exportScope === 'current-filter'
                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-950 dark:text-indigo-200 shadow-xs'
                : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
            }`}
          >
            <input
              type="radio"
              name="scope"
              value="current-filter"
              checked={exportScope === 'current-filter'}
              onChange={() => setExportScope('current-filter')}
              className="accent-indigo-600 cursor-pointer"
            />
            <span>Current Filtered Selection</span>
          </label>

          <label
            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
              exportScope === 'all'
                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-950 dark:text-indigo-200 shadow-xs'
                : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
            }`}
          >
            <input
              type="radio"
              name="scope"
              value="all"
              checked={exportScope === 'all'}
              onChange={() => setExportScope('all')}
              className="accent-indigo-600 cursor-pointer"
            />
            <span>Full Plan ({weeks.length} Weeks)</span>
          </label>
        </div>
      </div>

      {/* 2. Visual Style Theme Selector Dropdown */}
      <div className="space-y-2 bg-white dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <label className="block text-xs font-black uppercase text-indigo-950 dark:text-indigo-200 tracking-wider flex items-center gap-1.5">
          <Palette className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>2. Choose Visual Document Theme</span>
        </label>

        <select
          value={exportStyle}
          onChange={(e) => setExportStyle(e.target.value as ExportStyleTheme)}
          className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
        >
          <optgroup label="✨ Clean Themes (No Top Colored Bar)">
            <option value="clean-minimal">📄 Clean Minimalist (No Top Bar)</option>
            <option value="slate-editorial">📰 Slate Editorial (No Top Bar)</option>
            <option value="serif-monograph">📜 Classic Monograph (No Top Bar)</option>
            <option value="emerald-clean">🌿 Emerald Clean (No Top Bar)</option>
            <option value="nordic-slate">❄️ Nordic Slate (No Top Bar)</option>
            <option value="warm-paper">📜 Warm Neutral (No Top Bar)</option>
          </optgroup>
          <optgroup label="🎨 Banner Themes (Colored Top Bar)">
            <option value="modern">💼 Modern Executive (Top Banner)</option>
            <option value="classic">🎓 Classic Academic (Top Banner)</option>
            <option value="vibrant">🎨 Vibrant Classroom (Top Banner)</option>
          </optgroup>
        </select>

        <p className="text-[10.5px] text-slate-500 dark:text-slate-400 font-medium italic mt-1">
          {theme.desc}
        </p>
      </div>

      {/* 3. Included Content Checkboxes */}
      <div className="space-y-2 bg-white dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <label className="block text-xs font-black uppercase text-indigo-950 dark:text-indigo-200 tracking-wider flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>3. Content Options</span>
        </label>

        <div className="space-y-2.5 pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeCompletedStatus}
              onChange={(e) => setIncludeCompletedStatus(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-indigo-600 rounded cursor-pointer"
            />
            <div>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 block">
                Include Completion Checkboxes & Status
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                Shows checkboxes (☐ / ☑️) for student progress tracking.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeObjectives}
              onChange={(e) => setIncludeObjectives(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-indigo-600 rounded cursor-pointer"
            />
            <div>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 block">
                Include Learning Objectives & Targets
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                Renders weekly target callout boxes.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeLinks}
              onChange={(e) => setIncludeLinks(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-indigo-600 rounded cursor-pointer"
            />
            <div>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 block">
                Include Material Links & Widgets
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                Lists external URLs and linked interactive tools.
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* 4. Export Actions */}
      <div className="space-y-2.5 pt-1">
        <label className="block text-xs font-black uppercase text-indigo-950 dark:text-indigo-200 tracking-wider">
          4. Choose Output Action
        </label>

        <div className="grid grid-cols-1 gap-2.5">
          {/* PDF Option */}
          <div className="p-3 bg-gradient-to-r from-indigo-50/80 to-blue-50/60 dark:from-indigo-950/40 dark:to-blue-950/30 border border-indigo-200 dark:border-indigo-800/60 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-xs shadow-xs shrink-0">
                PDF
              </div>
              <div>
                <h4 className="text-xs font-black text-indigo-950 dark:text-indigo-100">PDF Document</h4>
                <p className="text-[10px] text-indigo-700 dark:text-indigo-300 font-medium">Print or Save as Vector PDF</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportPDF}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1.5 shrink-0 active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>

          {/* Word Option */}
          <div className="p-3 bg-gradient-to-r from-blue-50/80 to-sky-50/60 dark:from-blue-950/40 dark:to-sky-950/30 border border-blue-200 dark:border-blue-800/60 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-700 text-white font-black flex items-center justify-center text-xs shadow-xs shrink-0">
                W
              </div>
              <div>
                <h4 className="text-xs font-black text-blue-950 dark:text-blue-100">Microsoft Word</h4>
                <p className="text-[10px] text-blue-700 dark:text-blue-300 font-medium">Download .doc file</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadWord}
              className={`px-3.5 py-2 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1.5 shrink-0 active:scale-95 ${
                wordCopied ? 'bg-emerald-600' : 'bg-blue-700 hover:bg-blue-800'
              }`}
            >
              {wordCopied ? <Check className="w-3.5 h-3.5 stroke-[3px]" /> : <Download className="w-3.5 h-3.5" />}
              <span>{wordCopied ? 'Downloaded!' : 'Download .doc'}</span>
            </button>
          </div>

          {/* OneNote Option */}
          <div className="p-3 bg-gradient-to-r from-purple-50/80 to-fuchsia-50/60 dark:from-purple-950/40 dark:to-fuchsia-950/30 border border-purple-200 dark:border-purple-800/60 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-700 text-white font-black flex items-center justify-center text-xs shadow-xs shrink-0">
                N
              </div>
              <div>
                <h4 className="text-xs font-black text-purple-950 dark:text-purple-100">Microsoft OneNote</h4>
                <p className="text-[10px] text-purple-700 dark:text-purple-300 font-medium">Copy Rich HTML Table</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyForOneNote}
              className={`px-3.5 py-2 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1.5 shrink-0 active:scale-95 ${
                oneNoteCopied ? 'bg-emerald-600' : 'bg-purple-700 hover:bg-purple-800'
              }`}
            >
              {oneNoteCopied ? <Check className="w-3.5 h-3.5 stroke-[3px]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{oneNoteCopied ? 'Copied!' : 'Copy Table'}</span>
            </button>
          </div>

          {/* "Push directly to OneNote" (Microsoft Graph) intentionally
          removed from the UI — it worked (created a real page, no admin-
          consent block), but the page always rendered at a fixed narrow
          width no server/client-side fix changed, across several
          different approaches, and there was no way to verify any fix
          against a real OneNote render before shipping it. The handler
          (WeeklyPlannerExportModal.tsx's handlePushToOneNote),
          msGraphExportAuth.ts, and the server route
          (oneNoteExportRoutes.ts) are all left in place — re-adding this
          card is the only step needed to bring it back if the width issue
          gets solved later. */}
        </div>
      </div>
    </div>
  );
}
