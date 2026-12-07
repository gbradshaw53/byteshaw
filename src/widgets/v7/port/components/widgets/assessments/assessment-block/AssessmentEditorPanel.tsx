/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';
import { AssessmentEditorHeader } from './AssessmentEditorHeader';
import { AssessmentEditorMcqTab } from './AssessmentEditorMcqTab';
import { AssessmentEditorTextTab } from './AssessmentEditorTextTab';
import { AssessmentEditorYoutubeTab } from './AssessmentEditorYoutubeTab';
import { AssessmentEditorDragDropTab } from './AssessmentEditorDragDropTab';
import { AssessmentEditorMatchTab } from './AssessmentEditorMatchTab';

interface AssessmentEditorPanelProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  state: AssessmentState;
  handleAiGenerate: () => void;
  sectionId?: string;
}

export function AssessmentEditorPanel({ block, onUpdateBlock, state, handleAiGenerate, sectionId }: AssessmentEditorPanelProps) {
  const { assessmentActiveTab } = state;

  return (
    <div className="space-y-6 border-2 border-dashed border-indigo-200 rounded-2xl p-6 bg-indigo-50/10">
      <AssessmentEditorHeader
        block={block}
        onUpdateBlock={onUpdateBlock}
        state={state}
        handleAiGenerate={handleAiGenerate}
      />

      {/* EDITOR CONTENTS */}
      {assessmentActiveTab === 'mcq' && (
        <AssessmentEditorMcqTab block={block} onUpdateBlock={onUpdateBlock} sectionId={sectionId} />
      )}

      {assessmentActiveTab === 'text' && (
        <AssessmentEditorTextTab block={block} onUpdateBlock={onUpdateBlock} />
      )}

      {assessmentActiveTab === 'youtube' && (
        <AssessmentEditorYoutubeTab block={block} onUpdateBlock={onUpdateBlock} />
      )}

      {assessmentActiveTab === 'dragdrop' && (
        <AssessmentEditorDragDropTab block={block} onUpdateBlock={onUpdateBlock} />
      )}

      {assessmentActiveTab === 'match' && (
        <AssessmentEditorMatchTab block={block} onUpdateBlock={onUpdateBlock} />
      )}
    </div>
  );
}
