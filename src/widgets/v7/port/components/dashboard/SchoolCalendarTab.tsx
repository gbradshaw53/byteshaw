/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, CheckCircle, AlertCircle, Save, Sparkles, Loader2, X } from 'lucide-react';
import { SectionConfig } from '../../types';
import { SchoolCalendarModal } from './SchoolCalendarModal';
import { SchoolCalendarImportExportControls } from './SchoolCalendarImportExportControls';
import { SchoolCalendarDateTypesSection } from './SchoolCalendarDateTypesSection';
import { SchoolCalendarTermsSection } from './SchoolCalendarTermsSection';
import { SchoolCalendarAiImportPreviewModal } from './SchoolCalendarAiImportPreviewModal';
import { SchoolCalendarAddBreakModal } from './SchoolCalendarAddBreakModal';
import { SchoolCalendarBreaksSection } from './SchoolCalendarBreaksSection';
import { useSchoolCalendarData } from './useSchoolCalendarData';

interface SchoolCalendarTabProps {
  schoolId: string;
  sections: SectionConfig[];
  setYearGroups: React.Dispatch<React.SetStateAction<SectionConfig[]>>;
}

export function SchoolCalendarTab({ schoolId, sections, setYearGroups }: SchoolCalendarTabProps) {
  const {
    dateTypes, setDateTypes,
    newTypeName, setNewTypeName,
    newTypeColor, setNewTypeColor,
    newTypeDesc, setNewTypeDesc,
    schoolTerms, setSchoolTerms,
    schoolHalfTerms, setSchoolHalfTerms,
    activeSectionTab, setActiveSectionTab,
    calendarModalOpen, setCalendarModalOpen,
    calendarTarget,
    addBreakModalOpen, setAddBreakModalOpen,
    saving, message,
    fileInputRef,
    importing, importError, setImportError,
    importPreview, setImportPreview,
    handleImportFileSelected,
    applyImportedDates,
    handleStructuredImport,
    openCalendarModal,
    handleSelectDate,
    handleAddDateType,
    handleDeleteDateType,
    handleInsertBreak,
    handleAddTerm,
    handleDeleteTerm,
    handleSaveAll,
    handleToggleImportPreviewYearGroup,
  } = useSchoolCalendarData(schoolId, sections, setYearGroups);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <span>School Calendar & Academic Dates</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage academic term dates, half-term breaks, school closures, INSET training days, and customize event date types.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/*"
            className="hidden"
            onChange={handleImportFileSelected}
          />
          {/* ByteShaw: the AI PDF/photo import needs V7's AI marking service, which ByteShaw doesn't have (CSV/JSON import still works). */}
          {false && <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            title="Upload a PDF or photo/screenshot of your official term dates document and let AI extract the dates for you"
            className="flex items-center gap-2 px-4 py-2.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
          >
            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{importing ? 'Reading document...' : 'Import Dates from PDF/Photo'}</span>
          </button>}
          <SchoolCalendarImportExportControls
            schoolId={schoolId}
            dateTypes={dateTypes}
            schoolTerms={schoolTerms}
            schoolHalfTerms={schoolHalfTerms}
            onImport={handleStructuredImport}
          />
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Calendar Settings'}</span>
          </button>
        </div>
      </div>

      {importError && (
        <div className="p-4 rounded-xl border flex items-center gap-2 text-xs font-bold bg-rose-950/40 border-rose-500/30 text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{importError}</span>
          <button type="button" onClick={() => setImportError(null)} className="ml-auto text-rose-400 hover:text-rose-200 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {message && (
        <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs font-bold ${
          message.type === 'success' ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Sub-Tab Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveSectionTab('terms')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
            activeSectionTab === 'terms'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4 text-indigo-300" />
          <span>Academic Terms</span>
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
            activeSectionTab === 'terms' ? 'bg-indigo-950 text-indigo-200' : 'bg-slate-800 text-slate-400'
          }`}>
            {schoolTerms.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSectionTab('types')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
            activeSectionTab === 'types'
              ? 'bg-purple-600 text-white shadow-md'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-300" />
          <span>Event Date Types</span>
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
            activeSectionTab === 'types' ? 'bg-purple-950 text-purple-200' : 'bg-slate-800 text-slate-400'
          }`}>
            {dateTypes.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSectionTab('breaks')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
            activeSectionTab === 'breaks'
              ? 'bg-amber-600 text-white shadow-md'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4 text-amber-300" />
          <span>Breaks, Holidays & Key Dates</span>
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
            activeSectionTab === 'breaks' ? 'bg-amber-950 text-amber-200' : 'bg-slate-800 text-slate-400'
          }`}>
            {schoolHalfTerms.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSectionTab('all')}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ml-auto ${
            activeSectionTab === 'all'
              ? 'bg-slate-700 text-white shadow-xs'
              : 'bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <span>Show All Sections</span>
        </button>
      </div>

      {/* Render Active Section Tab */}
      {(activeSectionTab === 'terms' || activeSectionTab === 'all') && (
        <SchoolCalendarTermsSection
          schoolTerms={schoolTerms}
          onAddTerm={handleAddTerm}
          onDeleteTerm={handleDeleteTerm}
          onUpdateTermTitle={(id, title) => setSchoolTerms(prev => prev.map(t => t.id === id ? { ...t, title } : t))}
          onOpenCalendarModal={openCalendarModal}
        />
      )}

      {(activeSectionTab === 'types' || activeSectionTab === 'all') && (
        <SchoolCalendarDateTypesSection
          dateTypes={dateTypes}
          newTypeName={newTypeName}
          setNewTypeName={setNewTypeName}
          newTypeColor={newTypeColor}
          setNewTypeColor={setNewTypeColor}
          newTypeDesc={newTypeDesc}
          setNewTypeDesc={setNewTypeDesc}
          onAddDateType={handleAddDateType}
          onDeleteDateType={handleDeleteDateType}
          onUpdateDateType={(id, updates) => setDateTypes(prev => prev.map(dt => dt.id === id ? { ...dt, ...updates } : dt))}
        />
      )}

      {(activeSectionTab === 'breaks' || activeSectionTab === 'all') && (
        <SchoolCalendarBreaksSection
          schoolHalfTerms={schoolHalfTerms}
          schoolTerms={schoolTerms}
          dateTypes={dateTypes}
          sections={sections}
          schoolId={schoolId}
          setSchoolHalfTerms={setSchoolHalfTerms}
          onOpenAddBreakModal={() => setAddBreakModalOpen(true)}
          onOpenCalendarModal={openCalendarModal}
        />
      )}

      {/* Calendar Modal Pop-up Component */}
      <SchoolCalendarModal
        isOpen={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
        currentVal={calendarTarget?.currentVal || ''}
        onSelectDate={handleSelectDate}
      />

      <SchoolCalendarAiImportPreviewModal
        importPreview={importPreview}
        dateTypes={dateTypes}
        schoolId={schoolId}
        onDiscard={() => setImportPreview(null)}
        onApply={applyImportedDates}
        onToggleHalfTermYearGroup={handleToggleImportPreviewYearGroup}
      />

      <SchoolCalendarAddBreakModal
        isOpen={addBreakModalOpen}
        onClose={() => setAddBreakModalOpen(false)}
        dateTypes={dateTypes}
        sections={sections}
        schoolId={schoolId}
        onAddBreak={handleInsertBreak}
      />
    </div>
  );
}
