/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AutoGrowTextarea } from './AutoGrowTextarea';

interface AssessmentEditorMatchTabProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export function AssessmentEditorMatchTab({ block, onUpdateBlock }: AssessmentEditorMatchTabProps) {
  if (!block.assessmentData) return null;
  return (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-600 uppercase">Match Keywords ({block.assessmentData.matchQuestions?.length || 0})</h4>
                <button
                  type="button"
                  onClick={() => {
                    const newQ = {
                      id: `asm-m-${Date.now()}`,
                      instruction: 'Match terms with correct definitions:',
                      pairs: [
                        { id: `asm-m-p-${Date.now()}-1`, keyword: 'Algorithm', definition: 'Set of step-by-step instructions' }
                      ]
                    };
                    const ms = [...(block.assessmentData?.matchQuestions || []), newQ];
                    onUpdateBlock({
                      ...block,
                      assessmentData: { ...block.assessmentData!, matchQuestions: ms }
                    });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Match Board
                </button>
              </div>

              <div className="space-y-4">
                {(block.assessmentData.matchQuestions || []).map((q, idx) => (
                  <div key={q.id} className="p-4 border border-gray-200 rounded-xl bg-white space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-extrabold text-slate-400">Match Board {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const ms = (block.assessmentData?.matchQuestions || []).filter(item => item.id !== q.id);
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, matchQuestions: ms }
                          });
                        }}
                        className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <AutoGrowTextarea
                      value={q.instruction}
                      onChange={(e) => {
                        const ms = [...(block.assessmentData?.matchQuestions || [])];
                        ms[idx] = { ...q, instruction: e.target.value };
                        onUpdateBlock({
                          ...block,
                          assessmentData: { ...block.assessmentData!, matchQuestions: ms }
                        });
                      }}
                      className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-white"
                    />

                    {/* Pairs editing */}
                    <div className="space-y-2 border-t border-gray-100 pt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Keyword-Definition Pairs</span>
                        <button
                          type="button"
                          onClick={() => {
                            const newPair = {
                              id: `asm-m-p-${Date.now()}`,
                              keyword: 'Term',
                              definition: 'Definition text'
                            };
                            const ms = [...(block.assessmentData?.matchQuestions || [])];
                            ms[idx] = { ...q, pairs: [...q.pairs, newPair] };
                            onUpdateBlock({
                              ...block,
                              assessmentData: { ...block.assessmentData!, matchQuestions: ms }
                            });
                          }}
                          className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 px-2 py-0.5 rounded cursor-pointer"
                        >
                          + Add Pair
                        </button>
                      </div>
                      <div className="space-y-2">
                        {q.pairs.map((pair, pIdx) => (
                          <div key={pair.id} className="flex gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <div className="flex-1 space-y-1">
                              <input
                               type="text"
                                value={pair.keyword}
                                onChange={(e) => {
                                  const ms = [...(block.assessmentData?.matchQuestions || [])];
                                  const pairs = [...q.pairs];
                                  pairs[pIdx] = { ...pair, keyword: e.target.value };
                                  ms[idx] = { ...q, pairs };
                                  onUpdateBlock({
                                    ...block,
                                    assessmentData: { ...block.assessmentData!, matchQuestions: ms }
                                  });
                                }}
                                placeholder="Keyword term..."
                                className="w-full border border-gray-200 rounded px-2 py-1 text-xs bg-white text-slate-800 font-bold"
                              />
                              <input
                                type="text"
                                value={pair.definition}
                                onChange={(e) => {
                                  const ms = [...(block.assessmentData?.matchQuestions || [])];
                                  const pairs = [...q.pairs];
                                  pairs[pIdx] = { ...pair, definition: e.target.value };
                                  ms[idx] = { ...q, pairs };
                                  onUpdateBlock({
                                    ...block,
                                    assessmentData: { ...block.assessmentData!, matchQuestions: ms }
                                  });
                                }}
                                placeholder="Term explanation/definition..."
                                className="w-full border border-gray-200 rounded px-2 py-1 text-xs bg-white text-slate-600"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const ms = [...(block.assessmentData?.matchQuestions || [])];
                                const pairs = q.pairs.filter(p => p.id !== pair.id);
                                ms[idx] = { ...q, pairs };
                                onUpdateBlock({
                                  ...block,
                                  assessmentData: { ...block.assessmentData!, matchQuestions: ms }
                                });
                              }}
                              className="text-red-500 hover:text-red-700 p-1 flex items-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
  );
}
