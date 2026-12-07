/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';
import { QuestionVisual } from './assessmentHelpers';
import { AssessmentQuestionNav, useQuestionNav, QuestionDotStatus } from './AssessmentQuestionNav';

interface AssessmentStudentTextTabProps {
  block: CurriculumBlock;
  state: AssessmentState;
  handleGradeWrittenAnswer: (qId: string, questionText: string, studentAnswer: string, sampleAnswer: string, type: 'text' | 'youtube') => void;
  themeMode?: 'light' | 'dark' | 'sepia';
}

export function AssessmentStudentTextTab({ block, state, handleGradeWrittenAnswer, themeMode = 'light' }: AssessmentStudentTextTabProps) {
  const {
    assessmentTextAnswers, setAssessmentTextAnswers,
    assessmentTextChecked, assessmentTextGrades,
  } = state;
  const textQuestions = block.assessmentData?.textQuestions || [];
  const nav = useQuestionNav(textQuestions.length);

  if (!block.assessmentData) return null;
  if (textQuestions.length === 0) {
    return <div className="text-center py-8 text-slate-400 text-xs font-semibold">No written questions available.</div>;
  }

  const dotStatus = (i: number): QuestionDotStatus => (assessmentTextChecked[textQuestions[i].id] ? 'done' : 'todo');

  const q = textQuestions[nav.index];
  const response = assessmentTextAnswers[q.id] || '';
  const isSubmitted = assessmentTextChecked[q.id];

  return (
    <div className="space-y-4">
      <AssessmentQuestionNav
        current={nav.index}
        total={textQuestions.length}
        onPrev={nav.goPrev}
        onNext={nav.goNext}
        onJump={nav.setIndex}
        dotStatus={dotStatus}
        themeMode={themeMode}
      />

      <div className={`p-5 rounded-2xl border-2 border-l-4 transition-all ${
        themeMode === 'dark'
          ? 'bg-slate-900/30 border-slate-800 border-l-violet-500'
          : themeMode === 'sepia'
          ? 'bg-[#fcf7ed] border-[#e7d9b8] border-l-violet-500'
          : 'bg-white border-slate-200 border-l-violet-500 shadow-sm'
      }`}>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white text-sm font-black shadow-sm">
              {nav.index + 1}
            </span>
            <div className="flex-1 space-y-1 pt-0.5">
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-snug">{q.question}</h4>
              <QuestionVisual imageUrl={q.imageUrl} codeSnippet={q.codeSnippet} />
            </div>
          </div>

          <div className="pl-11 space-y-2">
            <textarea
              disabled={isSubmitted}
              value={response}
              onChange={(e) => {
                setAssessmentTextAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
              }}
              placeholder={q.placeholder || 'Type your written explanation...'}
              className="w-full border-2 border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-500 focus:border-violet-400 font-semibold"
              rows={5}
            />

            {!isSubmitted ? (
              <button
                onClick={() => {
                  handleGradeWrittenAnswer(q.id, q.question, response, q.sampleAnswer || '', 'text');
                }}
                disabled={!response.trim()}
                className="px-5 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Submit Written Answer</span>
              </button>
            ) : (
              <div className="space-y-2 animate-fade-in">
                {assessmentTextGrades[q.id]?.loading ? (
                  <div className="p-4 bg-indigo-50/30 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 rounded-xl text-xs flex items-center gap-3">
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                    <div className="space-y-1">
                      <p className="font-extrabold text-indigo-800 dark:text-indigo-300 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 animate-pulse text-indigo-500" />
                        Checking your answer...
                      </p>
                      <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">Comparing against technical criteria & key terminology...</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="p-4 bg-slate-900 text-slate-100 rounded-xl text-xs border border-slate-800 shadow-sm space-y-2 text-left">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="font-black text-[10px] text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> {(assessmentTextGrades[q.id] as { unmarked?: boolean } | undefined)?.unmarked ? 'Model answer' : 'AI Teacher Assessment'}
                        </span>
                        {!(assessmentTextGrades[q.id] as { unmarked?: boolean } | undefined)?.unmarked && <span className={`px-2.5 py-1 rounded-lg text-xs font-black select-none ${
                          (assessmentTextGrades[q.id]?.score || 0) >= 4
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : (assessmentTextGrades[q.id]?.score || 0) >= 3
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          Score: {assessmentTextGrades[q.id]?.score || 0} / 5 Marks
                        </span>}
                      </div>
                      <p className="font-bold text-slate-300 leading-relaxed text-xs">
                        {assessmentTextGrades[q.id]?.feedback || 'No feedback received.'}
                      </p>
                    </div>

                    <div className="p-4 bg-slate-100/50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1 text-left">
                      <span className="text-[9px] uppercase font-black text-slate-400 block">Model Sample Answer Checklist</span>
                      <p className="font-semibold text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{q.sampleAnswer}</p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
