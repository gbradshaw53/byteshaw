import React, { useState } from 'react';
import { Maximize2, Minimize2, ZoomIn, ZoomOut, Eye } from 'lucide-react';
import { LessonPlannerPageOrientation } from './lessonPlannerExportContext';

interface ExportPreviewPanelProps {
  htmlContent: string;
  previewMode: 'onenote' | 'word' | 'pdf';
  setPreviewMode: (mode: 'onenote' | 'word' | 'pdf') => void;
  isFullscreen: boolean;
  setIsFullscreen: (v: boolean) => void;
  pageOrientation: LessonPlannerPageOrientation;
}

export function ExportPreviewPanel({
  htmlContent,
  previewMode,
  setPreviewMode,
  isFullscreen,
  setIsFullscreen,
  pageOrientation,
}: ExportPreviewPanelProps) {
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 15, 160));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 15, 60));

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
      {/* Top Preview Controls Bar */}
      <div className="py-2 px-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shadow-sm z-10 flex-wrap gap-2">
        {/* Preview View Modes */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs font-semibold">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-2 flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            Preview:
          </span>
          <button
            onClick={() => setPreviewMode('onenote')}
            className={`px-3 py-1 rounded-md transition-all ${
              previewMode === 'onenote'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-bold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            OneNote / Web
          </button>
          <button
            onClick={() => setPreviewMode('word')}
            className={`px-3 py-1 rounded-md transition-all ${
              previewMode === 'word'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 font-bold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Word (.doc)
          </button>
          <button
            onClick={() => setPreviewMode('pdf')}
            className={`px-3 py-1 rounded-md transition-all ${
              previewMode === 'pdf'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Print / PDF
          </button>
        </div>

        {/* Zoom & Fullscreen Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg text-xs">
            <button
              onClick={handleZoomOut}
              className="p-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="w-12 text-center font-mono font-medium text-slate-700 dark:text-slate-300 text-[11px]">
              {zoomLevel}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Preview Container */}
      <div className="flex-1 overflow-auto p-4 md:p-8 flex justify-center bg-slate-100 dark:bg-slate-950">
        <div
          className="transition-all duration-200 origin-top shadow-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 overflow-hidden max-w-full"
          style={{
            transform: `scale(${zoomLevel / 100})`,
            // The Print/PDF and Word HTML both widen themselves (via
            // max-width/@page size) when "Landscape (all pages)" is
            // selected, so the preview frame has to widen to match —
            // otherwise a genuinely wider document just gets clipped by a
            // frame still sized for portrait.
            width: previewMode === 'word'
              ? (pageOrientation === 'landscape-all' ? '297mm' : '210mm')
              : (pageOrientation === 'landscape-all' ? '1200px' : '900px'),
            minHeight: '600px',
            margin: zoomLevel < 100 ? '0 auto' : undefined,
          }}
        >
          <iframe
            title="Lesson Planner Export Preview"
            srcDoc={htmlContent}
            className="w-full h-full min-h-[750px] border-none bg-white"
          />
        </div>
      </div>
    </div>
  );
}
