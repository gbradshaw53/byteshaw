/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp, Route, Users, TrendingUp, CalendarCheck, Lock } from 'lucide-react';
import { SchemeOfWorkUnit } from '../../../../types';

interface SchemeOfWorkUnitInspectionPanelProps {
  unit: SchemeOfWorkUnit;
  onUpdateUnit: (fields: Partial<SchemeOfWorkUnit>) => void;
}

/**
 * Evidence fields a subject lead would need to hand an Ofsted/ISI
 * inspector: the sequencing rationale, named-group provision, an impact
 * reflection, and a last-reviewed stamp — none of which the core
 * Summary/Prior Knowledge/Vocabulary/Skills fields above capture.
 * Collapsed by default since teachers don't need this open day-to-day;
 * it's here for when a scrutiny/deep-dive is coming up.
 */
export function SchemeOfWorkUnitInspectionPanel({ unit, onUpdateUnit }: SchemeOfWorkUnitInspectionPanelProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50/60 dark:bg-slate-900/60 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 cursor-pointer"
      >
        <span className="text-xs font-black uppercase text-slate-700 dark:text-slate-200 tracking-wider flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />
          Inspection & Review Evidence
          <span className="text-[9px] font-normal text-slate-400 dark:text-slate-500 normal-case">(Ofsted / ISI — teacher-only)</span>
        </span>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider flex items-center gap-1">
              <Route className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
              Sequencing Rationale
            </label>
            <textarea
              value={unit.sequencingRationale || ''}
              onChange={(e) => onUpdateUnit({ sequencingRationale: e.target.value })}
              rows={2}
              className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600"
              placeholder="Why does this unit come here in the sequence — what does it build on, and what does it prepare pupils for next?"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider flex items-center gap-1">
              <Users className="w-3 h-3 text-amber-500 dark:text-amber-400" />
              Named-Group Provision (SEND / Pupil Premium / EAL / More Able)
              <Lock className="w-3 h-3 text-slate-400" />
            </label>
            <textarea
              value={unit.namedGroupProvision || ''}
              onChange={(e) => onUpdateUnit({ namedGroupProvision: e.target.value })}
              rows={2}
              className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600"
              placeholder="How this unit specifically provides for SEND, Pupil Premium, EAL, and More Able pupils. Never shown to students — teacher/inspector view only."
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
              Impact / Review Reflection
            </label>
            <textarea
              value={unit.impactReview || ''}
              onChange={(e) => onUpdateUnit({ impactReview: e.target.value })}
              rows={2}
              className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600"
              placeholder="How did this unit land once taught — outcomes, what worked, what to change next time it's delivered?"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider flex items-center gap-1">
                <CalendarCheck className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                Last Reviewed
              </label>
              <input
                type="date"
                value={unit.lastReviewedDate || ''}
                onChange={(e) => onUpdateUnit({ lastReviewedDate: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Reviewed By</label>
              <input
                type="text"
                value={unit.reviewedBy || ''}
                onChange={(e) => onUpdateUnit({ reviewedBy: e.target.value })}
                placeholder="e.g. J. Smith, Head of Computing"
                className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
