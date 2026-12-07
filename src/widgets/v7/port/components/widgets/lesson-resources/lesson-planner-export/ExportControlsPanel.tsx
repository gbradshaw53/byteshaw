import React from 'react';
import {
  Palette,
  Check,
  Copy,
  FileText,
  Printer,
  Download,
  Layers,
  Settings2,
  RectangleVertical,
  RectangleHorizontal,
  GraduationCap,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  X
} from 'lucide-react';
import { LessonPlannerExportStyleTheme, THEMES } from './lessonPlannerExportThemes';
import { LessonPlannerPageOrientation } from './lessonPlannerExportContext';
import { LanguageCheckResult } from './useLessonPlanLanguageCheck';

interface ExportControlsPanelProps {
  exportStyle: LessonPlannerExportStyleTheme;
  setExportStyle: (style: LessonPlannerExportStyleTheme) => void;
  includeSetup: boolean;
  setIncludeSetup: (v: boolean) => void;
  includeIntent: boolean;
  setIncludeIntent: (v: boolean) => void;
  includePhases: boolean;
  setIncludePhases: (v: boolean) => void;
  includeAdaptive: boolean;
  setIncludeAdaptive: (v: boolean) => void;
  includeImpact: boolean;
  setIncludeImpact: (v: boolean) => void;
  pageOrientation: LessonPlannerPageOrientation;
  setPageOrientation: (v: LessonPlannerPageOrientation) => void;
  studentFriendly: boolean;
  setStudentFriendly: (v: boolean) => void;
  onCheckLanguage: () => void;
  isCheckingLanguage: boolean;
  languageCheckResult: LanguageCheckResult | null;
  languageCheckError: string | null;
  onDismissLanguageCheck: () => void;
  handleCopyOneNote: () => void;
  handleDownloadWord: () => void;
  handlePrintPdf: () => void;
  handleCopyPlainText: () => void;
  copiedOneNote: boolean;
  copiedPlainText: boolean;
  downloadedWord: boolean;
}

export function ExportControlsPanel({
  exportStyle,
  setExportStyle,
  includeSetup,
  setIncludeSetup,
  includeIntent,
  setIncludeIntent,
  includePhases,
  setIncludePhases,
  includeAdaptive,
  setIncludeAdaptive,
  includeImpact,
  setIncludeImpact,
  pageOrientation,
  setPageOrientation,
  studentFriendly,
  setStudentFriendly,
  onCheckLanguage,
  isCheckingLanguage,
  languageCheckResult,
  languageCheckError,
  onDismissLanguageCheck,
  handleCopyOneNote,
  handleDownloadWord,
  handlePrintPdf,
  handleCopyPlainText,
  copiedOneNote,
  copiedPlainText,
  downloadedWord,
}: ExportControlsPanelProps) {
  return (
    <div className="w-full lg:w-[380px] border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-5 flex flex-col h-full overflow-y-auto space-y-6">
      
      {/* Action Buttons Header */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
          <Download className="w-4 h-4 text-indigo-500" />
          Export Formats & Actions
        </h3>
        <div className="space-y-2.5">
          {/* Action 1: Copy for OneNote */}
          <button
            onClick={handleCopyOneNote}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-between transition-all shadow-sm ${
              copiedOneNote
                ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20 active:scale-[0.99]'
            }`}
          >
            <span className="flex items-center gap-2">
              {copiedOneNote ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedOneNote ? 'Copied to Clipboard!' : 'Copy for OneNote / Staff Notebook'}
            </span>
            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-mono uppercase">HTML</span>
          </button>

          {/* Action 2: Download Word Document */}
          <button
            onClick={handleDownloadWord}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-between border transition-all shadow-sm ${
              downloadedWord
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-200 active:scale-[0.99]'
            }`}
          >
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              {downloadedWord ? 'Word Doc Downloaded!' : 'Download Word (.doc)'}
            </span>
            <span className="text-[10px] bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 px-2 py-0.5 rounded font-mono font-bold">.DOC</span>
          </button>

          {/* Action 3: Print / Save as PDF */}
          <button
            onClick={handlePrintPdf}
            className="w-full py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-between border border-slate-300 dark:border-slate-700 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 shadow-sm transition-all active:scale-[0.99]"
          >
            <span className="flex items-center gap-2">
              <Printer className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              Print / Save as PDF
            </span>
            <span className="text-[10px] bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-mono font-bold">PDF</span>
          </button>

          {/* Action 4: Copy Plain Text */}
          <button
            onClick={handleCopyPlainText}
            className="w-full py-2 px-3 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
          >
            {copiedPlainText ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedPlainText ? 'Plain text copied!' : 'Copy formatted plain text / markdown'}
          </button>
        </div>
      </div>

      <hr className="border-slate-200 dark:border-slate-800 my-1" />

      {/* Student-Friendly Version toggle — strips teacher-only content
          (Adaptive Teaching, Impact/Reflection, the Teacher Activity
          column, and curriculum-planning notes) so the same export can be
          handed straight to students. Rule-based removal only, no AI
          rewriting of what's kept. */}
      <div>
        <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
          studentFriendly
            ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50'
        }`}>
          <input
            type="checkbox"
            checked={studentFriendly}
            onChange={(e) => setStudentFriendly(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
          />
          <span className="flex-1">
            <span className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Student-Friendly Version
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
              Removes teacher-only content: Adaptive Teaching &amp; Impact sections, the Teacher Activity &amp; Checking for Understanding columns, and curriculum-planning notes — safe to share or print for students.
            </span>
          </span>
        </label>

        {/* Section-level stripping above can't catch a leaked SEN/EAL/
            differentiation reference typed directly into a field that's
            KEPT (e.g. Success Criteria, a phase's Student Activity) — this
            asks AI to scan exactly those retained fields for that before
            the plan goes out to students. */}
        <button
          type="button"
          onClick={onCheckLanguage}
          disabled={isCheckingLanguage}
          className="w-full mt-2 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border border-indigo-300 dark:border-indigo-800 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          title="Ask AI to scan the fields students will actually see for accidentally leaked SEN/EAL/Pupil Premium/differentiation references"
        >
          {isCheckingLanguage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
          {isCheckingLanguage ? 'Checking language…' : 'Check Language for Safety (AI)'}
        </button>

        {languageCheckError && (
          <div className="mt-2 p-2.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-[11px] text-amber-800 dark:text-amber-300 flex items-start justify-between gap-2">
            <span>{languageCheckError}</span>
            <button type="button" onClick={onDismissLanguageCheck} className="shrink-0 text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-200 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}

        {languageCheckResult && (
          languageCheckResult.clean ? (
            <div className="mt-2 p-2.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-start justify-between gap-2">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 shrink-0" /> No SEN/EAL/differentiation references found in the student-facing text.</span>
              <button type="button" onClick={onDismissLanguageCheck} className="shrink-0 text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-200 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
            </div>
          ) : (
            <div className="mt-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-2.5 py-2 border-b border-rose-200 dark:border-rose-800/60">
                <span className="flex items-center gap-1.5 text-[11px] font-bold text-rose-800 dark:text-rose-300">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  {languageCheckResult.issues.length} possible issue{languageCheckResult.issues.length === 1 ? '' : 's'} found
                </span>
                <button type="button" onClick={onDismissLanguageCheck} className="shrink-0 text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-200 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
              </div>
              <div className="max-h-48 overflow-y-auto divide-y divide-rose-200 dark:divide-rose-800/60">
                {languageCheckResult.issues.map((issue, idx) => (
                  <div key={idx} className="px-2.5 py-2 text-[11px] text-rose-900 dark:text-rose-200">
                    <div className="font-bold">{issue.fieldLabel}{issue.phaseName ? ` — ${issue.phaseName}` : ''}</div>
                    <div className="italic mt-0.5">“{issue.snippet}”</div>
                    <div className="mt-0.5 text-rose-700 dark:text-rose-400">{issue.reason}</div>
                    {issue.suggestion && (
                      <div className="mt-1 p-1.5 rounded bg-white/70 dark:bg-black/20 border border-rose-200 dark:border-rose-800/50">
                        <span className="font-semibold">Suggested rewrite:</span> {issue.suggestion}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>

      <hr className="border-slate-200 dark:border-slate-800 my-1" />

      {/* Theme Style Selector */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
          <Palette className="w-4 h-4 text-purple-500" />
          Export Style Theme
        </h3>
        <div className="space-y-2">
          {(Object.keys(THEMES) as LessonPlannerExportStyleTheme[]).map((themeKey) => {
            const theme = THEMES[themeKey];
            const isSelected = exportStyle === themeKey;
            return (
              <button
                key={themeKey}
                onClick={() => setExportStyle(themeKey)}
                className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-start justify-between ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div>
                  <div className="font-bold flex items-center gap-1.5">
                    {theme.name}
                    {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {theme.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-slate-200 dark:border-slate-800 my-1" />

      {/* Page Orientation (Word & Print/PDF only — OneNote's export is one
          continuous canvas, so it has no concept of a "page" to rotate) */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
          <RectangleHorizontal className="w-4 h-4 text-indigo-500" />
          Page Orientation
        </h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2 leading-snug">
          Applies to Word (.doc) and Print/PDF. The Phase &amp; Timing table is the widest part of the document.
        </p>
        <div className="space-y-2 text-xs">
          <label className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-colors ${
            pageOrientation === 'portrait'
              ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50'
          }`}>
            <input
              type="radio"
              name="pageOrientation"
              checked={pageOrientation === 'portrait'}
              onChange={() => setPageOrientation('portrait')}
              className="w-3.5 h-3.5 text-indigo-600 focus:ring-indigo-500"
            />
            <RectangleVertical className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="font-medium text-slate-700 dark:text-slate-300">Portrait (all pages)</span>
          </label>

          <label className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-colors ${
            pageOrientation === 'landscape-phases'
              ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50'
          }`}>
            <input
              type="radio"
              name="pageOrientation"
              checked={pageOrientation === 'landscape-phases'}
              onChange={() => setPageOrientation('landscape-phases')}
              className="w-3.5 h-3.5 text-indigo-600 focus:ring-indigo-500"
            />
            <RectangleHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="font-medium text-slate-700 dark:text-slate-300">Landscape (Phases page only)</span>
          </label>

          <label className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-colors ${
            pageOrientation === 'landscape-all'
              ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50'
          }`}>
            <input
              type="radio"
              name="pageOrientation"
              checked={pageOrientation === 'landscape-all'}
              onChange={() => setPageOrientation('landscape-all')}
              className="w-3.5 h-3.5 text-indigo-600 focus:ring-indigo-500"
            />
            <RectangleHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="font-medium text-slate-700 dark:text-slate-300">Landscape (all pages)</span>
          </label>
        </div>
      </div>

      <hr className="border-slate-200 dark:border-slate-800 my-1" />

      {/* Section Inclusion Toggles */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
          <Settings2 className="w-4 h-4 text-indigo-500" />
          Include Sections
        </h3>
        <div className="space-y-2 text-xs">
          <label className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50">
            <span className="font-medium text-slate-700 dark:text-slate-300">1. Context & Setup</span>
            <input
              type="checkbox"
              checked={includeSetup}
              onChange={(e) => setIncludeSetup(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50">
            <span className="font-medium text-slate-700 dark:text-slate-300">2. Curriculum Intent & LO</span>
            <input
              type="checkbox"
              checked={includeIntent}
              onChange={(e) => setIncludeIntent(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50">
            <span className="font-medium text-slate-700 dark:text-slate-300">3. Implementation & Phases</span>
            <input
              type="checkbox"
              checked={includePhases}
              onChange={(e) => setIncludePhases(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
          </label>

          <label className={`flex items-center justify-between p-2 rounded-lg border border-slate-200 dark:border-slate-800 ${studentFriendly ? 'opacity-50 bg-slate-50 dark:bg-slate-800/50' : 'bg-white dark:bg-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              4. Adaptive Teaching & SEND
              {studentFriendly && <span className="block text-[10px] font-normal text-slate-400 mt-0.5">Hidden by Student-Friendly Version</span>}
            </span>
            <input
              type="checkbox"
              checked={includeAdaptive && !studentFriendly}
              disabled={studentFriendly}
              onChange={(e) => setIncludeAdaptive(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 disabled:cursor-not-allowed"
            />
          </label>

          <label className={`flex items-center justify-between p-2 rounded-lg border border-slate-200 dark:border-slate-800 ${studentFriendly ? 'opacity-50 bg-slate-50 dark:bg-slate-800/50' : 'bg-white dark:bg-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              5. Reflection & Impact
              {studentFriendly && <span className="block text-[10px] font-normal text-slate-400 mt-0.5">Hidden by Student-Friendly Version</span>}
            </span>
            <input
              type="checkbox"
              checked={includeImpact && !studentFriendly}
              disabled={studentFriendly}
              onChange={(e) => setIncludeImpact(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 disabled:cursor-not-allowed"
            />
          </label>
        </div>
      </div>

    </div>
  );
}
