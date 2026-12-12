/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, Plus, Calendar, Trash2 } from 'lucide-react';

interface SchoolTerm { id: string; title: string; startDate: string; endDate: string }

interface SchoolCalendarTermsSectionProps {
  schoolTerms: SchoolTerm[];
  onAddTerm: () => void;
  onDeleteTerm: (id: string) => void;
  onUpdateTermTitle: (id: string, title: string) => void;
  onOpenCalendarModal: (id: string, field: 'startDate' | 'endDate', listType: 'term' | 'halftime', currentVal: string) => void;
}

const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function SchoolCalendarTermsSection({
  schoolTerms, onAddTerm, onDeleteTerm, onUpdateTermTitle, onOpenCalendarModal,
}: SchoolCalendarTermsSectionProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 pb-8 space-y-5 mb-10 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h4 className="text-sm font-black text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Academic Term Dates</span>
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Define the main academic terms for the school year. Rename them here if your school uses its own term names
            (e.g. Michaelmas/Lent/Trinity) — the name you set is used as this term's name across the Topic Planner,
            Scheme of Work, and printed exports.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddTerm}
          className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Term</span>
        </button>
      </div>
      <div className="space-y-3">
        {schoolTerms.map(term => (
          <div key={term.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div className="sm:col-span-4">
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Term Title</label>
              <input
                type="text"
                value={term.title}
                onChange={e => onUpdateTermTitle(term.id, e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Start Date</label>
              <button
                type="button"
                onClick={() => onOpenCalendarModal(term.id, 'startDate', 'term', term.startDate)}
                className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-lg px-3 py-2 text-xs text-white font-bold flex items-center justify-between transition-all cursor-pointer"
              >
                <span className={term.startDate ? 'text-white' : 'text-slate-500'}>
                  {term.startDate ? fmtDate(term.startDate) : 'Select date...'}
                </span>
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              </button>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">End Date</label>
              <button
                type="button"
                onClick={() => onOpenCalendarModal(term.id, 'endDate', 'term', term.endDate)}
                className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-lg px-3 py-2 text-xs text-white font-bold flex items-center justify-between transition-all cursor-pointer"
              >
                <span className={term.endDate ? 'text-white' : 'text-slate-500'}>
                  {term.endDate ? fmtDate(term.endDate) : 'Select date...'}
                </span>
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              </button>
            </div>
            <div className="sm:col-span-1 flex justify-end pt-4">
              <button
                type="button"
                onClick={() => onDeleteTerm(term.id)}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer"
                title="Delete term"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
