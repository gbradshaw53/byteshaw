/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock, CurriculumPages } from '../../../types';
import { CURRICULUM_MAP_DEFAULT_DATA } from './curriculum-map/curriculumMapDefaultData';
import { CurriculumMapEditor } from './curriculum-map/CurriculumMapEditor';
import { CurriculumMapInteractiveView } from './curriculum-map/CurriculumMapInteractiveView';

interface CurriculumMapBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allPages?: CurriculumPages;
}

export function CurriculumMapBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock, allPages }: CurriculumMapBlockProps) {
  const data = block.curriculumMapData || CURRICULUM_MAP_DEFAULT_DATA;

  if (isTeacherMode && isEditingSettings) {
    return (
      <CurriculumMapEditor
        data={data}
        onChange={(next) => onUpdateBlock({ ...block, curriculumMapData: next })}
        allPages={allPages}
      />
    );
  }

  return (
    <CurriculumMapInteractiveView
      data={data}
      blockId={block.id}
      isTeacherMode={isTeacherMode}
      onUpdateData={(nextData) => onUpdateBlock({ ...block, curriculumMapData: nextData })}
    />
  );
}

