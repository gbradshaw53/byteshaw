/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Award, RotateCcw, CheckCircle2, RefreshCw } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';
import FinishAssessmentConfirmModal from './FinishAssessmentConfirmModal';
import { appConfirm } from '../../../../utils/appDialog';

interface AssessmentStudentHeaderProps {
  block: CurriculumBlock;
  themeMode?: 'light' | 'dark' | 'sepia';
  state: AssessmentState;
}

export function AssessmentStudentHeader({ block, themeMode = 'light', state }: AssessmentStudentHeaderProps) {
  const {
    assessmentActiveTab, setAssessmentActiveTab, assessmentCompletedSections,
    maxAttempts, attemptCount, attemptsExhausted, assessmentFinished, finishAssessmentAttempt, resetAssessmentAttempt,
    currentAssessmentSummary, resubmitAssessmentMark, resubmitStatus, resubmitError,
  } = state;
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  if (!block.assessmentData) return null;
  return (
    <>
          {/* Header Box with Status */}
          <div className={`p-6 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
            themeMode === 'dark' ? 'bg-slate-900/60 border-slate-800' : themeMode === 'sepia' ? 'bg-[#f4e8cb] border-[#e1d0a5]' : 'bg-slate-50/80 border-slate-200'
          }`}>
            <div className="space-y-1">
              <span className="text-[10px] font-black tracking-widest text-indigo-500 uppercase">Assessment Lab</span>
              <h3 className="text-lg font-black tracking-tight">{block.assessmentData.title}</h3>
              <p className="text-xs text-gray-400 font-medium">{block.content}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {maxAttempts > 0 && (
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">
                  Attempt {Math.min((assessmentFinished ? attemptCount : attemptCount + 1) || 1, maxAttempts)} / {maxAttempts}
                </span>
              )}
              {/* Previously gated behind maxAttempts > 0 — an Assessment
                  with no configured attempt limit (unlimited attempts,
                  likely the common/default case) had NO Finish button at
                  all, not just a hard-to-notice one. Auto-save already
                  gets marks to Markbook as a student works, but without
                  this there's no way to lock answers in, no attemptCount,
                  and no "completed" tick for Rank Profile/badges — this
                  is the intended finish line regardless of any attempt
                  limit, so it's no longer conditional on one existing.
                  Also enlarged and given a pulse — reported as "not clear
                  you have to click finish assessment", easy to miss
                  sitting small among the other header controls. */}
              {!assessmentFinished && (
                <button
                  type="button"
                  onClick={() => setShowFinishConfirm(true)}
                  className="flex items-center gap-2 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl px-4 py-2.5 shadow-lg shadow-emerald-600/30 animate-pulse hover:animate-none transition-colors cursor-pointer"
                  title="Lock in your current answers as this attempt's final result"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Finish Assessment</span>
                </button>
              )}
              {assessmentFinished && (
                <div className="flex flex-col items-end gap-1">
                  {/* A manual safety net, not part of the normal flow —
                      finishing already saves the mark. This exists for
                      when a save silently failed the first time (a stale
                      login, a network blip) and the student/teacher wants
                      to force a retry without wiping the whole attempt via
                      Reset & Try Again. */}
                  <button
                    type="button"
                    onClick={resubmitAssessmentMark}
                    disabled={resubmitStatus === 'submitting'}
                    className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 border border-indigo-200 rounded-xl px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 transition-colors cursor-pointer disabled:opacity-50"
                    title="Re-send your current mark to Markbook — use this if you're not sure it saved the first time"
                  >
                    <RefreshCw className={`w-3 h-3 ${resubmitStatus === 'submitting' ? 'animate-spin' : ''}`} />
                    <span>{resubmitStatus === 'submitting' ? 'Submitting…' : resubmitStatus === 'success' ? 'Mark Submitted!' : 'Resubmit Marks'}</span>
                  </button>
                  {resubmitStatus === 'error' && (
                    <span className="text-[9px] font-semibold text-rose-600">⚠ {resubmitError || 'Could not submit — try again.'}</span>
                  )}
                </div>
              )}
              {assessmentFinished && !attemptsExhausted && (
                <button
                  type="button"
                  onClick={async () => {
                    if ((await appConfirm('Reset every answer on this Assessment and start a new attempt? This cannot be undone.'))) {
                      resetAssessmentAttempt();
                    }
                  }}
                  className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                  title="Wipe all answers and start a fresh attempt"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset & Try Again</span>
                </button>
              )}
              {/* Visual Section Completion Badge */}
              <div className="flex items-center gap-2 bg-indigo-500/10 text-indigo-600 text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl border border-indigo-500/25 select-none">
                <Award className="w-4 h-4 animate-bounce" />
                <span>Interactive Suite</span>
              </div>
            </div>
          </div>

          {/* Step Navigation Tabs for Student */}
          <div className={`flex border-b overflow-x-auto ${
            themeMode === 'dark' ? 'border-slate-800' : themeMode === 'sepia' ? 'border-[#e7d9b8]' : 'border-slate-200'
          }`}>
            {[
              { id: 'mcq', label: '🧩 Multiple Choice', count: block.assessmentData.mcqQuestions?.length || 0 },
              { id: 'text', label: '✍️ Written Response', count: block.assessmentData.textQuestions?.length || 0 },
              { id: 'youtube', label: '📺 Video Challenge', count: block.assessmentData.youtubeQuestions?.length || 0 },
              { id: 'dragdrop', label: '🫳 Categorise', count: block.assessmentData.dragDropQuestions?.length || 0 },
              { id: 'match', label: '🔗 Match Terms', count: block.assessmentData.matchQuestions?.length || 0 }
            ].map((tab) => {
              const isActive = assessmentActiveTab === tab.id;
              const isSectionDone = assessmentCompletedSections.includes(tab.id);

              return (
                <button
                  key={tab.id}
                  onClick={() => setAssessmentActiveTab(tab.id as 'mcq' | 'text' | 'youtube' | 'dragdrop' | 'match')}
                  className={`flex items-center gap-1.5 py-3.5 px-5 text-xs font-black whitespace-nowrap border-b-2 transition-all cursor-pointer relative ${
                    isActive
                      ? themeMode === 'dark'
                        ? 'border-indigo-500 text-indigo-400 font-extrabold bg-slate-900/30'
                        : themeMode === 'sepia'
                        ? 'border-[#7c5f4f] text-[#7c5f4f] font-extrabold bg-[#f5ebd3]/50'
                        : 'border-indigo-600 text-indigo-600 bg-indigo-50/20'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                      isActive
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                  {isSectionDone && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-2 right-2 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          <FinishAssessmentConfirmModal
            isOpen={showFinishConfirm}
            earned={currentAssessmentSummary.totalEarned}
            max={currentAssessmentSummary.totalMax}
            canRetry={maxAttempts === 0 || Math.max(1, attemptCount) < maxAttempts}
            onCancel={() => setShowFinishConfirm(false)}
            onConfirm={() => {
              finishAssessmentAttempt();
              setShowFinishConfirm(false);
            }}
          />
    </>
  );
}
