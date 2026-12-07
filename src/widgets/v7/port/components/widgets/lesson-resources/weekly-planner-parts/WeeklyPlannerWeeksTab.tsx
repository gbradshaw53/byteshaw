/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock, SectionConfig } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import { WeeklyPlannerWeekHandlers } from './useWeeklyPlannerWeekHandlers';
import { WeeklyPlannerItemHandlers } from './useWeeklyPlannerItemHandlers';
import { WeeklyPlannerWeeksSidebar } from './WeeklyPlannerWeeksSidebar';
import { WeeklyPlannerActiveWeekEditor } from './WeeklyPlannerActiveWeekEditor';

interface WeeklyPlannerWeeksTabProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  state: WeeklyPlannerState;
  weekHandlers: WeeklyPlannerWeekHandlers;
  itemHandlers: WeeklyPlannerItemHandlers;
  allBlocks: CurriculumBlock[];
  getBlockPathInfo: (targetBlockId: string) => string;
  sections?: SectionConfig[];
}

export function WeeklyPlannerWeeksTab({ block, onUpdateBlock, state, weekHandlers, itemHandlers, allBlocks, getBlockPathInfo, sections }: WeeklyPlannerWeeksTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
      <WeeklyPlannerWeeksSidebar block={block} onUpdateBlock={onUpdateBlock} state={state} weekHandlers={weekHandlers} allBlocks={allBlocks} getBlockPathInfo={getBlockPathInfo} sections={sections} />
      <WeeklyPlannerActiveWeekEditor block={block} onUpdateBlock={onUpdateBlock} state={state} weekHandlers={weekHandlers} itemHandlers={itemHandlers} allBlocks={allBlocks} />
    </div>
  );
}
