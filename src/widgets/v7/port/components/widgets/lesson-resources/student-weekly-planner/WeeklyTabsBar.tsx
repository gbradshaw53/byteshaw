import React, { useMemo } from 'react';
import { Globe, Layers, BookOpen, FileText, CheckCircle } from 'lucide-react';
import { StudentWeeklyPlannerData } from './useStudentWeeklyPlannerData';
import lessonPlanningBanner from '../../../../assets/images/lesson_planning_banner_1785747588175.jpg';

export function WeeklyTabsBar({ data }: { data: StudentWeeklyPlannerData }) {
  const {
    block, t, useTerms, useTopics, topics, isTeacherMode, setIsEditTopicsOpen,
    currentActiveTermId, currentActiveTopicId, currentActiveWeekId,
    handleSelectTerm, handleSelectTopic, displayedWeeks,
    completedPlannerItems, setActivePlannerWeekId, handleWeekDoubleClick,
    setIsExportModalOpen,
  } = data;

  // Grouping only makes sense while every topic's weeks are shown together
  // ("All Topics") — once one specific topic is selected, displayedWeeks is
  // already just that topic's own weeks, so a single label would be
  // redundant. Without this, Autumn/Lent/Summer-spanning topics all ran
  // together as one flat wall of week pills with no indication of where
  // one topic ended and the next began.
  const shouldGroupByTopic = useTopics && topics.length > 0 && (!currentActiveTopicId || currentActiveTopicId === 'all');

  const weekTopicGroups = useMemo(() => {
    if (!shouldGroupByTopic) return null;
    const byTopicId = new Map<string, typeof displayedWeeks>();
    const unassigned: typeof displayedWeeks = [];
    for (const w of displayedWeeks) {
      const belongsToKnownTopic = w.topicId && topics.some(top => top.id === w.topicId);
      if (belongsToKnownTopic) {
        const bucket = byTopicId.get(w.topicId!) || [];
        bucket.push(w);
        byTopicId.set(w.topicId!, bucket);
      } else {
        unassigned.push(w);
      }
    }
    const groups = topics
      .map(top => ({ id: top.id, title: top.title, weeks: byTopicId.get(top.id) || [] }))
      .filter(g => g.weeks.length > 0);
    if (unassigned.length > 0) {
      groups.push({ id: 'unassigned', title: 'Unassigned', weeks: unassigned });
    }
    return groups;
  }, [shouldGroupByTopic, displayedWeeks, topics]);

  const renderWeekPill = (w: (typeof displayedWeeks)[number]) => {
    const isActive = w.id === currentActiveWeekId;
    const totalWeekItems = w.items.length;
    const completedWeekItems = w.items.filter(item => completedPlannerItems.includes(item.id)).length;
    const isWeekComplete = totalWeekItems > 0 && completedWeekItems === totalWeekItems;

    return (
      <button
        key={w.id}
        onClick={() => setActivePlannerWeekId(w.id)}
        onDoubleClick={() => handleWeekDoubleClick(w)}
        title={isTeacherMode ? "Double click to edit this week" : undefined}
        className={
          isActive ? t.tabWeekOn :
          isWeekComplete ? t.tabWeekDone : t.tabWeekOff
        }
      >
        <span>Week {w.weekNumber}</span>
        {isWeekComplete ? (
          <CheckCircle className={t.tabWeekCheck} />
        ) : totalWeekItems > 0 ? (
          <span className={isActive ? t.tabWeekPillOn : t.tabWeekPillOff}>
            {completedWeekItems}/{totalWeekItems}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <>
      {/* Teacher Edit Topics Banner if useTopics is false */}
      {isTeacherMode && !useTopics && (
        <div className="flex items-center justify-between bg-purple-50 border border-purple-200 rounded-xl p-3 my-2 text-left">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-bold text-purple-950">Topic-based subdivisions are currently disabled.</span>
          </div>
          <button
            type="button"
            onClick={() => setIsEditTopicsOpen(true)}
            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs shrink-0"
          >
            Enable & Edit Topics
          </button>
        </div>
      )}

      {/* Terms Tab Bar (if useTerms enabled) */}
      {useTerms && block.weeklyPlannerData!.terms && block.weeklyPlannerData!.terms.length > 0 && (
        <div className={t.tabTermWrap}>
          <button
            type="button"
            onClick={() => handleSelectTerm('all')}
            className={currentActiveTermId === 'all' ? t.tabTermOn : t.tabTermOff}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span>All Terms</span>
          </button>
          {block.weeklyPlannerData!.terms.map((term, termIdx) => {
            const isActive = term.id === currentActiveTermId;
            return (
              <button
                key={term.id}
                type="button"
                onClick={() => handleSelectTerm(term.id)}
                className={isActive ? t.tabTermOn : t.tabTermOff}
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>{term.title?.trim() || `Term ${termIdx + 1}`}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Topics Tab Bar (if useTopics enabled) */}
      {useTopics && topics.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none my-3">
          {isTeacherMode && (
            <button
              type="button"
              onClick={() => setIsEditTopicsOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs shrink-0 border border-purple-700"
              title="Edit Topics and Units"
            >
              <BookOpen className="w-4 h-4 text-purple-200" />
              <span>Edit Topics</span>
            </button>
          )}
          <button
            onClick={() => handleSelectTopic('all')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border shrink-0 ${
              currentActiveTopicId === 'all' || !currentActiveTopicId
                ? 'bg-purple-600 border-purple-600 text-white shadow-sm shadow-purple-200 font-black'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span>All Topics</span>
            <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ${currentActiveTopicId === 'all' || !currentActiveTopicId ? 'bg-purple-800 text-purple-100' : 'bg-slate-100 text-slate-500'}`}>
              {useTerms && currentActiveTermId && currentActiveTermId !== 'all'
                ? block.weeklyPlannerData?.weeks.filter(w => w.termId === currentActiveTermId).length || 0
                : block.weeklyPlannerData?.weeks.length || 0} Wks
            </span>
          </button>

          {topics
            .filter(top => {
              if (!useTerms || !currentActiveTermId || currentActiveTermId === 'all') return true;
              if (top.termId) return top.termId === currentActiveTermId;
              return block.weeklyPlannerData!.weeks.some(w => w.termId === currentActiveTermId && w.topicId === top.id);
            })
            .map((top) => {
              const isActive = top.id === currentActiveTopicId;
              const topicWeeksCount = block.weeklyPlannerData!.weeks.filter(w =>
                w.topicId === top.id && (!useTerms || !currentActiveTermId || currentActiveTermId === 'all' || w.termId === currentActiveTermId)
              ).length;
              return (
                <button
                  key={top.id}
                  onClick={() => handleSelectTopic(top.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border shrink-0 ${
                    isActive
                      ? 'bg-purple-600 border-purple-600 text-white shadow-sm shadow-purple-200 font-black'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>{top.title}</span>
                  <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ${isActive ? 'bg-purple-800 text-purple-100' : 'bg-slate-100 text-slate-500'}`}>
                    {topicWeeksCount} {topicWeeksCount === 1 ? 'Wk' : 'Wks'}
                  </span>
                </button>
              );
            })}

          {(() => {
            const unassignedCount = block.weeklyPlannerData!.weeks.filter(w => !w.topicId || !topics.some(t => t.id === w.topicId)).length;
            if (unassignedCount > 0) {
              const isActive = currentActiveTopicId === 'unassigned';
              return (
                <button
                  onClick={() => handleSelectTopic('unassigned')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border shrink-0 ${
                    isActive
                      ? 'bg-amber-600 border-amber-600 text-white shadow-sm shadow-amber-200 font-black'
                      : 'bg-amber-50/80 border-amber-200 text-amber-900 hover:bg-amber-100/80'
                  }`}
                >
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>Unassigned</span>
                  <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ${isActive ? 'bg-amber-800 text-amber-100' : 'bg-amber-200 text-amber-900'}`}>
                    {unassignedCount} Wks
                  </span>
                </button>
              );
            }
            return null;
          })()}
        </div>
      )}

      {/* Selected Topic Overview Banner */}
      {useTopics && currentActiveTopicId && currentActiveTopicId !== 'all' && currentActiveTopicId !== 'unassigned' && (() => {
        const activeTopic = topics.find(tp => tp.id === currentActiveTopicId);
        if (!activeTopic) return null;
        return (
          <div className="relative overflow-hidden bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-sm text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-purple-800/50 my-3 min-h-[100px]">
            <img
              src={lessonPlanningBanner}
              alt="Topic Cover Banner"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-30 mix-blend-overlay pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-purple-950/90 via-slate-900/80 to-slate-950/90 pointer-events-none" />

            <div className="relative z-10 space-y-1">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-purple-300" />
                <span className="text-[11px] font-black tracking-wider uppercase text-purple-200 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/30">Current Unit / Topic Focus</span>
              </div>
              <h4 className="text-base font-black text-white drop-shadow-xs">{activeTopic.title}</h4>
              {activeTopic.description && (
                <p className="text-xs text-purple-100/90 font-medium leading-relaxed drop-shadow-xs">{activeTopic.description}</p>
              )}
            </div>
            <div className="relative z-10 shrink-0 bg-black/40 backdrop-blur-md border border-white/20 px-3.5 py-2 rounded-xl text-center self-start sm:self-auto">
              <span className="block text-[10px] font-bold text-purple-200 uppercase tracking-wider">Weeks in Topic</span>
              <span className="text-sm font-black text-white">{displayedWeeks.length}</span>
            </div>
          </div>
        );
      })()}

      {/* Weeks tab selectors & Export Action — Export used to sit inline in
        * the same flex row as the wrapping week pills, so on a row that
        * wrapped to more than one line it visually landed mid-grid instead
        * of clearly outside it. It's now always its own row underneath. */}
      {displayedWeeks.length > 0 ? (
        <div className="space-y-2.5 my-2">
          {weekTopicGroups ? (
            <div className="space-y-3">
              {weekTopicGroups.map((group) => (
                <div key={group.id}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{group.title}</span>
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="text-[10px] font-bold text-slate-400">{group.weeks.length} {group.weeks.length === 1 ? 'Wk' : 'Wks'}</span>
                  </div>
                  <div className={`${t.tabWeekWrap} flex-wrap gap-1.5`}>
                    {group.weeks.map(renderWeekPill)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={`${t.tabWeekWrap} flex-wrap gap-1.5`}>
              {displayedWeeks.map(renderWeekPill)}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="px-3.5 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 text-indigo-900 border border-indigo-200/80 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-3xs shrink-0 active:scale-95"
              title="Open Export Options for PDF and OneNote"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              <span>Export Plan (PDF / OneNote)</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-6 text-center space-y-3 my-4">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-600">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-black text-amber-950">No Weeks in This Topic Filter</h4>
            <p className="text-xs text-amber-800 font-medium mt-1">
              There are no weeks assigned to this topic filter yet.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              handleSelectTerm('all');
              handleSelectTopic('all');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            <Globe className="w-4 h-4" />
            <span>Show All Weeks ({block.weeklyPlannerData!.weeks.length})</span>
          </button>
        </div>
      )}
    </>
  );
}
