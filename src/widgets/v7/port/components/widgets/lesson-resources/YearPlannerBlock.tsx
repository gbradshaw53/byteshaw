/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock, SectionConfig } from '../../../types';
import { YEAR_PLANNER_DEFAULT_DATA } from './year-planner/yearPlannerDefaultData';
import { YearPlannerView } from './year-planner/YearPlannerView';
import { YearPlannerEditor } from './year-planner/YearPlannerEditor';
import { YearPlannerExportModal } from './year-planner/YearPlannerExportModal';
import { useYearPlannerTermSelection } from './year-planner/useYearPlannerTermSelection';

interface YearPlannerBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
  allBlocks?: CurriculumBlock[];
  getBlockPathInfo?: (id: string) => string;
  sections?: SectionConfig[];
  /** The section (year group page id) this Year Planner widget itself lives on —
   * used as the default target when creating a new standalone SOW from the
   * Schemes of Work tab, so it lands next to the widget instead of on whatever
   * page happens to be first in sections. */
  sectionId?: string;
  curriculumActions?: {
    handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void;
    handleUpdateBlockAnywhere?: (blockId: string, updatedBlock: CurriculumBlock) => void;
    handleDeleteBlock?: (blockId: string) => void;
    handleDeleteBlockAnywhere?: (blockId: string) => void;
  };
}

export function YearPlannerBlock({
  block,
  isTeacherMode,
  isEditingSettings,
  onUpdateBlock,
  allBlocks = [],
  getBlockPathInfo,
  sections = [],
  sectionId,
  curriculumActions,
}: YearPlannerBlockProps) {
  const [showExportModal, setShowExportModal] = React.useState(false);
  const data = block.yearPlannerData || YEAR_PLANNER_DEFAULT_DATA;

  // Owned here (rather than inside YearPlannerEditor/YearPlannerView
  // individually) so the selected year group + term pill survive switching
  // between edit and student view — see useYearPlannerTermSelection's own
  // comment for why that switch used to reset the selection every time.
  const termSelection = useYearPlannerTermSelection(data, sections);

  return (
    <div className="space-y-6 animate-fade-in" id={`block-year-planner-${block.id}`}>
      {isTeacherMode && isEditingSettings ? (
        <YearPlannerEditor
          block={block}
          onUpdateBlock={onUpdateBlock}
          allBlocks={allBlocks}
          getBlockPathInfo={getBlockPathInfo}
          sections={sections}
          sectionId={sectionId}
          onOpenExport={() => setShowExportModal(true)}
          curriculumActions={curriculumActions}
          termSelection={termSelection}
        />
      ) : (
        <YearPlannerView
          data={data}
          blockId={block.id}
          isTeacherMode={isTeacherMode}
          allBlocks={allBlocks}
          getBlockPathInfo={getBlockPathInfo}
          sections={sections}
          onOpenExport={() => setShowExportModal(true)}
          block={block}
          onUpdateBlock={onUpdateBlock}
          sectionId={sectionId}
          curriculumActions={curriculumActions}
          termSelection={termSelection}
        />
      )}

      <YearPlannerExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        block={block}
        yearPlannerData={data}
        sections={sections}
        allBlocks={allBlocks}
      />
    </div>
  );
}
