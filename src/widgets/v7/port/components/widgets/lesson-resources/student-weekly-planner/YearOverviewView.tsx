import React from 'react';
import { CalendarRange, Layers, Check } from 'lucide-react';
import { StudentWeeklyPlannerData } from './useStudentWeeklyPlannerData';
import { getWeeklyPlannerWeekDate } from '../weekly-planner-parts/weeklyPlannerDateUtils';

/**
 * A condensed, whole-year-at-once view — every term (or the single
 * "Curriculum Roadmap" list when terms aren't in use, same fallback
 * JourneyPathView uses) rendered as a row of compact week chips rather
 * than JourneyPathView's full cards, so a teacher or student can see the
 * shape of the whole year on one screen instead of scrolling through
 * every week's full content. Clicking a chip jumps straight to that week
 * in Weekly View, the same destination handleWeekDoubleClick already
 * takes a teacher to elsewhere in this widget.
 */
export function YearOverviewView({ data }: { data: StudentWeeklyPlannerData }) {
  const {
    block, t, useTerms, completedPlannerItems,
    setActiveTermId, setActivePlannerWeekId, setIsYearView,
  } = data;

  const terms = block.weeklyPlannerData!.terms || [];
  const allWeeks = block.weeklyPlannerData!.weeks;

  const termsToRender = (useTerms && terms.length > 0)
    ? terms
    : [{ id: 'all', title: 'Curriculum Roadmap' }];

  const jumpToWeek = (weekId: string, termId?: string) => {
    if (termId && useTerms) setActiveTermId(termId);
    setActivePlannerWeekId(weekId);
    setIsYearView(false);
  };

  return (
    <div className="space-y-8 py-4 animate-fade-in text-left">
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
        <CalendarRange className="w-6 h-6 text-indigo-600 shrink-0" />
        <div>
          <h3 className="text-sm font-black text-indigo-900">Year at a Glance</h3>
          <p className="text-xs text-indigo-700/80 font-medium">
            Every {useTerms ? 'term and ' : ''}week in one view — click any week to jump straight to it.
          </p>
        </div>
      </div>

      {termsToRender.map((term, termIdx) => {
        const termWeeks = term.id === 'all' ? allWeeks : allWeeks.filter(w => w.termId === term.id);
        if (termWeeks.length === 0) return null;
        // A term set up in School Settings > Calendar Dates (e.g. via its
        // bulk import) can end up with a blank title — that's a real,
        // still-live gap in this data, not just a display bug, but a
        // blank <h3> reads as broken/missing here where the label is the
        // only thing distinguishing one term's block from the next.
        const termLabel = term.title?.trim() || `Term ${termIdx + 1}`;

        const totalItems = termWeeks.reduce((acc, w) => acc + w.items.length, 0);
        const doneItems = termWeeks.reduce((acc, w) => acc + w.items.filter(i => completedPlannerItems.includes(i.id)).length, 0);

        return (
          <div key={term.id} className="space-y-3">
            {useTerms && (
              <div className={t.pathTermBorder}>
                <div className={t.pathTermIcon}>
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className={t.pathTermTitle}>{termLabel}</h3>
                <span className={t.pathTermCount}>
                  {termWeeks.length} {termWeeks.length === 1 ? 'Week' : 'Weeks'}
                  {totalItems > 0 ? ` · ${doneItems}/${totalItems} Done` : ''}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
              {termWeeks.map((week) => {
                const weekTotal = week.items.length;
                const weekDone = week.items.filter(i => completedPlannerItems.includes(i.id)).length;
                const isWeekDone = weekTotal > 0 && weekDone === weekTotal;
                const dateStr = getWeeklyPlannerWeekDate(week, allWeeks, terms);

                return (
                  <button
                    key={week.id}
                    type="button"
                    onClick={() => jumpToWeek(week.id, week.termId)}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer group ${
                      isWeekDone
                        ? 'bg-emerald-50 border-emerald-200 hover:border-emerald-400'
                        : weekDone > 0
                        ? 'bg-amber-50 border-amber-200 hover:border-amber-400'
                        : 'bg-white border-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                        Week {week.weekNumber}
                      </span>
                      {isWeekDone && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3px]" />}
                    </div>
                    {dateStr && (
                      <div className="text-[9px] font-bold text-slate-400 mb-1">w/c {dateStr}</div>
                    )}
                    <div className="text-xs font-bold text-slate-800 line-clamp-2 group-hover:text-indigo-700 transition-colors">
                      {week.title || 'Untitled Week'}
                    </div>
                    {weekTotal > 0 && (
                      <div className="text-[9px] font-semibold text-slate-400 mt-1">{weekDone}/{weekTotal} done</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
