import React from 'react';
import { CurriculumBlock, WeeklyPlannerWeek, WeeklyPlannerItem } from '../../../types';
import UrlOverlayModal from '../../modals/UrlOverlayModal';
import { WeeklyPlannerExportModal } from './WeeklyPlannerExportModal';
import { useStudentWeeklyPlannerData } from './student-weekly-planner/useStudentWeeklyPlannerData';
import { PlannerHeader } from './student-weekly-planner/PlannerHeader';
import { JourneyPathView } from './student-weekly-planner/JourneyPathView';
import { WeeklyTabsBar } from './student-weekly-planner/WeeklyTabsBar';
import { ActiveWeekPanel } from './student-weekly-planner/ActiveWeekPanel';
import { LessonDetailsModal } from './student-weekly-planner/LessonDetailsModal';
import { YearOverviewView } from './student-weekly-planner/YearOverviewView';

interface StudentWeeklyPlannerProps {
  block: CurriculumBlock;
  isPathView: boolean;
  setIsPathView: (val: boolean) => void;
  isYearView: boolean;
  setIsYearView: (val: boolean) => void;
  completedPlannerItems: string[];
  saveCompletedItems: (items: string[]) => void;
  onStudentScoreChange: (score: number) => void;
  allBlocks: CurriculumBlock[];
  isTeacherMode: boolean;
  activePlannerWeekId: string | null;
  setActivePlannerWeekId: (id: string) => void;
  activeTermId: string | null;
  setActiveTermId: (id: string) => void;
  activeTopicId?: string | null;
  setActiveTopicId?: (id: string) => void;
  handleWeekDoubleClick: (week: WeeklyPlannerWeek) => void;
  selectedLessonItem: { item: WeeklyPlannerItem; weekTitle: string } | null;
  setSelectedLessonItem: (val: { item: WeeklyPlannerItem; weekTitle: string } | null) => void;
  getNormalizedLinks: (item: WeeklyPlannerItem) => any[];
  onUpdateBlock?: (block: CurriculumBlock) => void;
  isEditTopicsOpen: boolean;
  setIsEditTopicsOpen: (val: boolean) => void;
}

export function StudentWeeklyPlanner(props: StudentWeeklyPlannerProps) {
  const data = useStudentWeeklyPlannerData(props);
  const {
    block, isPathView, isYearView, isUrlModalOpen, setIsUrlModalOpen, selectedUrl, selectedTitle, position,
    isExportModalOpen, setIsExportModalOpen, activePlannerWeekId, activeTermId, activeTopicId,
    completedPlannerItems, getNormalizedLinks, allBlocks,
  } = data;

  return (
    <>
      <PlannerHeader data={data} />

      {isYearView ? (
        <YearOverviewView data={data} />
      ) : isPathView ? (
        <JourneyPathView data={data} />
      ) : (
        <>
          <WeeklyTabsBar data={data} />
          <ActiveWeekPanel data={data} />
        </>
      )}

      <LessonDetailsModal data={data} />

      <UrlOverlayModal
        isOpen={isUrlModalOpen}
        onClose={() => setIsUrlModalOpen(false)}
        url={selectedUrl}
        title={selectedTitle}
        position={position || undefined}
      />

      <WeeklyPlannerExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        block={block}
        activePlannerWeekId={activePlannerWeekId}
        activeTermId={activeTermId}
        activeTopicId={activeTopicId}
        completedPlannerItems={completedPlannerItems}
        getNormalizedLinks={getNormalizedLinks}
        allBlocks={allBlocks}
      />
    </>
  );
}
