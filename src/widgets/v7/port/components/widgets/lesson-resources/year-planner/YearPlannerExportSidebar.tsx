import React from 'react';
import {
  Printer, Download, Copy, FileText, Table, Check, Sparkles, BookOpen,
  LayoutGrid, Grid3X3, RectangleHorizontal, RectangleVertical, Image
} from 'lucide-react';
import { SectionConfig } from '../../../../types';

interface YearPlannerExportSidebarProps {
  exportLayout: 'table' | 'small_table' | 'matrix' | 'cards' | 'poster';
  setExportLayout: (layout: 'table' | 'small_table' | 'matrix' | 'cards' | 'poster') => void;
  exportStyle?: 'modern' | 'academic' | 'pastel' | 'emerald' | 'violet' | 'ocean' | 'amber' | 'mono';
  setExportStyle?: (style: 'modern' | 'academic' | 'pastel' | 'emerald' | 'violet' | 'ocean' | 'amber' | 'mono') => void;
  pageOrientation: 'landscape' | 'portrait';
  setPageOrientation: (orientation: 'landscape' | 'portrait') => void;
  pageBreakAfterTerm: boolean;
  setPageBreakAfterTerm: (val: boolean) => void;
  selectedYearKey: string;
  setSelectedYearKey: (key: string) => void;
  selectedTermScope: string;
  setSelectedTermScope: (scope: string) => void;
  includeEvents: boolean;
  setIncludeEvents: (val: boolean) => void;
  availableEventTypes: { id: string; name: string; color: string }[];
  includedEventTypeIds: Set<string>;
  toggleEventTypeId: (id: string) => void;
  includeObjectives: boolean;
  setIncludeObjectives: (val: boolean) => void;
  includeActivities: boolean;
  setIncludeActivities: (val: boolean) => void;
  includeAssessment: boolean;
  setIncludeAssessment: (val: boolean) => void;
  activeYearOptions: { key: string; title: string }[];
  activeYearConfig?: SectionConfig;
  copied: boolean;
  copiedOneNote?: boolean;
  handlePrint: () => void;
  handleDownloadHtml: () => void;
  handleCopyHtml: () => void;
  handleCopyToOneNote?: () => void;
  handleDownloadCsv: () => void;
}

export const YearPlannerExportSidebar: React.FC<YearPlannerExportSidebarProps> = ({
  exportLayout,
  setExportLayout,
  exportStyle = 'modern',
  setExportStyle,
  pageOrientation,
  setPageOrientation,
  pageBreakAfterTerm,
  setPageBreakAfterTerm,
  selectedYearKey,
  setSelectedYearKey,
  selectedTermScope,
  setSelectedTermScope,
  includeEvents,
  setIncludeEvents,
  availableEventTypes = [],
  includedEventTypeIds,
  toggleEventTypeId,
  includeObjectives,
  setIncludeObjectives,
  includeActivities,
  setIncludeActivities,
  includeAssessment,
  setIncludeAssessment,
  activeYearOptions = [],
  activeYearConfig,
  copied = false,
  copiedOneNote = false,
  handlePrint,
  handleDownloadHtml,
  handleCopyHtml,
  handleCopyToOneNote,
  handleDownloadCsv,
}) => {
  return (
    <div className="lg:col-span-4 p-5 border-r border-slate-200 dark:border-slate-800 overflow-y-auto space-y-5 bg-white dark:bg-slate-900 text-left">
      {/* Layout Style Chips */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
          <LayoutGrid className="w-3.5 h-3.5 text-indigo-600" /> Layout Style
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setExportLayout('matrix')}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[11px] transition-all cursor-pointer ${
              exportLayout === 'matrix'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold ring-1 ring-indigo-500'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Matrix Grid</span>
          </button>

          <button
            type="button"
            onClick={() => setExportLayout('table')}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[11px] transition-all cursor-pointer ${
              exportLayout === 'table'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold ring-1 ring-indigo-500'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Table className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Detailed Table</span>
          </button>

          <button
            type="button"
            onClick={() => setExportLayout('small_table')}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[11px] transition-all cursor-pointer ${
              exportLayout === 'small_table'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold ring-1 ring-indigo-500'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Table className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Compact Table</span>
          </button>

          <button
            type="button"
            onClick={() => setExportLayout('cards')}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[11px] transition-all cursor-pointer ${
              exportLayout === 'cards'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold ring-1 ring-indigo-500'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Cards Grid</span>
          </button>

          <button
            type="button"
            onClick={() => setExportLayout('poster')}
            className={`col-span-2 px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[11px] transition-all cursor-pointer ${
              exportLayout === 'poster'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold ring-1 ring-indigo-500'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Image className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Poster — big topic-timeline overview, no lesson detail</span>
          </button>
        </div>
      </div>

      {/* Visual Theme Style Selector */}
      {setExportStyle && (
        <div className="space-y-1.5">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Color Theme &amp; Style
          </span>
          <div className="grid grid-cols-3 gap-1.5 text-[10.5px]">
            <button
              type="button"
              onClick={() => setExportStyle('modern')}
              className={`px-2 py-1 rounded-lg border text-center font-semibold transition-all cursor-pointer ${
                exportStyle === 'modern'
                  ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 ring-1 ring-blue-500'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              ✨ Clean Blue
            </button>

            <button
              type="button"
              onClick={() => setExportStyle('pastel')}
              className={`px-2 py-1 rounded-lg border text-center font-semibold transition-all cursor-pointer ${
                exportStyle === 'pastel'
                  ? 'bg-amber-50 border-amber-500 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 ring-1 ring-amber-500'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              🎨 Pastel
            </button>

            <button
              type="button"
              onClick={() => setExportStyle('academic')}
              className={`px-2 py-1 rounded-lg border text-center font-semibold transition-all cursor-pointer ${
                exportStyle === 'academic'
                  ? 'bg-slate-100 border-slate-700 text-slate-900 dark:bg-slate-800 dark:text-slate-200 ring-1 ring-slate-700'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              🏛️ Academic
            </button>

            <button
              type="button"
              onClick={() => setExportStyle('emerald')}
              className={`px-2 py-1 rounded-lg border text-center font-semibold transition-all cursor-pointer ${
                exportStyle === 'emerald'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 ring-1 ring-emerald-500'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              🌿 Emerald
            </button>

            <button
              type="button"
              onClick={() => setExportStyle('violet')}
              className={`px-2 py-1 rounded-lg border text-center font-semibold transition-all cursor-pointer ${
                exportStyle === 'violet'
                  ? 'bg-purple-50 border-purple-500 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 ring-1 ring-purple-500'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              🔮 Violet
            </button>

            <button
              type="button"
              onClick={() => setExportStyle('mono')}
              className={`px-2 py-1 rounded-lg border text-center font-semibold transition-all cursor-pointer ${
                exportStyle === 'mono'
                  ? 'bg-zinc-100 border-zinc-700 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-200 ring-1 ring-zinc-700'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              📄 Mono
            </button>
          </div>
        </div>
      )}

      {/* Page Orientation Selector */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
          Page Orientation
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setPageOrientation('landscape')}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center justify-center gap-1.5 text-[11px] transition-all cursor-pointer ${
              pageOrientation === 'landscape'
                ? 'bg-indigo-600 text-white font-bold border-indigo-500 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <RectangleHorizontal className="w-3.5 h-3.5" />
            <span>Landscape</span>
          </button>

          <button
            type="button"
            onClick={() => setPageOrientation('portrait')}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center justify-center gap-1.5 text-[11px] transition-all cursor-pointer ${
              pageOrientation === 'portrait'
                ? 'bg-indigo-600 text-white font-bold border-indigo-500 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <RectangleVertical className="w-3.5 h-3.5" />
            <span>Portrait</span>
          </button>
        </div>
      </div>

      {/* Term Page Breaks — Detailed/Compact Table and Poster only, since
          Matrix and Cards already paginate a term to a page of their own. */}
      {(exportLayout === 'table' || exportLayout === 'small_table' || exportLayout === 'poster') && (
        <label className="flex items-center gap-2 cursor-pointer -mt-1">
          <input
            type="checkbox"
            checked={pageBreakAfterTerm}
            onChange={(e) => setPageBreakAfterTerm(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">📄 Start each term on a new page</span>
        </label>
      )}

      {/* Scope Filters */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1">
            Year Group
          </label>
          <select
            value={selectedYearKey}
            onChange={(e) => setSelectedYearKey(e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2 focus:ring-2 focus:ring-indigo-500"
          >
            {(activeYearOptions || []).map(y => (
              <option key={y.key} value={y.key}>{y.title}</option>
            ))}
            <option value="all">🌟 All Available Years</option>
          </select>
        </div>

        <div>
          <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1">
            Term Scope
          </label>
          <select
            value={selectedTermScope}
            onChange={(e) => setSelectedTermScope(e.target.value)}
            className="w-full text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Full Academic Year (All Terms)</option>
            <option value="autumn">Autumn Term Only</option>
            <option value="spring">Spring Term Only</option>
            <option value="summer">Summer Term Only</option>
          </select>
        </div>
      </div>

      {/* Toggle Options */}
      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
          Include Content
        </span>
        
        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeEvents}
              onChange={(e) => setIncludeEvents(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">🗓️ Key Events & School Holidays</span>
          </label>

          {/* Which event categories to show, once events are on at all —
              a teacher printing for parents might want just exams and
              holidays without every INSET day/exeat cluttering the page. */}
          {includeEvents && availableEventTypes.length > 0 && (
            <div className="ml-6 mt-1.5 space-y-1 border-l-2 border-slate-100 dark:border-slate-800 pl-3">
              {availableEventTypes.map(dt => (
                <label key={dt.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includedEventTypeIds.has(dt.id)}
                    onChange={() => toggleEventTypeId(dt.id)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                  />
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{dt.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeObjectives}
            onChange={(e) => setIncludeObjectives(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">🎯 Learning Objectives</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeActivities}
            onChange={(e) => setIncludeActivities(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">🛠️ Suggested Activities</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeAssessment}
            onChange={(e) => setIncludeAssessment(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">🏆 Assessment Points</span>
        </label>
      </div>

      {/* Primary Actions */}
      <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={handleCopyToOneNote}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 hover:from-purple-600 hover:to-indigo-600 text-white font-black text-xs shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95 border border-purple-400/40"
        >
          {copiedOneNote ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>Copied for Microsoft OneNote!</span>
            </>
          ) : (
            <>
              <BookOpen className="w-4 h-4 text-purple-200" />
              <span>📋 Copy to Microsoft OneNote</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handlePrint}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save to PDF</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] border border-emerald-200 dark:border-emerald-900 transition-all cursor-pointer hover:scale-105 active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel / CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-[11px] border border-slate-200 dark:border-slate-700 transition-all cursor-pointer hover:scale-105 active:scale-95"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download HTML</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyHtml}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 text-slate-600 dark:text-slate-400 font-bold text-[11px] border border-slate-200 dark:border-slate-800 transition-all cursor-pointer hover:scale-105 active:scale-95"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied HTML Code!' : 'Copy Formatted Code'}</span>
        </button>
      </div>
    </div>
  );
};
