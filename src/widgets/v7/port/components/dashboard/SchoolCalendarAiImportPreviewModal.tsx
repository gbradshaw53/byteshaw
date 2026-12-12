/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X } from 'lucide-react';
import { getSchoolYearGroupConfigs } from '../../utils/yearGroupUtils';

interface ImportedTerm { title: string; startDate: string; endDate: string }
interface ImportedHalfTerm { title: string; startDate: string; endDate: string; type: string; yearGroups?: string[] }
interface ImportedCategory { id: string; name: string; color: string; description?: string }
interface DateType { id: string; name: string; color: string; description?: string }

 interface SchoolCalendarAiImportPreviewModalProps {
  importPreview: { terms: ImportedTerm[]; halfTerms: ImportedHalfTerm[]; newCategories: ImportedCategory[] } | null;
  dateTypes: DateType[];
  schoolId?: string;
  onDiscard: () => void;
  onApply: () => void;
  onToggleHalfTermYearGroup?: (index: number, yearGroup: string) => void;
}

const dotClassForColor = (color: string) => {
  switch (color) {
    case 'amber': return 'bg-amber-500';
    case 'rose': return 'bg-rose-500';
    case 'emerald': return 'bg-emerald-500';
    case 'purple': return 'bg-purple-500';
    case 'cyan': return 'bg-cyan-500';
    default: return 'bg-indigo-500';
  }
};

const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** Review step for the AI PDF/photo calendar import — nothing from the
 * uploaded document is applied until the user confirms here, since a
 * misread date would otherwise silently corrupt the calendar the same way
 * a manual typo would. */
export function SchoolCalendarAiImportPreviewModal({ 
  importPreview, 
  dateTypes, 
  schoolId,
  onDiscard, 
  onApply,
  onToggleHalfTermYearGroup,
}: SchoolCalendarAiImportPreviewModalProps) {
  const configuredYearGroups = useMemo(() => {
    const schoolConfigs = getSchoolYearGroupConfigs(schoolId);
    const optionsMap = new Map<string, string>();
    schoolConfigs.forEach(yg => {
      const name = yg.customName || yg.shortName || yg.defaultName;
      if (name) optionsMap.set(name, name);
    });
    return Array.from(optionsMap.values());
  }, [schoolId]);

  if (!importPreview) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100010] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h4 className="text-base font-black text-white">Review Imported Dates</h4>
          </div>
          <button type="button" onClick={onDiscard} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-left">
          {importPreview.terms.length === 0 && importPreview.halfTerms.length === 0 ? (
            <p className="text-xs text-slate-400">No dates found in this document.</p>
          ) : (
            <>
              {importPreview.newCategories.length > 0 && (
                <div className="bg-purple-950/40 border border-purple-800/60 rounded-xl p-3.5 space-y-2">
                  <h5 className="text-[11px] font-black uppercase text-purple-300 tracking-wider">New Event Categories Discovered</h5>
                  <p className="text-xs text-purple-200/80 leading-relaxed">
                    The document contained event types that did not fit your existing categories. These new categories will be added automatically:
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {importPreview.newCategories.map(c => (
                      <span key={`new-cat-${c.id}`} className="inline-flex items-center gap-1.5 bg-slate-900 border border-purple-700/50 rounded-full px-2.5 py-1 text-xs font-bold text-purple-200">
                        <span className={`w-2 h-2 rounded-full ${dotClassForColor(c.color)}`} />
                        {c.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {importPreview.terms.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-[11px] font-black uppercase text-indigo-300">Terms</h5>
                  {importPreview.terms.map((t, i) => (
                    <div key={`imp-term-${i}`} className="flex items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2">
                      <span className="text-xs font-bold text-white">{t.title}</span>
                      <span className="text-[11px] font-bold text-indigo-300">
                        {fmtDate(t.startDate)}{' – '}{fmtDate(t.endDate)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {importPreview.halfTerms.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-[11px] font-black uppercase text-amber-300">Half-Terms, Holidays & Key Dates</h5>
                  {importPreview.halfTerms.map((h, i) => {
                    const categoryName = dateTypes.find(dt => dt.id === h.type)?.name
                      || importPreview.newCategories.find(c => c.id === h.type)?.name
                      || h.type;

                    return (
                      <div key={`imp-ht-${i}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">{categoryName}</span>
                          <span className="text-xs font-bold text-white truncate">{h.title}</span>
                          <span className="text-[11px] font-bold text-amber-300 shrink-0 ml-auto sm:ml-0">
                            {fmtDate(h.startDate)}{h.endDate !== h.startDate ? ` – ${fmtDate(h.endDate)}` : ''}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
                          {(() => {
                            const activeYgs = h.yearGroups && h.yearGroups.length > 0 ? h.yearGroups : ['all'];
                            const isAll = activeYgs.includes('all');
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onToggleHalfTermYearGroup && onToggleHalfTermYearGroup(i, 'all')}
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                                    isAll ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                                  }`}
                                >
                                  🌐 All
                                </button>
                                {configuredYearGroups.map(yg => {
                                  const isSel = !isAll && activeYgs.includes(yg);
                                  return (
                                    <button
                                      key={yg}
                                      type="button"
                                      onClick={() => onToggleHalfTermYearGroup && onToggleHalfTermYearGroup(i, yg)}
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                                        isSel ? 'bg-purple-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                                      }`}
                                    >
                                      {yg}
                                    </button>
                                  );
                                })}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/50">
          <span className="text-[11px] text-slate-400">Applying adds any new categories, then merges dates into the lists below by matching title — you can still edit or delete anything after.</span>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={onDiscard} className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-lg cursor-pointer">
              Discard
            </button>
            <button
              type="button"
              onClick={onApply}
              disabled={importPreview.terms.length === 0 && importPreview.halfTerms.length === 0}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              Apply to Calendar
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
