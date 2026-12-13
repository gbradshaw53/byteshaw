/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Lock } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';
import { AssessmentStudentHeader } from './AssessmentStudentHeader';
import { AssessmentStudentScoreboard } from './AssessmentStudentScoreboard';
import ResultsExport from '../../../../../../shared/results/ResultsExport';
import { assessmentResultsReport } from './assessmentResultsReport';
import { AssessmentStudentMcqTab } from './AssessmentStudentMcqTab';
import { AssessmentStudentTextTab } from './AssessmentStudentTextTab';
import { AssessmentStudentYoutubeTab } from './AssessmentStudentYoutubeTab';
import { AssessmentStudentDragDropTab } from './AssessmentStudentDragDropTab';
import { AssessmentStudentMatchTab } from './AssessmentStudentMatchTab';

interface AssessmentStudentViewProps {
  block: CurriculumBlock;
  onStudentScoreChange: (points: number) => void;
  themeMode?: 'light' | 'dark' | 'sepia';
  state: AssessmentState;
  handleGradeWrittenAnswer: (qId: string, questionText: string, studentAnswer: string, sampleAnswer: string, type: 'text' | 'youtube') => void;
}

export function AssessmentStudentView({ block, onStudentScoreChange, themeMode = 'light', state, handleGradeWrittenAnswer }: AssessmentStudentViewProps) {
  const { assessmentActiveTab, attemptsExhausted, attemptCountLoaded, maxAttempts } = state;

  return (
    <div className={`rounded-2xl border transition-colors ${
      themeMode === 'dark'
        ? 'bg-slate-900/40 border-slate-800 text-slate-100'
        : themeMode === 'sepia'
        ? 'bg-[#fcf7ed]/80 border-[#e7d9b8] text-[#2b1b17]'
        : 'bg-white border-slate-200/90 shadow-sm text-slate-900'
    } overflow-hidden`}>
      <AssessmentStudentHeader block={block} themeMode={themeMode} state={state} />

      {attemptCountLoaded && attemptsExhausted && (
        <div className="mx-6 mt-6 flex items-center gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
          <Lock className="w-4 h-4 shrink-0" />
          <span>No attempts remaining — you've used all {maxAttempts} attempt{maxAttempts === 1 ? '' : 's'}. Your answers below are locked as final.</span>
        </div>
      )}

      {/* ACTIVE TAB STUDENT INTERFACE — locked (dimmed, non-interactive)
          once attempts are exhausted, rather than hidden, so a student can
          still review what they answered. */}
      <div className={`p-6 space-y-6 ${attemptCountLoaded && attemptsExhausted ? 'opacity-60 pointer-events-none select-none' : ''}`}>
        {/* ASSESSMENT LIVE SCOREBOARD & PROGRESS WIDGET */}
        <AssessmentStudentScoreboard block={block} themeMode={themeMode} state={state} />

        {assessmentActiveTab === 'mcq' && (
          <AssessmentStudentMcqTab block={block} onStudentScoreChange={onStudentScoreChange} state={state} themeMode={themeMode} />
        )}

        {assessmentActiveTab === 'text' && (
          <AssessmentStudentTextTab block={block} state={state} handleGradeWrittenAnswer={handleGradeWrittenAnswer} themeMode={themeMode} />
        )}

        {assessmentActiveTab === 'youtube' && (
          <AssessmentStudentYoutubeTab block={block} state={state} handleGradeWrittenAnswer={handleGradeWrittenAnswer} themeMode={themeMode} />
        )}

        {assessmentActiveTab === 'dragdrop' && (
          <AssessmentStudentDragDropTab block={block} onStudentScoreChange={onStudentScoreChange} state={state} themeMode={themeMode} />
        )}

        {assessmentActiveTab === 'match' && (
          <AssessmentStudentMatchTab block={block} onStudentScoreChange={onStudentScoreChange} state={state} />
        )}
      </div>

      {/* ByteShaw: results and feedback to paste into OneNote or attach in Teams (outside the locked area). */}
      <div className="px-6 pb-6">
        <ResultsExport getReport={() => assessmentResultsReport(block, state)} dark={themeMode === 'dark'} />
      </div>
    </div>
  );
}
