/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, FileUp, FileJson, FileSpreadsheet, X, AlertCircle } from 'lucide-react';
import {
  SchoolCalendarDateType, SchoolCalendarTerm, SchoolCalendarHalfTerm, SchoolCalendarExportData,
  exportSchoolCalendarJson, exportSchoolCalendarCsv, parseSchoolCalendarJson, parseSchoolCalendarCsv, downloadTextFile,
} from '../../utils/schoolCalendarImportExport';

interface SchoolCalendarImportExportControlsProps {
  schoolId: string;
  dateTypes: SchoolCalendarDateType[];
  schoolTerms: SchoolCalendarTerm[];
  schoolHalfTerms: SchoolCalendarHalfTerm[];
  onImport: (data: SchoolCalendarExportData) => void;
}

/** Plain CSV/JSON round-trip for the school calendar — separate from the AI
 * PDF/photo import above, which is built for reading an official,
 * unstructured term-dates document rather than a file the app itself
 * produced. Lets a school back up its calendar, tweak term dates in a
 * spreadsheet and re-import, or copy a calendar between schools. Import
 * replaces the current lists wholesale (after a preview) rather than
 * merging, since a re-imported backup is meant to reproduce exactly what's
 * in the file. */
export function SchoolCalendarImportExportControls({
  schoolId, dateTypes, schoolTerms, schoolHalfTerms, onImport,
}: SchoolCalendarImportExportControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<SchoolCalendarExportData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentData: SchoolCalendarExportData = { dateTypes, schoolTerms, schoolHalfTerms };

  const handleExportCsv = () => downloadTextFile(`school-calendar-${schoolId || 'export'}.csv`, exportSchoolCalendarCsv(currentData), 'text/csv');
  const handleExportJson = () => downloadTextFile(`school-calendar-${schoolId || 'export'}.json`, exportSchoolCalendarJson(currentData), 'application/json');

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const text = await file.text();
      const isJson = file.name.toLowerCase().endsWith('.json') || text.trim().startsWith('{');
      const parsed = isJson ? parseSchoolCalendarJson(text) : parseSchoolCalendarCsv(text);
      if (parsed.schoolTerms.length === 0 && parsed.schoolHalfTerms.length === 0 && parsed.dateTypes.length === 0) {
        throw new Error('No terms, half-terms, or date types found in that file.');
      }
      setPreview(parsed);
    } catch (err: any) {
      setError(err?.message || 'Could not read that file. Expecting a CSV or JSON export from this same School Calendar tab.');
    }
  };

  const applyPreview = () => {
    if (!preview) return;
    onImport(preview);
    setPreview(null);
  };

  return (
    <>
      <input ref={fileInputRef} type="file" accept=".csv,.json,text/csv,application/json" className="hidden" onChange={handleFileSelected} />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        title="Import a CSV or JSON school calendar backup (from this same tab's Export buttons)"
        className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-bold text-xs transition-all cursor-pointer"
      >
        <FileUp className="w-4 h-4" />
        <span>Import CSV/JSON</span>
      </button>
      <button
        type="button"
        onClick={handleExportCsv}
        title="Download this calendar as a CSV file (opens in Excel)"
        className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-bold text-xs transition-all cursor-pointer"
      >
        <FileSpreadsheet className="w-4 h-4" />
        <span>CSV</span>
      </button>
      <button
        type="button"
        onClick={handleExportJson}
        title="Download this calendar as a JSON backup file"
        className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-bold text-xs transition-all cursor-pointer"
      >
        <FileJson className="w-4 h-4" />
        <span>JSON</span>
      </button>

      {error && (
        <div className="fixed bottom-6 right-6 z-[100020] p-4 rounded-xl border flex items-center gap-2 text-xs font-bold bg-rose-950 border-rose-500/30 text-rose-300 shadow-2xl max-w-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="ml-auto text-rose-400 hover:text-rose-200 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {preview && createPortal(
        <div className="fixed inset-0 z-[100010] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                  <Download className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-black text-white">Replace School Calendar?</h4>
              </div>
              <button type="button" onClick={() => setPreview(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-2 text-xs text-slate-300">
              <p>This file contains:</p>
              <ul className="list-disc list-inside space-y-1 text-slate-400">
                <li>{preview.schoolTerms.length} academic term{preview.schoolTerms.length === 1 ? '' : 's'}</li>
                <li>{preview.schoolHalfTerms.length} half-term / holiday / key date{preview.schoolHalfTerms.length === 1 ? '' : 's'}</li>
                <li>{preview.dateTypes.length} date type{preview.dateTypes.length === 1 ? '' : 's'}</li>
              </ul>
              <p className="text-amber-400 font-bold pt-1">This replaces everything currently below — remember to hit "Save Calendar Settings" after to keep it.</p>
            </div>
            <div className="p-4 border-t border-slate-800 flex items-center justify-end gap-2 bg-slate-950/50">
              <button type="button" onClick={() => setPreview(null)} className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-lg cursor-pointer">Cancel</button>
              <button type="button" onClick={applyPreview} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-xs cursor-pointer">Replace</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
