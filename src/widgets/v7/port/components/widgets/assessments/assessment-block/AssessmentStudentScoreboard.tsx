/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Award } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';

interface AssessmentStudentScoreboardProps {
  block: CurriculumBlock;
  themeMode?: 'light' | 'dark' | 'sepia';
  state: AssessmentState;
}

export function AssessmentStudentScoreboard({ block, themeMode = 'light', state }: AssessmentStudentScoreboardProps) {
  const {
    assessmentMcqAnswers, assessmentMcqChecked,
    assessmentTextChecked, assessmentTextGrades,
    assessmentYtChecked, assessmentYtGrades,
    assessmentDdChecked, assessmentDdScore,
    assessmentMatchChecked, assessmentMatchScore,
  } = state;
              const data = block.assessmentData;
              if (!data) return null;

              let totalEarned = 0;
              let totalMax = 0;
              let totalAnswered = 0;
              let totalQuestionsCount = 0;

              // 1. MCQ
              const mcqTotal = data.mcqQuestions?.length || 0;
              let mcqCorrect = 0;
              let mcqCheckedCount = 0;
              if (mcqTotal > 0) {
                data.mcqQuestions?.forEach(q => {
                  if (assessmentMcqChecked[q.id]) {
                    mcqCheckedCount++;
                    if (assessmentMcqAnswers[q.id] === q.correctAnswer) {
                      mcqCorrect++;
                    }
                  }
                });
                totalEarned += mcqCorrect;
                totalMax += mcqTotal;
                totalAnswered += mcqCheckedCount;
                totalQuestionsCount += mcqTotal;
              }

              // 2. Written
              const textTotal = data.textQuestions?.length || 0;
              let textEarned = 0;
              let textCheckedCount = 0;
              if (textTotal > 0) {
                data.textQuestions?.forEach(q => {
                  if (assessmentTextChecked[q.id]) {
                    textCheckedCount++;
                    textEarned += assessmentTextGrades[q.id]?.score || 0;
                  }
                });
                totalEarned += textEarned;
                totalMax += textTotal * 5;
                totalAnswered += textCheckedCount;
                totalQuestionsCount += textTotal;
              }

              // 3. YouTube
              const ytTotal = data.youtubeQuestions?.length || 0;
              let ytEarned = 0;
              let ytCheckedCount = 0;
              if (ytTotal > 0) {
                data.youtubeQuestions?.forEach(q => {
                  if (assessmentYtChecked[q.id]) {
                    ytCheckedCount++;
                    ytEarned += assessmentYtGrades[q.id]?.score || 0;
                  }
                });
                totalEarned += ytEarned;
                totalMax += ytTotal * 5;
                totalAnswered += ytCheckedCount;
                totalQuestionsCount += ytTotal;
              }

              // 4. Drag and Drop
              const ddTotal = data.dragDropQuestions?.[0]?.items?.length || 0;
              let ddEarned = 0;
              let ddCheckedCount = 0;
              if (ddTotal > 0) {
                if (assessmentDdChecked) {
                  ddCheckedCount = ddTotal;
                  ddEarned = assessmentDdScore?.correct || 0;
                }
                totalEarned += ddEarned;
                totalMax += ddTotal;
                totalAnswered += ddCheckedCount;
                totalQuestionsCount += ddTotal;
              }

              // 5. Matching
              const matchTotal = data.matchQuestions?.[0]?.pairs?.length || 0;
              let matchEarned = 0;
              let matchCheckedCount = 0;
              if (matchTotal > 0) {
                if (assessmentMatchChecked) {
                  matchCheckedCount = matchTotal;
                  matchEarned = assessmentMatchScore?.correct || 0;
                }
                totalEarned += matchEarned;
                totalMax += matchTotal;
                totalAnswered += matchCheckedCount;
                totalQuestionsCount += matchTotal;
              }

              const completionPercent = totalQuestionsCount > 0 
                ? Math.round((totalAnswered / totalQuestionsCount) * 100) 
                : 0;

              return (
                <div className={`p-5 rounded-2xl border transition-all text-left ${
                  themeMode === 'dark' 
                    ? 'bg-slate-900/50 border-slate-800' 
                    : themeMode === 'sepia' 
                    ? 'bg-[#f5e9ce] border-[#dfcfab] text-[#2b1b17]' 
                    : 'bg-indigo-50/40 border-indigo-200'
                } space-y-4`}>
                  <div className="flex flex-col md:flex-row items-stretch gap-5">
                    {/* Left Side: Score & Completion Progress Bar — capped
                        at max-w-md rather than a bare flex-1, which used to
                        stretch this sparse text+progress-bar content all
                        the way out to fill whatever space was left on a
                        wide screen (the status grid on the right stays a
                        fixed width), leaving a huge empty-looking gap
                        between the two halves of the card. */}
                    <div className="flex-1 max-w-md flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-black text-indigo-600 tracking-wider flex items-center gap-1">
                          <Award className="w-4 h-4 text-amber-500 animate-pulse" /> Live Scoreboard
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {totalAnswered} of {totalQuestionsCount} Components Evaluated
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between items-baseline">
                          <p className="text-3xl font-black tracking-tight text-slate-800">
                            {totalEarned} <span className="text-sm font-bold text-slate-400">/ {totalMax} Total Marks</span>
                          </p>
                          <span className="text-xs font-black text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-md">
                            {completionPercent}% Done
                          </span>
                        </div>
                        
                        {/* Modern progress track */}
                        <div className="w-full h-3 bg-slate-200/60 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 transition-all duration-500 rounded-full" 
                            style={{ width: `${completionPercent}%` }}
                          />
                        </div>
                      </div>

                      {completionPercent === 100 && (
                        <div className="flex items-center gap-2.5 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold animate-pulse mt-1">
                          <span className="text-lg">🏆</span>
                          <div>
                            <p className="font-extrabold text-[13px]">Syllabus Module Fully Mastered!</p>
                            <p className="text-[10px] font-semibold opacity-90">Outstanding effort, you finished all assessment tasks with flying colors!</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Side: Quick Status Grid of Sub-challenges — a
                        flex-wrap of same-sized cards rather than a grid
                        capped at a fixed column count, which kept a 4th/5th
                        card wrapping onto its own row even when the card
                        now had plenty of width to spare (once the left
                        side's max-w-md above stopped eating it all). */}
                    <div className="flex flex-wrap content-start gap-2.5 flex-1">
                      {mcqTotal > 0 && (
                        <div className="flex-1 min-w-[135px] p-3 rounded-xl bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
                          <span className="text-[9px] uppercase font-black text-slate-400">Multiple Choice</span>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-xs font-black text-slate-700">{mcqCorrect} / {mcqTotal} Correct</span>
                            <span className={`w-2 h-2 rounded-full ${mcqCorrect === mcqTotal ? 'bg-emerald-500' : 'bg-indigo-400'}`} />
                          </div>
                        </div>
                      )}

                      {textTotal > 0 && (
                        <div className="flex-1 min-w-[135px] p-3 rounded-xl bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
                          <span className="text-[9px] uppercase font-black text-slate-400">Theory written</span>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-xs font-black text-slate-700">{textEarned} / {textTotal * 5} Marks</span>
                            
                          </div>
                        </div>
                      )}

                      {ytTotal > 0 && (
                        <div className="flex-1 min-w-[135px] p-3 rounded-xl bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
                          <span className="text-[9px] uppercase font-black text-slate-400">Video Insights</span>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-xs font-black text-slate-700">{ytEarned} / {ytTotal * 5} Marks</span>
                            
                          </div>
                        </div>
                      )}

                      {ddTotal > 0 && (
                        <div className="flex-1 min-w-[135px] p-3 rounded-xl bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
                          <span className="text-[9px] uppercase font-black text-slate-400">Sorter Match</span>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-xs font-black text-slate-700">
                              {assessmentDdChecked ? `${ddEarned} / ${ddTotal} Correct` : 'Not checked'}
                            </span>
                            <span className={`w-2 h-2 rounded-full ${assessmentDdChecked ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                          </div>
                        </div>
                      )}

                      {matchTotal > 0 && (
                        <div className="flex-1 min-w-[135px] p-3 rounded-xl bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
                          <span className="text-[9px] uppercase font-black text-slate-400">Term Linking</span>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-xs font-black text-slate-700">
                              {assessmentMatchChecked ? `${matchEarned} / ${matchTotal} Correct` : 'Not checked'}
                            </span>
                            <span className={`w-2 h-2 rounded-full ${assessmentMatchChecked ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
}
