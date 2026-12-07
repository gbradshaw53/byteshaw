import React from 'react';
import { Compass, BookOpen, FileText, Check, Eye, Globe, ExternalLink } from 'lucide-react';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { getWidgetIcon } from '../../../../utils/widgetUtils';
import { StudentWeeklyPlannerData } from './useStudentWeeklyPlannerData';
import { getWeeklyPlannerWeekDate } from '../weekly-planner-parts/weeklyPlannerDateUtils';

export function ActiveWeekPanel({ data }: { data: StudentWeeklyPlannerData }) {
  const {
    block, t, useTopics, topics, displayedWeeks, currentActiveWeekId,
    completedPlannerItems, saveCompletedItems, onStudentScoreChange,
    setSelectedLessonItem, setIsExportModalOpen, getNormalizedLinks, allBlocks,
  } = data;

  const activeWeek = displayedWeeks.find(w => w.id === currentActiveWeekId) || displayedWeeks[0] || block.weeklyPlannerData!.weeks.find(w => w.id === currentActiveWeekId);
  if (!activeWeek) {
    return (
      <div className={t.tabEmptyState}>
        Select a topic or week above to see what's planned! 📅
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Objectives alert */}
      <div className={t.missionWrap}>
        <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12">
          <Compass className="w-32 h-32 text-indigo-500" />
        </div>
        <div className={t.missionIcon}>
          <Compass className="w-6 h-6 text-indigo-500" />
        </div>
        <div className="relative z-10">
          {useTopics && activeWeek.topicId && (() => {
            const curTop = topics.find(tp => tp.id === activeWeek.topicId);
            if (!curTop) return null;
            return (
              <span className="inline-flex items-center gap-1.5 bg-purple-100 text-purple-900 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg border border-purple-200/80 mb-2">
                <BookOpen className="w-3 h-3 text-purple-600 shrink-0" />
                <span>{curTop.title}</span>
              </span>
            );
          })()}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className={t.missionTitle} style={t.missionTitleStyle}>Week {activeWeek.weekNumber} Mission: {activeWeek.title}</h3>
              {(() => {
                const dateStr = getWeeklyPlannerWeekDate(activeWeek, block.weeklyPlannerData!.weeks, block.weeklyPlannerData!.terms);
                return dateStr ? <p className="text-xs font-bold text-slate-500 mt-0.5">w/c {dateStr}</p> : null;
              })()}
            </div>
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-indigo-900 border border-indigo-200/80 rounded-xl text-xs font-black transition-all shadow-2xs cursor-pointer shrink-0 self-start sm:self-auto"
              title="Export week as PDF or copy for OneNote"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              <span>Export Week (PDF/OneNote)</span>
            </button>
          </div>
          <div className={t.missionText}>
            <RichTextRenderer content={activeWeek.objectives} />
          </div>
        </div>
      </div>

      {/* Sessions Checklist */}
      <div className="space-y-4">
        {activeWeek.items.length === 0 ? (
          <div className={t.checklistEmpty}>
            No specific session tasks scheduled for this week yet.
          </div>
        ) : (
          activeWeek.items.map((item) => {
            const isDone = completedPlannerItems.includes(item.id);

            return (
              <div
                key={item.id}
                className={isDone ? t.taskWrapDone : t.taskWrapOff}
              >
                {/* Large checkbox on left */}
                <button
                  onClick={() => {
                    const alreadyDone = completedPlannerItems.includes(item.id);
                    if (alreadyDone) {
                      const updated = completedPlannerItems.filter(id => id !== item.id);
                      saveCompletedItems(updated);
                      onStudentScoreChange(-10); // Deduct 10 XP
                    } else {
                      const updated = [...completedPlannerItems, item.id];
                      saveCompletedItems(updated);
                      onStudentScoreChange(10); // Award 10 XP
                    }
                  }}
                  className={isDone ? t.checkBtnDone : t.checkBtnOff}
                >
                  <Check className={t.checkIcon} />
                </button>

                <div className="flex-1 space-y-2.5 pt-0.5">
                  <div className="flex items-center gap-2">
                    <span className={t.taskDay}>
                      {item.day}
                    </span>
                    {isDone && (
                      <span className={t.taskXp}>
                        +10 XP 🎉
                      </span>
                    )}
                  </div>

                  <h4 className={isDone ? t.taskTitleDone : t.taskTitleOff}>
                    {item.title}
                  </h4>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedLessonItem({ item, weekTitle: activeWeek.title })}
                      className={t.taskActionBtn}
                    >
                      <Eye className="w-4 h-4" />
                      <span>Peek at Lesson Details 👀</span>
                    </button>
                    {(() => {
                      const itemLinks = getNormalizedLinks(item);
                      return itemLinks.map((link, linkIdx) => {
                        if (link.type === 'widget' && link.linkToBlockId) {
                          const targetBlock = allBlocks.find(b => b.id === link.linkToBlockId);
                          const WidgetIcon = getWidgetIcon(targetBlock?.type || link.blockType);
                          const widgetTitle = targetBlock?.title || link.title || 'Widget';
                          return (
                            <div
                              key={item.id + '-wv-w-' + (link.id || linkIdx)}
                              className="inline-flex items-center gap-1 bg-indigo-50/90 hover:bg-indigo-100/90 border border-indigo-200/80 text-indigo-700 rounded-xl p-0.5 transition-all shadow-2xs"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedLessonItem({ item, weekTitle: activeWeek.title })}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold cursor-pointer"
                                title={`View lesson info for ${widgetTitle}`}
                              >
                                <WidgetIcon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                                <span className="truncate max-w-[130px]">{widgetTitle}</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const activeTheme = localStorage.getItem('cs_theme_mode') || 'light';
                                  const url = `${window.location.origin}${window.location.pathname === '/index.html' ? '/' : window.location.pathname}?widget=${link.linkToBlockId}&theme=${activeTheme}`;
                                  window.open(url, '_blank');
                                }}
                                className="p-1 hover:bg-indigo-200/80 text-indigo-600 rounded-lg transition-colors cursor-pointer"
                                title={`Open ${widgetTitle} in a new window ↗️`}
                              >
                                <ExternalLink className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        } else if (link.type === 'external' && link.externalUrl) {
                          return (
                            <div
                              key={item.id + '-wv-ext-' + (link.id || linkIdx)}
                              className="inline-flex items-center gap-1 bg-teal-50/90 hover:bg-teal-100/90 border border-teal-200/80 text-teal-700 rounded-xl p-0.5 transition-all shadow-2xs"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedLessonItem({ item, weekTitle: activeWeek.title })}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold cursor-pointer"
                                title={`View lesson info for ${link.title}`}
                              >
                                <Globe className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                <span className="truncate max-w-[130px]">{link.title}</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const url = link.externalUrl!.startsWith('http') ? link.externalUrl! : `https://${link.externalUrl!}`;
                                  window.open(url, '_blank');
                                }}
                                className="p-1 hover:bg-teal-200/80 text-teal-600 rounded-lg transition-colors cursor-pointer"
                                title={`Open ${link.title} in a new tab 🌐`}
                              >
                                <ExternalLink className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        }
                        return null;
                      });
                    })()}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
