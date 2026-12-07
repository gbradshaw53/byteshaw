/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AutoGrowTextarea } from './AutoGrowTextarea';
import { AssessmentCodeSnippetEditor } from './AssessmentCodeSnippetEditor';

interface AssessmentEditorDragDropTabProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export function AssessmentEditorDragDropTab({ block, onUpdateBlock }: AssessmentEditorDragDropTabProps) {
  if (!block.assessmentData) return null;
  return (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-600 uppercase">Categorise / Drag &amp; Drop Sorters ({block.assessmentData.dragDropQuestions?.length || 0})</h4>
                <button
                  type="button"
                  onClick={() => {
                    const newQ = {
                      id: `asm-dd-${Date.now()}`,
                      instruction: 'Categorise these computer terms into Hardware vs Software:',
                      zones: ['Hardware', 'Software'],
                      items: [
                        { id: `asm-dd-i-${Date.now()}-1`, text: 'Mouse', correctZone: 'Hardware' },
                        { id: `asm-dd-i-${Date.now()}-2`, text: 'Word Processor', correctZone: 'Software' }
                      ]
                    };
                    const dds = [...(block.assessmentData?.dragDropQuestions || []), newQ];
                    onUpdateBlock({
                      ...block,
                      assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                    });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Categorise Game
                </button>
              </div>

              <div className="space-y-4">
                {(block.assessmentData.dragDropQuestions || []).map((q, idx) => (
                  <div key={q.id} className="p-4 border border-gray-200 rounded-xl bg-white space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-extrabold text-slate-400">Categorise Challenge {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const dds = (block.assessmentData?.dragDropQuestions || []).filter(item => item.id !== q.id);
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                          });
                        }}
                        className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-0.5">Instruction / Prompt</label>
                      <AutoGrowTextarea
                        value={q.instruction}
                        onChange={(e) => {
                          const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                          dds[idx] = { ...q, instruction: e.target.value };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                          });
                        }}
                        className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-white"
                      />
                    </div>

                    {/* Image / Diagram & Code Snippet for Categorise Question */}
                    <div className="space-y-2">
                      <AssessmentCodeSnippetEditor
                        value={q.codeSnippet || ''}
                        onChange={(newVal) => {
                          const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                          dds[idx] = { ...q, codeSnippet: newVal };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                          });
                        }}
                        placeholder="Optional Code snippet / Scratch script..."
                      />
                      <input
                        type="text"
                        value={q.imageUrl || ''}
                        onChange={(e) => {
                          const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                          dds[idx] = { ...q, imageUrl: e.target.value };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                          });
                        }}
                        placeholder="Question Diagram / Image URL..."
                        className="w-full border border-gray-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">Category 1 Name</label>
                        <input
                          type="text"
                          value={q.zones[0] || ''}
                          onChange={(e) => {
                            const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                            const zs = [...q.zones];
                            zs[0] = e.target.value;
                            dds[idx] = { ...q, zones: zs };
                            onUpdateBlock({
                              ...block,
                              assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                            });
                          }}
                          className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs bg-white font-bold text-slate-700"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">Category 2 Name</label>
                        <input
                          type="text"
                          value={q.zones[1] || ''}
                          onChange={(e) => {
                            const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                            const zs = [...q.zones];
                            zs[1] = e.target.value;
                            dds[idx] = { ...q, zones: zs };
                            onUpdateBlock({
                              ...block,
                              assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                            });
                          }}
                          className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs bg-white font-bold text-slate-700"
                        />
                      </div>
                    </div>

                    {/* Sorter items list */}
                    <div className="space-y-2 border-t border-gray-100 pt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Sortable Items ({q.items.length})</span>
                        <button
                          type="button"
                          onClick={() => {
                            const newItem = {
                              id: `asm-dd-i-${Date.now()}`,
                              text: 'New Item text',
                              correctZone: q.zones[0] || 'Zone 1'
                            };
                            const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                            dds[idx] = { ...q, items: [...q.items, newItem] };
                            onUpdateBlock({
                              ...block,
                              assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                            });
                          }}
                          className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 px-2 py-0.5 rounded cursor-pointer"
                        >
                          + Add Item
                        </button>
                      </div>
                      <div className="space-y-2">
                        {q.items.map((item, iIdx) => (
                          <div key={item.id} className="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={item.text}
                                onChange={(e) => {
                                  const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                                  const items = [...q.items];
                                  items[iIdx] = { ...item, text: e.target.value };
                                  dds[idx] = { ...q, items };
                                  onUpdateBlock({
                                    ...block,
                                    assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                                  });
                                }}
                                placeholder="Item label..."
                                className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs bg-white text-slate-800 font-bold"
                              />
                              <select
                                value={item.correctZone}
                                onChange={(e) => {
                                  const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                                  const items = [...q.items];
                                  items[iIdx] = { ...item, correctZone: e.target.value };
                                  dds[idx] = { ...q, items };
                                  onUpdateBlock({
                                    ...block,
                                    assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                                  });
                                }}
                                className="border border-gray-200 rounded-lg px-2 py-1 text-xs bg-white text-slate-700 font-semibold"
                              >
                                {q.zones.map(z => (
                                  <option key={z} value={z}>{z}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                                  const items = q.items.filter(it => it.id !== item.id);
                                  dds[idx] = { ...q, items };
                                  onUpdateBlock({
                                    ...block,
                                    assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                                  });
                                }}
                                className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {/* Optional Item Image / Preset */}
                            <div className="flex gap-1.5 items-center">
                              <input
                                type="text"
                                value={item.imageUrl || ''}
                                onChange={(e) => {
                                  const dds = [...(block.assessmentData?.dragDropQuestions || [])];
                                  const items = [...q.items];
                                  items[iIdx] = { ...item, imageUrl: e.target.value };
                                  dds[idx] = { ...q, items };
                                  onUpdateBlock({
                                    ...block,
                                    assessmentData: { ...block.assessmentData!, dragDropQuestions: dds }
                                  });
                                }}
                                placeholder="Item Image URL (optional)..."
                                className="flex-1 border border-gray-200 rounded px-2 py-0.5 text-[11px] text-slate-600 bg-white"
                              />
                            </div>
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
