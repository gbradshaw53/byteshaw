/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock, SectionConfig } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import { WeeklyPlannerWeekHandlers } from './useWeeklyPlannerWeekHandlers';
import { WeeklyPlannerWeeksSidebarTopicsView } from './WeeklyPlannerWeeksSidebarTopicsView';
import { WeeklyPlannerWeeksSidebarTermsView } from './WeeklyPlannerWeeksSidebarTermsView';
import { WeeklyPlannerWeeksSidebarFlatView } from './WeeklyPlannerWeeksSidebarFlatView';
import { SyncFromYearPlannerButton } from './SyncFromYearPlannerButton';
import { ClearPlannerButton } from './ClearPlannerButton';

interface WeeklyPlannerWeeksSidebarProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  state: WeeklyPlannerState;
  weekHandlers: WeeklyPlannerWeekHandlers;
  allBlocks: CurriculumBlock[];
  getBlockPathInfo: (targetBlockId: string) => string;
  sections?: SectionConfig[];
}

export function WeeklyPlannerWeeksSidebar({ block, onUpdateBlock, state, weekHandlers, allBlocks, getBlockPathInfo, sections }: WeeklyPlannerWeeksSidebarProps) {
  return (
    <div className="lg:col-span-4 bg-white border border-slate-200/80 p-4.5 rounded-2xl shadow-3xs text-left space-y-4 lg:sticky lg:top-4">
      <div>
        <span className="block text-xs font-black uppercase text-slate-800 tracking-wider">Syllabus Weeks Directory</span>
        <span className="block text-[10px] text-slate-500 font-semibold mt-0.5 leading-relaxed">
          Drag and drop cards vertically to re-sequence. Click any card to edit details below. Double click to load in main page.
        </span>
      </div>

      <SyncFromYearPlannerButton
        block={block}
        onUpdateBlock={onUpdateBlock}
        allBlocks={allBlocks}
        getBlockPathInfo={getBlockPathInfo}
        sections={sections}
      />

      <ClearPlannerButton
        block={block}
        onUpdateBlock={onUpdateBlock}
      />

      {block.weeklyPlannerData!.useTopics && block.weeklyPlannerData!.topics && block.weeklyPlannerData!.topics.length > 0 ? (
        <WeeklyPlannerWeeksSidebarTopicsView block={block} onUpdateBlock={onUpdateBlock} state={state} weekHandlers={weekHandlers} allBlocks={allBlocks} />
      ) : block.weeklyPlannerData!.useTerms && block.weeklyPlannerData!.terms && block.weeklyPlannerData!.terms.length > 0 ? (
        <WeeklyPlannerWeeksSidebarTermsView block={block} onUpdateBlock={onUpdateBlock} state={state} weekHandlers={weekHandlers} allBlocks={allBlocks} />
      ) : (
        <WeeklyPlannerWeeksSidebarFlatView block={block} onUpdateBlock={onUpdateBlock} state={state} weekHandlers={weekHandlers} allBlocks={allBlocks} />
      )}
    </div>
  );
}
