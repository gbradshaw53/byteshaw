/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of SchoolCalendarBreaksSection.tsx (which was over the
// project's 500-line convention) — the "Full List" chronological view,
// extracted verbatim as its own subcomponent.

import React from 'react';
import { Calendar, Trash2 } from 'lucide-react';
import { YearGroupMultiSelectDropdown } from './SchoolCalendarYearGroupMultiSelect';
import { DateTypeItem, HalfTermItem } from './schoolCalendarBreaksTypes';

interface DateTypeMeta {
  name: string;
  hex: string;
  style: React.CSSProperties;
}

interface SchoolCalendarBreaksFullListViewProps {
  filteredHalfTerms: HalfTermItem[];
  dateTypes: DateTypeItem[];
  configuredYearGroups: string[];
  setSchoolHalfTerms: React.Dispatch<React.SetStateAction<HalfTermItem[]>>;
  onOpenCalendarModal: (id: string, field: 'startDate' | 'endDate', listType: 'term' | 'halftime', currentVal: string) => void;
  getDateTypeMeta: (typeId?: string) => DateTypeMeta;
}

export const SchoolCalendarBreaksFullListView: React.FC<SchoolCalendarBreaksFullListViewProps> = ({
  filteredHalfTerms,
  dateTypes,
  configuredYearGroups,
  setSchoolHalfTerms,
  onOpenCalendarModal,
  getDateTypeMeta,
}) => {
  return (
    <div className="space-y-3 pt-1 pb-6">
      {filteredHalfTerms.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500 border border-slate-800 rounded-xl">
          No matching breaks or key dates found.
        </div>
      ) : (
        filteredHalfTerms.map(ht => {
          const typeMeta = getDateTypeMeta(ht.type);
          return (
            <div
              key={ht.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-slate-950/60 p-3 rounded-xl border border-slate-800"
            >
              <div className="sm:col-span-3">
                <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Title</label>
                <input
                  type="text"
                  value={ht.title}
                  onChange={e => setSchoolHalfTerms(prev => prev.map(h => h.id === ht.id ? { ...h, title: e.target.value } : h))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold"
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
                  className="w-full bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold flex items-center justify-between transition-all cursor-pointer"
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
                  className="w-full bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold flex items-center justify-between transition-all cursor-pointer"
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
  );
};
