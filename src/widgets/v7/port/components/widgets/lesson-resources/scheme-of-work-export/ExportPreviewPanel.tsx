import React from 'react';
import { SchemeOfWorkUnit } from '../../../../types';
import { ThemeConfig } from './sowExportThemes';

type PreviewMode = 'onenote' | 'pdf' | 'word';

interface ExportPreviewPanelProps {
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
  unitsToExport: SchemeOfWorkUnit[];
  theme: ThemeConfig;
  activePreviewHtml: string;
}

export function ExportPreviewPanel({ previewMode, setPreviewMode, unitsToExport, theme, activePreviewHtml }: ExportPreviewPanelProps) {
  return (
    <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-4 md:p-6 flex flex-col overflow-hidden">
      {/* Preview Toolbar Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Live Preview Mode:
          </span>
          <div className="inline-flex p-0.5 bg-slate-200 dark:bg-slate-800 rounded-lg text-xs font-bold">
            <button
              onClick={() => setPreviewMode('onenote')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                previewMode === 'onenote'
                  ? 'bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              OneNote / HTML
            </button>
            <button
              onClick={() => setPreviewMode('word')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                previewMode === 'word'
                  ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Word (Narrow Margins)
            </button>
            <button
              onClick={() => setPreviewMode('pdf')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                previewMode === 'pdf'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              PDF Page
            </button>
          </div>
        </div>

        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          {unitsToExport.length} unit(s) • {unitsToExport.reduce((acc, u) => acc + u.lessons.length, 0)} lesson(s)
        </span>
      </div>

      {/* Document Render Container */}
      <div className="flex-1 bg-white rounded-2xl shadow-inner border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        <iframe
          srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body { margin: 0; padding: 20px; font-family: ${theme.fontFamily}; background-color: #ffffff; color: #0f172a; }</style></head><body>${activePreviewHtml}</body></html>`}
          className="w-full h-full border-0 flex-1 min-h-[500px]"
          title="Scheme of Work Live Preview"
        />
      </div>
    </div>
  );
}
