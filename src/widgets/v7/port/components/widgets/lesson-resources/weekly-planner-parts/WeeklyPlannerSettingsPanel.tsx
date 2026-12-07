/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock, SectionConfig } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import { WeeklyPlannerWeekHandlers } from './useWeeklyPlannerWeekHandlers';
import { WeeklyPlannerItemHandlers } from './useWeeklyPlannerItemHandlers';
import { WeeklyPlannerTermHandlers } from './useWeeklyPlannerTermHandlers';
import { WeeklyPlannerTopicHandlers } from './useWeeklyPlannerTopicHandlers';
import { WeeklyPlannerSettingsHeader } from './WeeklyPlannerSettingsHeader';
import { WeeklyPlannerWeeksTab } from './WeeklyPlannerWeeksTab';
import { WeeklyPlannerTermsTopicsTab } from './WeeklyPlannerTermsTopicsTab';

interface WeeklyPlannerSettingsPanelProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  state: WeeklyPlannerState;
  weekHandlers: WeeklyPlannerWeekHandlers;
  itemHandlers: WeeklyPlannerItemHandlers;
  termHandlers: WeeklyPlannerTermHandlers;
  topicHandlers: WeeklyPlannerTopicHandlers;
  allBlocks: CurriculumBlock[];
  getBlockPathInfo: (targetBlockId: string) => string;
  sections?: SectionConfig[];
}

export function WeeklyPlannerSettingsPanel({
  block, onUpdateBlock, state, weekHandlers, itemHandlers, termHandlers, topicHandlers, allBlocks, getBlockPathInfo, sections,
}: WeeklyPlannerSettingsPanelProps) {
  const { editTab } = state;

  return (
    <div className="space-y-6 border-2 border-dashed border-indigo-200 rounded-3xl p-6 bg-indigo-50/15 text-left">
      <WeeklyPlannerSettingsHeader block={block} onUpdateBlock={onUpdateBlock} state={state} />

      {editTab === 'weeks' && (
        <WeeklyPlannerWeeksTab block={block} onUpdateBlock={onUpdateBlock} state={state} weekHandlers={weekHandlers} itemHandlers={itemHandlers} allBlocks={allBlocks} getBlockPathInfo={getBlockPathInfo} sections={sections} />
      )}

      {editTab === 'settings' && (
        <WeeklyPlannerTermsTopicsTab block={block} termHandlers={termHandlers} topicHandlers={topicHandlers} />
      )}
    </div>
  );
}
