/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Check, Info } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';
import { QuestionVisual } from './assessmentHelpers';
import { AssessmentQuestionNav, useQuestionNav, QuestionDotStatus } from './AssessmentQuestionNav';
import { AssessmentCorrectCelebration } from './AssessmentCorrectCelebration';
import { AssessmentMascot, AssessmentMascotMood, pickAssessmentMascotMessage } from './AssessmentMascot';

interface AssessmentStudentMcqTabProps {
  block: CurriculumBlock;
  onStudentScoreChange: (points: number) => void;
  state: AssessmentState;
  themeMode?: 'light' | 'dark' | 'sepia';
}

// A distinct accent per question (cycling) so a run of questions doesn't
// read as one long indigo-on-white form — same cycling-palette convention
// as DragDropTab's ZONE_ACCENTS.
const QUESTION_ACCENTS = [
  { border: 'border-l-violet-500', badge: 'from-violet-500 to-indigo-600', ring: 'ring-violet-200 dark:ring-violet-900', wash: 'from-violet-50/80' },
  { border: 'border-l-sky-500', badge: 'from-sky-500 to-cyan-600', ring: 'ring-sky-200 dark:ring-sky-900', wash: 'from-sky-50/80' },
  { border: 'border-l-amber-500', badge: 'from-amber-500 to-orange-600', ring: 'ring-amber-200 dark:ring-amber-900', wash: 'from-amber-50/80' },
  { border: 'border-l-emerald-500', badge: 'from-emerald-500 to-teal-600', ring: 'ring-emerald-200 dark:ring-emerald-900', wash: 'from-emerald-50/80' },
  { border: 'border-l-fuchsia-500', badge: 'from-fuchsia-500 to-pink-600', ring: 'ring-fuchsia-200 dark:ring-fuchsia-900', wash: 'from-fuchsia-50/80' },
];

// A Kahoot-style coloured letter badge per option (A/B/C/D...) — always
// visible regardless of selection state, so the option list itself reads
// as colourful rather than only turning colourful once marked.
const OPTION_LETTER_COLORS = ['bg-rose-500', 'bg-sky-500', 'bg-amber-500', 'bg-emerald-500', 'bg-fuchsia-500', 'bg-indigo-500'];

export function AssessmentStudentMcqTab({ block, onStudentScoreChange, state, themeMode = 'light' }: AssessmentStudentMcqTabProps) {
  const {
    assessmentMcqAnswers, setAssessmentMcqAnswers,
    assessmentMcqChecked, setAssessmentMcqChecked,
    assessmentCompletedSections, setAssessmentCompletedSections,
  } = state;
  const mcqQuestions = block.assessmentData?.mcqQuestions || [];
  const nav = useQuestionNav(mcqQuestions.length);
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);

  // Computed ahead of the early returns below (q may be undefined when
  // there are no questions yet) so every hook here always runs in the
  // same order regardless of that branch — React's hooks can't be called
  // conditionally.
  const qForMood = mcqQuestions[nav.index];
  const isSubmittedForMood = qForMood ? !!assessmentMcqChecked[qForMood.id] : false;
  const isCorrectForMood = qForMood ? assessmentMcqAnswers[qForMood.id] === qForMood.correctAnswer : false;
  const mascotMood: AssessmentMascotMood = !isSubmittedForMood ? 'idle' : isCorrectForMood ? 'celebrating' : 'encouraging';
  const [mascotMessage, setMascotMessage] = useState(() => pickAssessmentMascotMessage('idle'));
  useEffect(() => {
    setMascotMessage(pickAssessmentMascotMessage(mascotMood));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mascotMood, nav.index]);

  if (!block.assessmentData) return null;
  if (mcqQuestions.length === 0) {
    return <div className="text-center py-8 text-slate-400 text-xs font-semibold">No multiple choice questions available.</div>;
  }

  const dotStatus = (i: number): QuestionDotStatus => {
    const q = mcqQuestions[i];
    if (!assessmentMcqChecked[q.id]) return 'todo';
    return assessmentMcqAnswers[q.id] === q.correctAnswer ? 'correct' : 'incorrect';
  };

  const q = mcqQuestions[nav.index];
  const answer = assessmentMcqAnswers[q.id];
  const isSubmitted = assessmentMcqChecked[q.id];
  const isCorrect = answer === q.correctAnswer;
  const accent = QUESTION_ACCENTS[nav.index % QUESTION_ACCENTS.length];

  return (
    <div className="space-y-4">
      <AssessmentCorrectCelebration trigger={celebrateTrigger} />
      <AssessmentQuestionNav
        current={nav.index}
        total={mcqQuestions.length}
        onPrev={nav.goPrev}
        onNext={nav.goNext}
        onJump={nav.setIndex}
        dotStatus={dotStatus}
        themeMode={themeMode}
      />

      <AssessmentMascot mood={mascotMood} message={mascotMessage} />

      <div className={`p-5 rounded-2xl border-2 border-l-4 bg-gradient-to-br to-transparent transition-all ${accent.border} ${accent.wash} ${
        themeMode === 'dark'
          ? 'bg-slate-900/30 border-slate-800'
          : themeMode === 'sepia'
          ? 'bg-[#fcf7ed] border-[#e7d9b8]'
          : 'border-slate-200 shadow-sm'
      }`}>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <span className={`shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br ${accent.badge} text-white text-sm font-black shadow-sm`}>
              {nav.index + 1}
            </span>
            <div className="flex-1 space-y-1 pt-0.5">
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-snug">{q.question}</h4>
              <QuestionVisual imageUrl={q.imageUrl} codeSnippet={q.codeSnippet} />
            </div>
          </div>

          <div className="space-y-2 pl-11">
            {q.options.map((opt, oIdx) => {
              const isSelected = answer === oIdx;
              const letterColor = OPTION_LETTER_COLORS[oIdx % OPTION_LETTER_COLORS.length];
              let optClass = 'border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-indigo-200';

              if (themeMode === 'dark') {
                optClass = 'border-slate-800 text-slate-200 hover:bg-slate-800/40 hover:border-indigo-700';
              } else if (themeMode === 'sepia') {
                optClass = 'border-[#dfcda2] text-[#2b1b17] hover:bg-[#f5ebd3]/30';
              }

              if (isSelected && !isSubmitted) {
                optClass = 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-200 dark:ring-indigo-900';
              }

              if (isSubmitted) {
                if (oIdx === q.correctAnswer) {
                  optClass = 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-bold';
                } else if (isSelected) {
                  optClass = 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300';
                }
              }

              return (
                <button
                  key={oIdx}
                  disabled={isSubmitted}
                  onClick={() => {
                    setAssessmentMcqAnswers(prev => ({ ...prev, [q.id]: oIdx }));
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-semibold flex items-center gap-3 transition-all cursor-pointer ${optClass}`}
                >
                  <span className={`shrink-0 w-6 h-6 rounded-lg ${letterColor} text-white text-[11px] font-black flex items-center justify-center shadow-sm`}>
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {isSubmitted && oIdx === q.correctAnswer && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* MCQ Actions */}
          <div className="pl-11 pt-1 flex items-center justify-between gap-4">
            {!isSubmitted ? (
              <button
                onClick={() => {
                  if (answer === undefined) return;
                  setAssessmentMcqChecked(prev => ({ ...prev, [q.id]: true }));
                  if (answer === q.correctAnswer) {
                    onStudentScoreChange(10);
                    setCelebrateTrigger(t => t + 1);
                  }
                  const newChecked = { ...assessmentMcqChecked, [q.id]: true };
                  const allChecked = mcqQuestions.every(mq => newChecked[mq.id]);
                  if (allChecked && !assessmentCompletedSections.includes('mcq')) {
                    setAssessmentCompletedSections(prev => [...prev, 'mcq']);
                  }
                }}
                disabled={answer === undefined}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <span>Check Answer</span>
              </button>
            ) : (
              <div className={`p-3 rounded-xl text-xs flex items-start gap-2 w-full animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                isCorrect ? 'bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50/60 dark:bg-rose-950/20 text-rose-800 dark:text-rose-300'
              }`}>
                {isCorrect
                  ? <Check className="w-4 h-4 shrink-0 mt-0.5 animate-bounce" />
                  : <Info className="w-4 h-4 shrink-0 mt-0.5" />}
                <div>
                  <p className="font-extrabold">{isCorrect ? '✨ Correct! (+10 XP)' : '❌ Incorrect.'}</p>
                  <p className="text-[11px] font-semibold opacity-90 mt-0.5">{q.explanation}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
