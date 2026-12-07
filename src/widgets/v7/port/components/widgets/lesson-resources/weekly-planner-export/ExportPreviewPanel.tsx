/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Maximize2, Minimize2, X, Printer, Download, Copy } from 'lucide-react';
import { WeeklyPlannerWeek } from '../../../../types';
import { ThemeConfig } from './weeklyPlannerExportThemes';

type PreviewMode = 'pdf' | 'word' | 'onenote';

interface ExportPreviewPanelProps {
  selectedWeeks: WeeklyPlannerWeek[];
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
  zoomLevel: number;
  setZoomLevel: (level: number) => void;
  isExpandedPreview: boolean;
  setIsExpandedPreview: (v: boolean) => void;
  activePreviewHtml: string;
  theme: ThemeConfig;
  handleExportPDF: () => void;
  handleDownloadWord: () => void;
  handleCopyForOneNote: () => void;
}

/** The right-hand document preview column of WeeklyPlannerExportModal: mode tabs, zoom/fullscreen controls, and the paper canvas. */
export function ExportPreviewPanel({
  selectedWeeks, previewMode, setPreviewMode, zoomLevel, setZoomLevel,
  isExpandedPreview, setIsExpandedPreview, activePreviewHtml, theme,
  handleExportPDF, handleDownloadWord, handleCopyForOneNote,
}: ExportPreviewPanelProps) {
  return (
    <div className="lg:col-span-7 xl:col-span-8 space-y-3 flex flex-col">
      {/* Control Bar above Preview */}
      <div className="flex items-center justify-between flex-wrap gap-2 bg-white dark:bg-slate-800/80 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Document Preview</span>
          </span>
          <span className="text-[10px] font-extrabold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded-md hidden sm:inline-block">
            {selectedWeeks.length} {selectedWeeks.length === 1 ? 'Week' : 'Weeks'}
          </span>
        </div>

        {/* Preview Mode Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setPreviewMode('pdf')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              previewMode === 'pdf'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            📄 PDF
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('word')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              previewMode === 'word'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            📝 Word
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('onenote')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              previewMode === 'onenote'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            📋 OneNote
          </button>
        </div>

        {/* Zoom & Lightbox Toggle */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase hidden md:inline">Zoom:</span>
          {[100, 85, 70].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setZoomLevel(level)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold cursor-pointer border ${
                zoomLevel === level
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {level}%
            </button>
          ))}

          <button
            type="button"
            onClick={() => setIsExpandedPreview(!isExpandedPreview)}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg cursor-pointer transition-colors border border-slate-200 dark:border-slate-700 ml-1"
            title={isExpandedPreview ? 'Minimize Preview' : 'Expand Preview Fullscreen'}
          >
            {isExpandedPreview ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Document Paper Canvas Box */}
      <div
        className={`border border-slate-300 dark:border-slate-700/80 rounded-2xl p-4 sm:p-6 bg-slate-200/80 dark:bg-slate-950/90 shadow-inner overflow-auto flex justify-center items-start transition-all ${
          isExpandedPreview ? 'fixed inset-4 z-[10000] bg-slate-900/95 p-8 max-h-none rounded-3xl' : 'max-h-[580px] min-h-[480px] flex-1'
        }`}
      >
        {isExpandedPreview && (
          <button
            type="button"
            onClick={() => setIsExpandedPreview(false)}
            className="absolute top-6 right-6 p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl shadow-lg cursor-pointer border border-slate-600 flex items-center gap-1.5 text-xs font-bold z-[10001]"
          >
            <X className="w-4 h-4" />
            <span>Exit Fullscreen</span>
          </button>
        )}

        {/* Realistic Paper Sheet */}
        <div
          style={{
            transform: zoomLevel !== 100 ? `scale(${zoomLevel / 100})` : undefined,
            transformOrigin: 'top center',
            width: '100%',
            maxWidth: '820px',
          }}
          className="bg-white text-slate-900 shadow-2xl rounded-md p-6 sm:p-10 border border-slate-200 select-text my-2"
        >
          <div dangerouslySetInnerHTML={{ __html: activePreviewHtml }} />
        </div>
      </div>

      <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5 rounded-xl flex items-center justify-between">
        <span className="font-medium">
          Preview Mode: <strong>{previewMode.toUpperCase()}</strong> • Theme: <strong>{theme.name}</strong>
        </span>

        {previewMode === 'pdf' && (
          <button
            type="button"
            onClick={handleExportPDF}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Document</span>
          </button>
        )}

        {previewMode === 'word' && (
          <button
            type="button"
            onClick={handleDownloadWord}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .doc</span>
          </button>
        )}

        {previewMode === 'onenote' && (
          <button
            type="button"
            onClick={handleCopyForOneNote}
            className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Table</span>
          </button>
        )}
      </div>
    </div>
  );
}
