/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, Lock } from 'lucide-react';
import { YearPlannerData } from '../../../../types';

import { SectionConfig } from '../../../../types';
import { getSchoolCalendarData } from './yearPlannerDateUtils';

interface YearPlannerDatesTabProps {
  data: YearPlannerData;
  block: any;
  onUpdateBlock: (block: any) => void;
  sections?: SectionConfig[];
}

export function YearPlannerDatesTab({
  data,
  block,
  onUpdateBlock,
  sections = [],
}: YearPlannerDatesTabProps) {
  const { schoolTermDates, schoolHalfTerms, dateTypes } = getSchoolCalendarData(sections);


  return (
    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/60 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between border-b border-indigo-200/60 dark:border-indigo-900/40 pb-3 flex-wrap gap-2">
        <div>
          <h3 className="text-xs font-black uppercase text-indigo-900 dark:text-indigo-300 tracking-wider flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600" />
            Key Academic Term Dates & Calendar Sync
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Term start dates always follow School Settings &gt; School Calendar — edit them there, not here.
          </p>
        </div>
      </div>

      {/*
        These three dates used to be separate editable inputs, stored on the
        widget itself (yearPlannerData.autumnStart/springStart/summerStart)
        and kept in sync with School Settings only by manually clicking a
        "Sync from Dashboard Calendar" button. Any planner that was never
        (re-)synced after a School Settings change — or where that button
        itself was broken, as it was until recently — silently drifted from
        the real term dates forever, which is exactly what put half-term
        breaks (calculated relative to term start) on the wrong week despite
        School Settings being correct. Term dates are now always read live
        from School Settings in every calculation (see
        yearPlannerDateUtils.ts), so showing them here as read-only removes
        the possibility of that drift entirely — there's nothing left to
        fall out of sync.
      */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Autumn Term Start ({schoolTermDates[0]?.title || 'Autumn Term'})
          </label>
          <div className="w-full bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
            <span>{schoolTermDates[0]?.startDate || '2026-09-02'}</span>
            <Lock className="w-3 h-3 text-slate-400 shrink-0" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Spring Term Start ({schoolTermDates[1]?.title || 'Spring Term'})
          </label>
          <div className="w-full bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
            <span>{schoolTermDates[1]?.startDate || '2027-01-04'}</span>
            <Lock className="w-3 h-3 text-slate-400 shrink-0" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Summer Term Start ({schoolTermDates[2]?.title || 'Summer Term'})
          </label>
          <div className="w-full bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
            <span>{schoolTermDates[2]?.startDate || '2027-04-12'}</span>
            <Lock className="w-3 h-3 text-slate-400 shrink-0" />
          </div>
        </div>
      </div>

      {/*
        This used to be a per-widget "add your own event" manager, storing
        entries on yearPlannerData.schoolEvents separately from School
        Settings' own INSET/half-term/holiday/exam calendar — which is
        exactly the same kind of per-widget copy that caused the term-start
        dates above to drift out of sync with School Settings whenever it
        changed (see the comment there). Rather than let a teacher enter a
        SECOND, separately-maintained set of key dates here, this now shows
        School Settings' real calendar directly — read-only, live, and with
        no possibility of drifting from what's actually configured there.
      */}
      <div className="pt-3 border-t border-indigo-200/60 dark:border-indigo-900/40 space-y-3">
        <div>
          <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-300">School Diary Events & Key Dates</h4>
          <p className="text-[11px] text-slate-500">
            INSET days, half-terms, holidays, exams, and key school dates — managed in School Settings &gt; School Calendar.
          </p>
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {schoolHalfTerms.length === 0 ? (
            <p className="text-xs text-slate-500 italic p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
              No key dates configured yet in School Settings &gt; School Calendar.
            </p>
          ) : (
            [...schoolHalfTerms].sort((a, b) => (a.startDate || '').localeCompare(b.startDate || '')).map(evt => {
              const typeInfo = dateTypes.find(dt => dt.id === evt.type);
              return (
                <div key={evt.id} className="flex items-center gap-2 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="w-32 shrink-0 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {evt.startDate}{evt.endDate && evt.endDate !== evt.startDate ? ` – ${evt.endDate}` : ''}
                  </span>
                  <span className="w-28 shrink-0 px-2 py-0.5 rounded-lg text-[11px] font-bold text-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 truncate">
                    {typeInfo?.name || evt.type || 'Event'}
                  </span>
                  <span className="flex-1 text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                    {evt.title}
                  </span>
                  <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
