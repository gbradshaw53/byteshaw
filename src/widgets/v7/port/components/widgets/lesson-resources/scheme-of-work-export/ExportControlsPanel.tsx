import React from 'react';
import { Layers, Sliders, Check, CheckSquare, Copy, Download, Printer, RectangleVertical, RectangleHorizontal, ShieldCheck } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { SowExportStyleTheme, THEMES } from './sowExportThemes';

export type SowPageOrientation = 'portrait' | 'landscape';

interface ExportControlsPanelProps {
  block: CurriculumBlock;
  selectedUnitScope: string;
  setSelectedUnitScope: (id: string) => void;
  exportStyle: SowExportStyleTheme;
  setExportStyle: (style: SowExportStyleTheme) => void;
  pageOrientation: SowPageOrientation;
  setPageOrientation: (o: SowPageOrientation) => void;
  includeOverview: boolean;
  setIncludeOverview: (v: boolean) => void;
  includeActivities: boolean;
  setIncludeActivities: (v: boolean) => void;
  includeResources: boolean;
  setIncludeResources: (v: boolean) => void;
  includeAssessment: boolean;
  setIncludeAssessment: (v: boolean) => void;
  includeInspectionEvidence: boolean;
  setIncludeInspectionEvidence: (v: boolean) => void;
  handleCopyForOneNote: () => void;
  handleDownloadWord: () => void;
  handleExportPDF: () => void;
  copiedOneNote: boolean;
  downloadedWord: boolean;
}

/** The left-hand settings sidebar of SchemeOfWorkExportModal: scope, theme, content options, and export actions. */
export function ExportControlsPanel({
  block, selectedUnitScope, setSelectedUnitScope, exportStyle, setExportStyle,
  pageOrientation, setPageOrientation,
  includeOverview, setIncludeOverview, includeActivities, setIncludeActivities,
  includeResources, setIncludeResources, includeAssessment, setIncludeAssessment,
  includeInspectionEvidence, setIncludeInspectionEvidence,
  handleCopyForOneNote, handleDownloadWord, handleExportPDF, copiedOneNote, downloadedWord,
}: ExportControlsPanelProps) {
  return (
    <div className="w-full md:w-80 lg:w-96 bg-slate-50 dark:bg-slate-900/60 p-5 overflow-y-auto flex flex-col gap-5 shrink-0">

      {/* 1. Unit Filter Scope */}
      <div className="space-y-2">
        <label className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-indigo-500" />
          <span>Scope / Unit Filter</span>
        </label>
        <select
          value={selectedUnitScope}
          onChange={(e) => setSelectedUnitScope(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 shadow-sm focus:ring-2 focus:ring-indigo-500 cursor-pointer"
        >
          <option value="all">🌟 Whole Scheme of Work (All {block.schemeOfWorkData!.units.length} Units)</option>
          {block.schemeOfWorkData!.units.map((unit, idx) => (
            <option key={unit.id} value={unit.id}>
              Unit {idx + 1}: {unit.unitTitle} ({unit.lessons.length} lessons)
            </option>
          ))}
        </select>
      </div>

      {/* 2. Layout Style Theme */}
      <div className="space-y-2">
        <label className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-indigo-500" />
          <span>Layout Theme</span>
        </label>
        <div className="grid grid-cols-1 gap-2">
          {Object.values(THEMES).map((t) => {
            const isSelected = exportStyle === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setExportStyle(t.id)}
                className={`text-left p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-500 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-500/20 font-bold'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">{t.name}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-normal leading-snug">
                  {t.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2b. Page Orientation — the lesson roadmap table gains columns as
          more Content Options below are ticked, and a wide table with
          several columns clips off the edge of a portrait A4 page when
          printed/exported to PDF. Landscape gives it roughly 45% more
          usable width. */}
      <div className="space-y-2">
        <label className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <RectangleHorizontal className="w-3.5 h-3.5 text-indigo-500" />
          <span>Page Orientation (PDF/Print)</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPageOrientation('portrait')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              pageOrientation === 'portrait'
                ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-500 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-500/20'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
            }`}
          >
            <RectangleVertical className="w-3.5 h-3.5" /> Portrait
          </button>
          <button
            type="button"
            onClick={() => setPageOrientation('landscape')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              pageOrientation === 'landscape'
                ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-500 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-500/20'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
            }`}
          >
            <RectangleHorizontal className="w-3.5 h-3.5" /> Landscape
          </button>
        </div>
        {includeActivities && includeResources && includeAssessment && pageOrientation === 'portrait' && (
          <p className="text-[10.5px] text-amber-600 dark:text-amber-400 font-semibold leading-snug">
            With every content option ticked, the lesson table has 7 columns — Landscape is recommended so nothing runs off the page edge.
          </p>
        )}
      </div>

      {/* 3. Display Toggles */}
      <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <label className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
          <span>Content Options</span>
        </label>

        <div className="space-y-2 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeOverview}
              onChange={(e) => setIncludeOverview(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            <span>Topic Summary, Prior Knowledge & Vocab</span>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeActivities}
              onChange={(e) => setIncludeActivities(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            <span>Suggested Activities & Differentiation</span>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeResources}
              onChange={(e) => setIncludeResources(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            <span>Lesson Resources & External Links</span>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAssessment}
              onChange={(e) => setIncludeAssessment(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            <span>Assessment Indicators</span>
          </label>
        </div>
      </div>

      {/* 3b. Inspection Evidence — kept separate from Content Options and
          off by default: Named-Group Provision names SEND/PP/EAL support,
          so including it should be a deliberate choice each export. */}
      <div className="space-y-2">
        <label className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-fuchsia-600 dark:text-fuchsia-400" />
          <span>Inspection Evidence (Ofsted / ISI)</span>
        </label>
        <label className="flex items-start gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
          <input
            type="checkbox"
            checked={includeInspectionEvidence}
            onChange={(e) => setIncludeInspectionEvidence(e.target.checked)}
            className="rounded text-fuchsia-600 focus:ring-fuchsia-500 h-4 w-4 mt-0.5"
          />
          <span>
            Sequencing Rationale, Named-Group Provision, Impact/Review & Last Reviewed
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 font-normal mt-0.5">Includes named support-group info (SEND/PP/EAL) — only enable for documents staying with staff/inspectors.</span>
          </span>
        </label>
      </div>

      {/* Export Actions Box */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2 mt-auto">
        <button
          type="button"
          onClick={handleCopyForOneNote}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs transition-colors shadow-md cursor-pointer"
        >
          {copiedOneNote ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          <span>{copiedOneNote ? 'Copied for OneNote!' : 'Copy for OneNote'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadWord}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors shadow-md cursor-pointer"
        >
          {downloadedWord ? <Check className="w-4 h-4 text-emerald-300" /> : <Download className="w-4 h-4" />}
          <span>{downloadedWord ? 'Downloaded Word (.doc)!' : 'Download Word Document (.doc)'}</span>
        </button>

        <button
          type="button"
          onClick={handleExportPDF}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shadow-md cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Export PDF / Print</span>
        </button>
      </div>
    </div>
  );
}
