/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';

interface AssessmentStudentYoutubeTabProps {
  block: CurriculumBlock;
  state: AssessmentState;
  handleGradeWrittenAnswer: (qId: string, questionText: string, studentAnswer: string, sampleAnswer: string, type: 'text' | 'youtube') => void;
  themeMode?: 'light' | 'dark' | 'sepia';
}

export function AssessmentStudentYoutubeTab({ block, state, handleGradeWrittenAnswer, themeMode = 'light' }: AssessmentStudentYoutubeTabProps) {
  const {
    assessmentYtAnswers, setAssessmentYtAnswers,
    assessmentYtChecked, assessmentYtGrades,
  } = state;
  if (!block.assessmentData) return null;
  return (
              <div className="space-y-6">
                {(!block.assessmentData.youtubeQuestions || block.assessmentData.youtubeQuestions.length === 0) ? (
                  <div className="text-center py-8 text-slate-400 text-xs font-semibold">No video questions available.</div>
                ) : (
                  block.assessmentData.youtubeQuestions.map((q, idx) => {
                    const response = assessmentYtAnswers[q.id] || '';
                    const isSubmitted = assessmentYtChecked[q.id];

                    return (
                      <div key={q.id} className={`p-5 rounded-2xl border transition-all ${
                        themeMode === 'dark' 
                          ? 'bg-slate-900/30 border-slate-800' 
                          : themeMode === 'sepia' 
                          ? 'bg-[#fcf7ed] border-[#e7d9b8]' 
                          : 'bg-slate-50/50 border-slate-200'
                      }`}>
                        <div className="space-y-4">
                          <div className="flex items-start gap-2.5">
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-indigo-100 text-indigo-600 text-[10px] font-black">
                              {idx + 1}
                            </span>
                            <h4 className="text-sm font-bold text-slate-800 flex-1 leading-tight">Video Challenge: {q.question}</h4>
                          </div>

                          {/* YouTube Player */}
                          <div className="rounded-xl overflow-hidden aspect-video border border-gray-200 bg-black">
                            <iframe
                              className="w-full h-full"
                              src={`https://www.youtube.com/embed/${q.youtubeId}`}
                              title="YouTube Video"
                              allowFullScreen
                            />
                          </div>

                          {/* YouTube response section */}
                          <div className="space-y-2">
                            <textarea
                              disabled={isSubmitted}
                              value={response}
                              onChange={(e) => {
                                setAssessmentYtAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
                              }}
                              placeholder="Type your response to the video prompt..."
                              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-indigo-500 font-semibold"
                              rows={3}
                            />

                             {!isSubmitted ? (
                              <button
                                onClick={() => {
                                  handleGradeWrittenAnswer(q.id, q.question, response, q.sampleAnswer || '', 'youtube');
                                }}
                                disabled={!response.trim()}
                                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Submit Response</span>
                              </button>
                            ) : (
                              <div className="space-y-2 animate-fade-in">
                                {assessmentYtGrades[q.id]?.loading ? (
                                  <div className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-xl text-xs flex items-center gap-3">
                                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                                    <div className="space-y-1">
                                      <p className="font-extrabold text-indigo-800 flex items-center gap-1">
                                        <Sparkles className="w-3.5 h-3.5 animate-pulse text-indigo-500" />
                                        Checking your answer...
                                      </p>
                                      <p className="text-[11px] text-indigo-600 font-semibold">Analyzing your video review points...</p>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div className="p-4 bg-slate-900 text-slate-100 rounded-xl text-xs border border-slate-800 shadow-sm space-y-2 text-left">
                                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                                        <span className="font-black text-[10px] text-rose-400 uppercase tracking-widest flex items-center gap-1">
                                          <Sparkles className="w-3.5 h-3.5 text-rose-400" /> {(assessmentYtGrades[q.id] as { unmarked?: boolean } | undefined)?.unmarked ? 'Model answer' : 'AI Video Insight Grade'}
                                        </span>
                                        {!(assessmentYtGrades[q.id] as { unmarked?: boolean } | undefined)?.unmarked && <span className={`px-2.5 py-1 rounded-lg text-xs font-black select-none ${
                                          (assessmentYtGrades[q.id]?.score || 0) >= 4 
                                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                            : (assessmentYtGrades[q.id]?.score || 0) >= 3 
                                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                        }`}>
                                          Score: {assessmentYtGrades[q.id]?.score || 0} / 5 Marks
                                        </span>}
                                      </div>
                                      <p className="font-bold text-slate-300 leading-relaxed text-xs">
                                        {assessmentYtGrades[q.id]?.feedback || 'No feedback received.'}
                                      </p>
                                    </div>

                                    <div className="p-4 bg-slate-100/50 rounded-xl border border-slate-200 text-xs space-y-1 text-left">
                                      <span className="text-[9px] uppercase font-black text-slate-400 block">Sample Answer Key</span>
                                      <p className="font-semibold text-slate-700 whitespace-pre-wrap">{q.sampleAnswer}</p>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
  );
}
