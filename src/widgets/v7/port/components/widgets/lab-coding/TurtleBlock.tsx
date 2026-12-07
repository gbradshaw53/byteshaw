import React from 'react';
import { CurriculumBlock } from '../../../types';
import { TurtleWidget } from './TurtleWidget';

interface TurtleBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
}

export function TurtleBlock({
  block,
  isTeacherMode,
  isEditingSettings,
  onUpdateBlock,
  onStudentScoreChange,
}: TurtleBlockProps) {
  return (
    <div className="space-y-4" id={`block-turtle-${block.id}`}>
      {isTeacherMode && isEditingSettings ? (
        <div className="space-y-4 border-2 border-dashed border-indigo-200 rounded-xl p-4 bg-indigo-50/20">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Configure Turtle Widget</span>
          <input
            type="text"
            value={block.title}
            onChange={(e) => onUpdateBlock({ ...block, title: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white font-bold"
            placeholder="Widget Title"
          />
        </div>
      ) : (
        <TurtleWidget blockId={block.id} onStudentScoreChange={onStudentScoreChange} />
      )}
    </div>
  );
}
