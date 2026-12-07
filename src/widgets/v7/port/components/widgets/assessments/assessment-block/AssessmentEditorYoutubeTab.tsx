/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CurriculumBlock, AssessmentYoutubeQuestion } from '../../../../types';
import { AutoGrowTextarea } from './AutoGrowTextarea';

interface AssessmentEditorYoutubeTabProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export function AssessmentEditorYoutubeTab({ block, onUpdateBlock }: AssessmentEditorYoutubeTabProps) {
  if (!block.assessmentData) return null;
  return (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-600 uppercase">Video-Guided Challenges ({block.assessmentData.youtubeQuestions?.length || 0})</h4>
                <button
                  type="button"
                  onClick={() => {
                    const newQ: AssessmentYoutubeQuestion = {
                      id: `asm-yt-${Date.now()}`,
                      youtubeId: 'zjkBMFhNj_g',
                      question: 'Watch the clip. What happens next?',
                      type: 'text',
                      sampleAnswer: 'The computer outputs...'
                    };
                    const yts = [...(block.assessmentData?.youtubeQuestions || []), newQ];
                    onUpdateBlock({
                      ...block,
                      assessmentData: { ...block.assessmentData!, youtubeQuestions: yts }
                    });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Video Question
                </button>
              </div>

              <div className="space-y-4">
                {(block.assessmentData.youtubeQuestions || []).map((q, idx) => (
                  <div key={q.id} className="p-4 border border-gray-200 rounded-xl bg-white space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-extrabold text-slate-400">Video Challenge {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const yts = (block.assessmentData?.youtubeQuestions || []).filter(item => item.id !== q.id);
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, youtubeQuestions: yts }
                          });
                        }}
                        className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">YouTube Video ID</label>
                        <input
                          type="text"
                          value={q.youtubeId}
                          onChange={(e) => {
                            const yts = [...(block.assessmentData?.youtubeQuestions || [])];
                            yts[idx] = { ...q, youtubeId: e.target.value };
                            onUpdateBlock({
                              ...block,
                              assessmentData: { ...block.assessmentData!, youtubeQuestions: yts }
                            });
                          }}
                          className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs font-mono text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">Question Format Type</label>
                        <select
                          value={q.type}
                          onChange={(e) => {
                            const yts = [...(block.assessmentData?.youtubeQuestions || [])];
                            yts[idx] = { ...q, type: e.target.value as AssessmentYoutubeQuestion['type'] };
                            onUpdateBlock({
                              ...block,
                              assessmentData: { ...block.assessmentData!, youtubeQuestions: yts }
                            });
                          }}
                          className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs text-slate-700 bg-white"
                        >
                          <option value="text">Written Essay</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase">Video Prompt Question</label>
                      <AutoGrowTextarea
                        value={q.question}
                        onChange={(e) => {
                          const yts = [...(block.assessmentData?.youtubeQuestions || [])];
                          yts[idx] = { ...q, question: e.target.value };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, youtubeQuestions: yts }
                          });
                        }}
                        className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase">Sample Answer Key</label>
                      <textarea
                        value={q.sampleAnswer}
                        onChange={(e) => {
                          const yts = [...(block.assessmentData?.youtubeQuestions || [])];
                          yts[idx] = { ...q, sampleAnswer: e.target.value };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, youtubeQuestions: yts }
                          });
                        }}
                        className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs text-slate-600 bg-white"
                        rows={2}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
  );
}
