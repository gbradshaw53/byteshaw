/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock } from '../../../types';
import { NetworkTopologySimulator } from './NetworkTopologySimulator';

interface NetworkTopologyBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings?: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
  themeMode?: 'light' | 'dark' | 'sepia';
}

export function NetworkTopologyBlock({
  block,
  isTeacherMode,
  isEditingSettings = false,
  onUpdateBlock,
  onStudentScoreChange,
  themeMode = 'dark'
}: NetworkTopologyBlockProps) {
  return (
    <div className="space-y-4">
      {block.title && (
        <div className="flex items-center justify-between bg-slate-900/90 text-white p-4 rounded-2xl border border-slate-800 shadow-lg">
          <div>
            <h3 className="text-lg font-black tracking-tight">{block.title}</h3>
            {block.content && (
              <p className="text-xs text-slate-400 mt-1">{block.content}</p>
            )}
          </div>
        </div>
      )}
      <NetworkTopologySimulator blockId={block.id} onStudentScoreChange={onStudentScoreChange} />
    </div>
  );
}
