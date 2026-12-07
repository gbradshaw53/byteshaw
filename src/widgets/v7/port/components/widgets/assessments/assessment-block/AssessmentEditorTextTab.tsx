/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AutoGrowTextarea } from './AutoGrowTextarea';
import { AssessmentCodeSnippetEditor } from './AssessmentCodeSnippetEditor';

interface AssessmentEditorTextTabProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export function AssessmentEditorTextTab({ block, onUpdateBlock }: AssessmentEditorTextTabProps) {
  if (!block.assessmentData) return null;
  return (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-600 uppercase">Written Response Questions ({block.assessmentData.textQuestions?.length || 0})</h4>
                <button
                  type="button"
                  onClick={() => {
                    const newQ = {
                      id: `asm-txt-${Date.now()}`,
                      question: 'New written essay prompt?',
                      placeholder: 'Type response here...',
                      sampleAnswer: 'Ideal model answer criteria.'
                    };
                    const txts = [...(block.assessmentData?.textQuestions || []), newQ];
                    onUpdateBlock({
                      ...block,
                      assessmentData: { ...block.assessmentData!, textQuestions: txts }
                    });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Prompt
                </button>
              </div>

              <div className="space-y-4">
                {(block.assessmentData.textQuestions || []).map((q, idx) => (
                  <div key={q.id} className="p-4 border border-gray-200 rounded-xl bg-white space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-extrabold text-slate-400">Q{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const txts = (block.assessmentData?.textQuestions || []).filter(item => item.id !== q.id);
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, textQuestions: txts }
                          });
                        }}
                        className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <AutoGrowTextarea
                      value={q.question}
                      onChange={(e) => {
                        const txts = [...(block.assessmentData?.textQuestions || [])];
                        txts[idx] = { ...q, question: e.target.value };
                        onUpdateBlock({
                          ...block,
                          assessmentData: { ...block.assessmentData!, textQuestions: txts }
                        });
                      }}
                      placeholder="Written response question/prompt..."
                      className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-white"
                    />
                    <div className="flex items-center gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Marks</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={q.marks ?? 5}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          const txts = [...(block.assessmentData?.textQuestions || [])];
                          txts[idx] = { ...q, marks: isNaN(val) ? 5 : Math.max(1, Math.min(20, val)) };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, textQuestions: txts }
                          });
                        }}
                        className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 bg-white"
                      />
                    </div>
                    <AutoGrowTextarea
                      value={q.sampleAnswer}
                      onChange={(e) => {
                        const txts = [...(block.assessmentData?.textQuestions || [])];
                        txts[idx] = { ...q, sampleAnswer: e.target.value };
                        onUpdateBlock({
                          ...block,
                          assessmentData: { ...block.assessmentData!, textQuestions: txts }
                        });
                      }}
                      placeholder="Model/Sample Answer key terms..."
                      className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 bg-white"
                    />
                    <div className="space-y-2 pt-1">
                      <AssessmentCodeSnippetEditor
                        value={q.codeSnippet || ''}
                        onChange={(newVal) => {
                          const txts = [...(block.assessmentData?.textQuestions || [])];
                          txts[idx] = { ...q, codeSnippet: newVal };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, textQuestions: txts }
                          });
                        }}
                        placeholder="Code snippet or Scratch block script..."
                      />
                      <input
                        type="text"
                        value={q.imageUrl || ''}
                        onChange={(e) => {
                          const txts = [...(block.assessmentData?.textQuestions || [])];
                          txts[idx] = { ...q, imageUrl: e.target.value };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, textQuestions: txts }
                          });
                        }}
                        placeholder="Image URL / Diagram link..."
                        className="w-full border border-gray-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
  );
}
