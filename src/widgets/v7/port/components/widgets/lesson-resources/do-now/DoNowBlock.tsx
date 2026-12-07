/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock } from '../../../../types';
import { DoNowEditor } from './DoNowEditor';
import { DoNowStudentView } from './DoNowStudentView';

interface DoNowBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export function DoNowBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: DoNowBlockProps) {
  const data = block.doNowData || { topicTitle: 'Do Now', markdownTasks: '' };

  if (isTeacherMode && isEditingSettings) {
    return <DoNowEditor block={block} data={data} onUpdateBlock={onUpdateBlock} />;
  }

  return <DoNowStudentView blockId={block.id} data={data} />;
}
