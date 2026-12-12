/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of SchoolCalendarBreaksSection.tsx (which was over the
// project's 500-line convention) — the "grouped by academic term"
// accordion view, extracted verbatim as its own subcomponent.

import React from 'react';
import { Calendar, Trash2, ChevronDown, ChevronUp, Layers } from 'lucide-react';
import { YearGroupMultiSelectDropdown } from './SchoolCalendarYearGroupMultiSelect';
import { DateTypeItem, TermItem, HalfTermItem } from './schoolCalendarBreaksTypes';

interface DateTypeMeta {
  name: string;
  hex: string;
  style: React.CSSProperties;
}

interface SchoolCalendarBreaksGroupedViewProps {
  groupedTerms: Record<string, { term: TermItem | null; items: HalfTermItem[] }>;
  termFilter: string;
  isFilteringActive: boolean;
  collapsedTermIds: Record<string, boolean>;
  toggleTermCollapse: (termId: string) => void;
  dateTypes: DateTypeItem[];
  configuredYearGroups: string[];
  setSchoolHalfTerms: React.Dispatch<React.SetStateAction<HalfTermItem[]>>;
  onOpenCalendarModal: (id: string, field: 'startDate' | 'endDate', listType: 'term' | 'halftime', currentVal: string) => void;
  getDateTypeMeta: (typeId?: string) => DateTypeMeta;
}

export const SchoolCalendarBreaksGroupedView: React.FC<SchoolCalendarBreaksGroupedViewProps> = ({
  groupedTerms,
  termFilter,
  isFilteringActive,
  collapsedTermIds,
  toggleTermCollapse,
  dateTypes,
  configuredYearGroups,
  setSchoolHalfTerms,
  onOpenCalendarModal,
  getDateTypeMeta,
}) => {
  return (
    <div className="space-y-3 pt-1">
      {Object.entries(groupedTerms)
        .filter(([termId, group]) => {
          // Strictly hide term containers that don't match the selected term filter
          if (termFilter !== 'all' && termId !== termFilter) return false;

          // If searching or category filtering, hide empty term containers
          if (isFilteringActive && group.items.length === 0) return false;

          // Hide unallocated if empty and no active filter
          if (termId === 'unallocated' && group.items.length === 0) return false;

          return true;
        })
        .map(([termId, group]) => {
          const isCollapsed = !!collapsedTermIds[termId];
          const termTitle = group.term ? group.term.title : 'Other / General Dates';

          return (
            <div
              key={termId}
              className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/40 transition-all"
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => toggleTermCollapse(termId)}
                className="w-full flex items-center justify-between px-4 py-3 bg-slate-900/80 hover:bg-slate-900 transition-colors cursor-pointer select-none text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-extrabold text-xs text-white block">
                      {termTitle}
                    </span>
                    {group.term?.startDate && (
                      <span className="text-[10px] font-medium text-slate-400">
                        {new Date(group.term.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – {new Date(group.term.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 bg-slate-800 text-amber-300 rounded-full border border-slate-700">
                    {group.items.length} {group.items.length === 1 ? 'date' : 'dates'}
                  </span>
                  {isCollapsed ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Accordion Content */}
              {!isCollapsed && (
                <div className="p-4 pb-6 space-y-3 border-t border-slate-800/60 bg-slate-950/30">
                  {group.items.length === 0 ? (
                    <div className="py-4 text-center text-xs text-slate-500 italic">
                      No breaks or key dates scheduled for this term yet.
                    </div>
                  ) : (
                    group.items.map(ht => {
                      const typeMeta = getDateTypeMeta(ht.type);
                      return (
                        <div
                          key={ht.id}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-slate-900/90 p-3 rounded-xl border border-slate-800 hover:border-slate-700 transition-all shadow-xs"
                        >
                          <div className="sm:col-span-3">
                            <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Title</label>
                            <input
                              type="text"
                              value={ht.title}
                              onChange={e => setSchoolHalfTerms(prev => prev.map(h => h.id === ht.id ? { ...h, title: e.target.value } : h))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold outline-none focus:border-amber-500"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Category / Type</label>
                            <select
                              value={ht.type || dateTypes[0]?.id || 'half-term'}
                              onChange={e => setSchoolHalfTerms(prev => prev.map(h => h.id === ht.id ? { ...h, type: e.target.value } : h))}
                              style={typeMeta.style}
                              className="w-full border rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none cursor-pointer"
                            >
                              {dateTypes.map(dt => (
                                <option key={dt.id} value={dt.id} className="bg-slate-900 text-white">
                                  {dt.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="sm:col-span-2">
                            {/* col-span-2, not 3 — the row's 6 cells (Title 3
                                + Category 2 + Year Groups + Start 2 + End 2 +
                                Bin 1) add up to 13 columns in a 12-column
                                grid at col-span-3, so the delete button had
                                nowhere left to sit and CSS Grid's auto-
                                placement forced it onto its own row below,
                                every time, at any width — not a responsive/
                                narrow-container issue. 2 (matching
                                SchoolCalendarBreaksFullListView's identical
                                row) brings the total back to 12. */}
                            <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Target Year Groups</label>
                            <YearGroupMultiSelectDropdown
                              value={ht.yearGroups || ['all']}
                              configuredYearGroups={configuredYearGroups}
                              onChange={(nextYgs) => {
                                setSchoolHalfTerms(prev => prev.map(h => h.id === ht.id ? { ...h, yearGroups: nextYgs } : h));
                              }}
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Start Date</label>
                            <button
                              type="button"
                              onClick={() => onOpenCalendarModal(ht.id, 'startDate', 'halftime', ht.startDate)}
                              className="w-full bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold flex items-center justify-between transition-all cursor-pointer"
                            >
                              <span className={ht.startDate ? 'text-white' : 'text-slate-500'}>
                                {ht.startDate ? new Date(ht.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Select...'}
                              </span>
                              <Calendar className="w-3 h-3 text-amber-400 shrink-0" />
                            </button>
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">End Date</label>
                            <button
                              type="button"
                              onClick={() => onOpenCalendarModal(ht.id, 'endDate', 'halftime', ht.endDate)}
                              className="w-full bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold flex items-center justify-between transition-all cursor-pointer"
                            >
                              <span className={ht.endDate ? 'text-white' : 'text-slate-500'}>
                                {ht.endDate ? new Date(ht.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Select...'}
                              </span>
                              <Calendar className="w-3 h-3 text-amber-400 shrink-0" />
                            </button>
                          </div>

                          <div className="sm:col-span-1 flex justify-end pt-3 sm:pt-0">
                            <button
                              type="button"
                              onClick={() => setSchoolHalfTerms(prev => prev.filter(h => h.id !== ht.id))}
                              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
};
