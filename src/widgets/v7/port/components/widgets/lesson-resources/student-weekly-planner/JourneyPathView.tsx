import React from 'react';
import { Compass, Layers, Check, Eye } from 'lucide-react';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { StudentWeeklyPlannerData } from './useStudentWeeklyPlannerData';

export function JourneyPathView({ data }: { data: StudentWeeklyPlannerData }) {
  const {
    block, t, useTerms, completedPlannerItems, isTeacherMode,
    handleWeekDoubleClick, setSelectedLessonItem,
  } = data;

  return (
    <div className="space-y-10 py-4 animate-fade-in text-left">
      {/* Introduction / Path Legend */}
      <div className={t.pathLegendWrap}>
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Compass className="w-24 h-24 text-fuchsia-500" />
        </div>
        <div className="flex items-start gap-4 relative z-10">
          <div className={t.pathLegendIcon}>
            <Compass className="w-6 h-6 text-fuchsia-500" />
          </div>
          <div>
            <h3 className={t.pathLegendTitle}>🗺️ Your Learning Journey</h3>
            <p className={t.pathLegendDesc}>
              Follow the path week by week. Complete activities to level up your progress!
            </p>
          </div>
        </div>
        <div className={t.pathLegendPills}>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow-sm block"></span>
            <span>Done!</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-slate-100 block border-2 border-slate-300"></span>
            <span>To Do</span>
          </div>
        </div>
      </div>

      {/* Render Terms or a single roadmap list */}
      {(() => {
        const termsToRender = (useTerms && block.weeklyPlannerData!.terms && block.weeklyPlannerData!.terms.length > 0)
          ? block.weeklyPlannerData!.terms
          : [{ id: 'all', title: 'Curriculum Roadmap' }];

        return termsToRender.map((term, termIdx) => {
          const termWeeks = (term.id === 'all')
            ? block.weeklyPlannerData!.weeks
            : block.weeklyPlannerData!.weeks.filter(w => w.termId === term.id);

          if (termWeeks.length === 0) return null;
          // A term set up via School Settings > Calendar Dates can end up
          // with a blank title (e.g. from a bulk import) — fall back to a
          // positional name rather than showing an empty heading.
          const termLabel = term.title?.trim() || `Term ${termIdx + 1}`;

          return (
            <div key={term.id} className="space-y-6">
              {useTerms && (
                <div className={t.pathTermBorder}>
                  <div className={t.pathTermIcon}>
                    <Layers className="w-5 h-5" />
                  </div>
                  <h3 className={t.pathTermTitle}>{termLabel}</h3>
                  <span className={t.pathTermCount}>
                    {termWeeks.length} {termWeeks.length === 1 ? 'Week' : 'Weeks'}
                  </span>
                </div>
              )}

              {/* Path Timeline container */}
              <div className={t.pathLine}>
                {termWeeks.map((week) => {
                  const totalItems = week.items.length;
                  const completedCount = week.items.filter(item => completedPlannerItems.includes(item.id)).length;
                  const isWeekDone = totalItems > 0 && completedCount === totalItems;
                  const weekProgressPercent = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

                  return (
                    <div key={week.id} className="relative group/node">
                      {/* Path Dot Connector */}
                      <div className={
                        isWeekDone ? t.pathDotDone :
                        completedCount > 0 ? t.pathDotWip : t.pathDotOff
                      }>
                        {isWeekDone ? (
                          <Check className="w-4 h-4 stroke-[4px]" />
                        ) : (
                          <span className="text-[10px] font-black">W{week.weekNumber}</span>
                        )}
                      </div>

                      {/* Week Card */}
                      <div
                        onDoubleClick={() => handleWeekDoubleClick(week)}
                        title={isTeacherMode ? "Double click to edit this week" : undefined}
                        className={
                          isWeekDone ? t.pathCardDone :
                          completedCount > 0 ? t.pathCardWip : t.pathCardOff
                        }>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h4 className={t.pathCardTitle} style={t.pathCardTitleStyle}>
                              <span>Week {week.weekNumber}: {week.title}</span>
                              {totalItems > 0 && (
                                <span className={
                                  isWeekDone ? t.pathCardPillDone :
                                  completedCount > 0 ? t.pathCardPillWip : t.pathCardPillOff
                                }>
                                  {completedCount}/{totalItems} Done
                                </span>
                              )}
                            </h4>
                            {week.objectives && (
                              <div className={t.pathCardObjectives}>
                                <RichTextRenderer content={week.objectives} />
                              </div>
                            )}
                          </div>

                          {totalItems > 0 && (
                            <div className={t.pathCardProgressWrap}>
                              <div
                                className={
                                  isWeekDone ? t.pathCardProgressDone : t.pathCardProgressWip
                                }
                                style={{ width: `${weekProgressPercent}%` }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Items of the week */}
                        {week.items.length === 0 ? (
                          <div className={t.pathEmptyWeek}>
                            No direct sessions planned for this week.
                          </div>
                        ) : (
                          <div className={t.pathItemsWrap}>
                            {week.items.map((item) => {
                              const isDone = completedPlannerItems.includes(item.id);
                              return (
                                <div
                                  key={item.id}
                                  className={isDone ? t.pathItemDone : t.pathItemOff}
                                >
                                  {/* Checkbox + Title */}
                                  <div className="flex items-center gap-3">
                                    <div className={isDone ? t.pathItemCheckDone : t.pathItemCheckOff + ' ' + t.pathItemCheck}>
                                      <Check className="w-3 h-3 stroke-[4px]" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className={isDone ? t.pathItemTitleDone : t.pathItemTitleOff}>
                                        {item.title}
                                      </span>
                                      {isDone && (
                                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-600 uppercase tracking-wider">
                                          +10 XP
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Actions */}
                                  <div className="flex flex-wrap items-center gap-2 mt-2 md:mt-0 pl-7 md:pl-0">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedLessonItem({ item, weekTitle: week.title })}
                                      className={isDone ? t.pathItemActionDone : t.pathItemActionOff}
                                    >
                                      <Eye className="w-3.5 h-3.5 inline-block mr-1.5" />
                                      View Info
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        });
      })()}
    </div>
  );
}
