/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { useAssessmentState } from './useAssessmentState';
import { useAssessmentGrading } from './useAssessmentGrading';
import { AssessmentEditorPanel } from './AssessmentEditorPanel';
import { AssessmentStudentView } from './AssessmentStudentView';

interface AssessmentBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
  themeMode?: 'light' | 'dark' | 'sepia';
  sectionId?: string;
  userRole?: string;
}

export function AssessmentBlock({
  block,
  isTeacherMode,
  onUpdateBlock,
  onStudentScoreChange,
  themeMode = 'light',
  sectionId,
  userRole,
}: AssessmentBlockProps) {
  const state = useAssessmentState(block, userRole, sectionId);
  const { handleGradeWrittenAnswer, handleAiGenerate } = useAssessmentGrading(block, onUpdateBlock, onStudentScoreChange, state);
  // A teacher building/reviewing this assessment has never been able to
  // see it the way a student actually would — the only options were
  // guessing from the raw editor form, or genuinely impersonating a
  // student account. Reuses the real AssessmentStudentView (not a mockup),
  // and stays side-effect-free automatically: every score/progress-saving
  // path in useAssessmentState.ts already gates on isStaffRole(userRole),
  // which is still true here since this is a real teacher's own role, not
  // an actual student session.
  const [isPreviewing, setIsPreviewing] = useState(false);

  if (!block.assessmentData) return null;

  return (
    <div className="space-y-6 animate-fade-in text-left" id={`block-assessment-${block.id}`}>
      {isTeacherMode && (
        <div className={`flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 border ${isPreviewing ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'}`}>
          <span className={`text-xs font-bold ${isPreviewing ? 'text-amber-800' : 'text-slate-500'}`}>
            {isPreviewing ? 'Previewing as a student — nothing here is saved or recorded' : 'Teacher Mode'}
          </span>
          <button
            type="button"
            onClick={() => setIsPreviewing((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              isPreviewing ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {isPreviewing ? <><EyeOff className="w-3.5 h-3.5" /> Back to Editor</> : <><Eye className="w-3.5 h-3.5" /> Preview as Student</>}
          </button>
        </div>
      )}

      {isTeacherMode && !isPreviewing ? (
        <AssessmentEditorPanel
          block={block}
          onUpdateBlock={onUpdateBlock}
          state={state}
          handleAiGenerate={handleAiGenerate}
          sectionId={sectionId}
        />
      ) : (
        <AssessmentStudentView
          block={block}
          onStudentScoreChange={onStudentScoreChange}
          themeMode={themeMode}
          state={state}
          handleGradeWrittenAnswer={handleGradeWrittenAnswer}
        />
      )}
    </div>
  );
}
