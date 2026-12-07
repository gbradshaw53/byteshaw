import React from 'react';
import { Calendar, Layers, Compass, FileText, CalendarRange } from 'lucide-react';
import { StudentWeeklyPlannerData } from './useStudentWeeklyPlannerData';
import { SyncFromYearPlannerButton } from '../weekly-planner-parts/SyncFromYearPlannerButton';

export function PlannerHeader({ data }: { data: StudentWeeklyPlannerData }) {
  const {
    block, t, isPathView, setIsPathView, isYearView, setIsYearView,
    setIsExportModalOpen, completedPlannerItems, isTeacherMode,
    onUpdateBlock, getBlockPathInfo, sections, allBlocks
  } = data;

  return (
    <div className={`flex flex-col xl:flex-row items-start xl:items-center justify-between gap-5 ${t.headerBorder}`}>
      <div className="flex items-center gap-4 min-w-0">
        <div className={t.iconWrap}>
          <Calendar className="w-8 h-8 shrink-0" />
        </div>
        <div className="text-left min-w-0">
          <h2 className={t.title} style={t.titleShadow}>{block.title}</h2>
          <p className={t.desc}>{block.content}</p>
        </div>
      </div>

      {/* Progress and View Switcher */}
      <div className="flex flex-wrap items-center justify-start xl:justify-end gap-4 w-full xl:w-auto">
        {/* Toggle Buttons */}
        <div className={t.toggleWrap}>
          <button
            type="button"
            onClick={() => { setIsPathView(false); setIsYearView(false); }}
            className={!isPathView && !isYearView ? t.toggleOn : t.toggleOff}
          >
            <Layers className="w-4 h-4" />
            <span>Weekly View</span>
          </button>
          <button
            type="button"
            onClick={() => { setIsPathView(true); setIsYearView(false); }}
            className={isPathView && !isYearView ? t.toggleOn : t.toggleOff}
          >
            <Compass className="w-4 h-4" />
            <span>My Journey</span>
          </button>
          <button
            type="button"
            onClick={() => { setIsYearView(true); setIsPathView(false); }}
            className={isYearView ? t.toggleOn : t.toggleOff}
            title="A whole-year overview of every term and week at a glance"
          >
            <CalendarRange className="w-4 h-4" />
            <span>Year View</span>
          </button>
        </div>

        {/* Export Plan Button */}
        <button
          type="button"
          onClick={() => setIsExportModalOpen(true)}
          className="flex items-center justify-center gap-2 px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl text-xs font-black shadow-xs transition-all cursor-pointer border border-indigo-400/30 active:scale-95 shrink-0"
          title="Export weekly plan as PDF or copy for OneNote"
        >
          <FileText className="w-4 h-4 text-indigo-100 shrink-0" />
          <span>Export Plan (PDF / OneNote)</span>
        </button>

        {/* Sync from Year Planner Button for Teachers */}
        {isTeacherMode && onUpdateBlock && (
          <div className="w-48 shrink-0">
            <SyncFromYearPlannerButton
              block={block}
              onUpdateBlock={onUpdateBlock}
              allBlocks={allBlocks}
              getBlockPathInfo={getBlockPathInfo || (() => '')}
              sections={sections || []}
            />
          </div>
        )}

        {/* Progress bar */}
        {(() => {
          const totalItems = block.weeklyPlannerData!.weeks.reduce((acc, w) => acc + w.items.length, 0);
          const completedCount = block.weeklyPlannerData!.weeks.reduce((acc, w) => {
            return acc + w.items.filter(item => completedPlannerItems.includes(item.id)).length;
          }, 0);
          const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;
          return (
            <div className={t.progressWrap}>
              <div className={t.progressTitle}>
                <span>My Progress 🚀</span>
                <span className={t.progressPill}>{completedCount}/{totalItems} ({pct}%)</span>
              </div>
              <div className={t.progressBarBg}>
                <div
                  className={t.progressBarFill}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
