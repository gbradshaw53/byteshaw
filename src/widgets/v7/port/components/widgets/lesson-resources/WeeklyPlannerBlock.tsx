// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CalendarRange } from 'lucide-react';
import { CurriculumBlock, SectionConfig } from '../../../types';
import { StudentWeeklyPlanner } from './StudentWeeklyPlanner';
import { useWeeklyPlannerState } from './weekly-planner-parts/useWeeklyPlannerState';
import { useWeeklyPlannerTermHandlers } from './weekly-planner-parts/useWeeklyPlannerTermHandlers';
import { useWeeklyPlannerTopicHandlers } from './weekly-planner-parts/useWeeklyPlannerTopicHandlers';
import { useWeeklyPlannerWeekHandlers } from './weekly-planner-parts/useWeeklyPlannerWeekHandlers';
import { useWeeklyPlannerItemHandlers } from './weekly-planner-parts/useWeeklyPlannerItemHandlers';
import { WeeklyPlannerSettingsPanel } from './weekly-planner-parts/WeeklyPlannerSettingsPanel';
import { WeeklyPlannerModals } from './weekly-planner-parts/WeeklyPlannerModals';
import { SyncFromYearPlannerButton } from './weekly-planner-parts/SyncFromYearPlannerButton';

interface WeeklyPlannerBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isAdmin: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
  allBlocks: CurriculumBlock[];
  getBlockPathInfo: (targetBlockId: string) => string;
  sections?: SectionConfig[];
}

export function WeeklyPlannerBlock({
  block,
  isTeacherMode,
  isAdmin,
  isEditingSettings,
  onUpdateBlock,
  onStudentScoreChange,
  allBlocks,
  getBlockPathInfo,
  sections = [],
}: WeeklyPlannerBlockProps) {
  const state = useWeeklyPlannerState(block, isTeacherMode, isAdmin, isEditingSettings, onUpdateBlock, allBlocks, getBlockPathInfo);
  const termHandlers = useWeeklyPlannerTermHandlers(block, onUpdateBlock, state, sections);
  const topicHandlers = useWeeklyPlannerTopicHandlers(block, onUpdateBlock, state);
  const weekHandlers = useWeeklyPlannerWeekHandlers(block, isTeacherMode, onUpdateBlock, state);
  const itemHandlers = useWeeklyPlannerItemHandlers(block, onUpdateBlock);

  const {
    isPathView, setIsPathView, isYearView, setIsYearView, completedPlannerItems, saveCompletedItems,
    activePlannerWeekId, setActivePlannerWeekId,
    activeTermId, setActiveTermId, activeTopicId, setActiveTopicId,
    selectedLessonItem, setSelectedLessonItem, getNormalizedLinks,
  } = state;
  const { handleWeekDoubleClick, handleContainerDragStart } = weekHandlers;
  const hasNoWeeks = !block.weeklyPlannerData?.weeks || block.weeklyPlannerData.weeks.length === 0;

  return (
    <div className="space-y-6 animate-fade-in" id={`block-weekly-planner-${block.id}`} onDragStart={handleContainerDragStart} onDragStartCapture={handleContainerDragStart}>
      {hasNoWeeks ? (
        <div className="text-center py-10 px-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 max-w-md mx-auto shadow-xl">
          <CalendarRange className="w-12 h-12 text-indigo-500 mx-auto animate-pulse" />
          <h3 className="text-base font-black text-white">Rethought Weekly Planner</h3>
          <p className="text-xs text-slate-400 font-semibold leading-relaxed">
            Populate your weekly syllabus automatically using dates, terms, and topics configured in your Year Planner and Scheme of Work. All SOW resources and Lesson Plan widgets will be linked!
          </p>
          <div className="pt-2">
            <SyncFromYearPlannerButton
              block={block}
              onUpdateBlock={onUpdateBlock}
              allBlocks={allBlocks}
              getBlockPathInfo={getBlockPathInfo}
              sections={sections}
            />
          </div>
        </div>
      ) : isTeacherMode && isEditingSettings ? (
        <WeeklyPlannerSettingsPanel
          block={block}
          onUpdateBlock={onUpdateBlock}
          state={state}
          weekHandlers={weekHandlers}
          itemHandlers={itemHandlers}
          termHandlers={termHandlers}
          topicHandlers={topicHandlers}
          allBlocks={allBlocks}
          getBlockPathInfo={getBlockPathInfo}
          sections={sections}
        />
      ) : (
        <StudentWeeklyPlanner
          block={block}
          isPathView={isPathView}
          setIsPathView={setIsPathView}
          isYearView={isYearView}
          setIsYearView={setIsYearView}
          completedPlannerItems={completedPlannerItems}
          saveCompletedItems={saveCompletedItems}
          onStudentScoreChange={onStudentScoreChange}
          allBlocks={allBlocks}
          isTeacherMode={isTeacherMode}
          activePlannerWeekId={activePlannerWeekId}
          setActivePlannerWeekId={setActivePlannerWeekId}
          activeTermId={activeTermId}
          setActiveTermId={setActiveTermId}
          activeTopicId={activeTopicId}
          setActiveTopicId={setActiveTopicId}
          handleWeekDoubleClick={handleWeekDoubleClick}
          selectedLessonItem={selectedLessonItem}
          setSelectedLessonItem={setSelectedLessonItem}
          getNormalizedLinks={getNormalizedLinks}
          onUpdateBlock={onUpdateBlock}
          getBlockPathInfo={getBlockPathInfo}
          sections={sections}
          isEditTopicsOpen={state.isEditTopicsOpen}
          setIsEditTopicsOpen={state.setIsEditTopicsOpen}
        />
      )}
      <WeeklyPlannerModals
        block={block}
        allBlocks={allBlocks}
        getBlockPathInfo={getBlockPathInfo}
        state={state}
        itemHandlers={itemHandlers}
        termHandlers={termHandlers}
        topicHandlers={topicHandlers}
        sections={sections}
      />
    </div>
  );
}
