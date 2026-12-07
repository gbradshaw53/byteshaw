/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Plus, Trash2, Upload, Loader2, X } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { readAndResizeImageFile } from '../../../../utils/imageResize';
import { uploadDataUrlToServerDetailed } from '../../../../utils/widgetFileUpload';
import { getErrorMessage } from '../../../../utils/errors';
import { AutoGrowTextarea } from './AutoGrowTextarea';
import { AssessmentCodeSnippetEditor } from './AssessmentCodeSnippetEditor';

interface AssessmentEditorMcqTabProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  sectionId?: string;
}

export function AssessmentEditorMcqTab({ block, onUpdateBlock, sectionId }: AssessmentEditorMcqTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetIdxRef = useRef<number | null>(null);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file next time
    const idx = uploadTargetIdxRef.current;
    if (!file || idx === null) return;
    setUploadingIdx(idx);
    setUploadError(null);
    try {
      const resized = await readAndResizeImageFile(file, 900);
      const q = block.assessmentData?.mcqQuestions?.[idx];
      // Timestamped filename — uploaded images are cached for a year
      // server-side, so a fixed name per question would give every
      // re-upload the same cached URL and keep showing the old image.
      const result = await uploadDataUrlToServerDetailed(
        `mcq-${q?.id || idx}-${Date.now()}.jpg`,
        resized,
        { sectionId, subSection: block.subSection, widgetName: block.title || block.id }
      );
      if (!result.success) {
        throw new Error('Could not save that image — please check your connection and try again.');
      }
      const mcqs = [...(block.assessmentData?.mcqQuestions || [])];
      if (mcqs[idx]) {
        mcqs[idx] = { ...mcqs[idx], imageUrl: result.url };
        onUpdateBlock({ ...block, assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs } });
      }
    } catch (err) {
      console.error('[Assessment MCQ] Failed to process image upload:', err);
      setUploadError(getErrorMessage(err) || 'Could not process that image. Please try a different file.');
    } finally {
      setUploadingIdx(null);
      uploadTargetIdxRef.current = null;
    }
  };

  if (!block.assessmentData) return null;
  return (
            <div className="space-y-4">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageFileChange}
                accept="image/*"
                className="hidden"
              />
              {uploadError && (
                <div className="p-2.5 bg-red-50 text-red-700 text-xs font-semibold rounded-lg border border-red-100 flex items-center justify-between gap-2">
                  <span>{uploadError}</span>
                  <button type="button" onClick={() => setUploadError(null)} className="p-0.5 hover:bg-red-100 rounded cursor-pointer shrink-0">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-600 uppercase">Multiple Choice Questions ({block.assessmentData.mcqQuestions?.length || 0})</h4>
                <button
                  type="button"
                  onClick={() => {
                    const newQ = {
                      id: `asm-mcq-${Date.now()}`,
                      question: 'New Question text?',
                      options: ['Option A', 'Option B', 'Option C', 'Option D'],
                      correctAnswer: 0,
                      explanation: 'Explain why A is correct here.'
                    };
                    const mcqs = [...(block.assessmentData?.mcqQuestions || []), newQ];
                    onUpdateBlock({
                      ...block,
                      assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs }
                    });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Question
                </button>
              </div>

              <div className="space-y-4">
                {(block.assessmentData.mcqQuestions || []).map((q, idx) => (
                  <div key={q.id} className="p-4 border border-gray-200 rounded-xl bg-white space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-extrabold text-slate-400">Q{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const mcqs = (block.assessmentData?.mcqQuestions || []).filter(item => item.id !== q.id);
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs }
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
                        const mcqs = [...(block.assessmentData?.mcqQuestions || [])];
                        mcqs[idx] = { ...q, question: e.target.value };
                        onUpdateBlock({
                          ...block,
                          assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs }
                        });
                      }}
                      placeholder="Question content..."
                      className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-white"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={q.correctAnswer === oIdx}
                            onChange={() => {
                              const mcqs = [...(block.assessmentData?.mcqQuestions || [])];
                              mcqs[idx] = { ...q, correctAnswer: oIdx };
                              onUpdateBlock({
                                ...block,
                                assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs }
                              });
                            }}
                            className="text-indigo-600 focus:ring-indigo-500"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const mcqs = [...(block.assessmentData?.mcqQuestions || [])];
                              const opts = [...q.options];
                              opts[oIdx] = e.target.value;
                              mcqs[idx] = { ...q, options: opts };
                              onUpdateBlock({
                                ...block,
                                assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs }
                              });
                            }}
                            className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs text-slate-700 bg-white"
                          />
                        </div>
                      ))}
                    </div>
                    <AutoGrowTextarea
                      value={q.explanation}
                      onChange={(e) => {
                        const mcqs = [...(block.assessmentData?.mcqQuestions || [])];
                        mcqs[idx] = { ...q, explanation: e.target.value };
                        onUpdateBlock({
                          ...block,
                          assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs }
                        });
                      }}
                      placeholder="Explanation when answered correctly/incorrectly..."
                      className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-500 bg-white"
                    />
                    <div className="space-y-2 pt-1">
                      <AssessmentCodeSnippetEditor
                        value={q.codeSnippet || ''}
                        onChange={(newVal) => {
                          const mcqs = [...(block.assessmentData?.mcqQuestions || [])];
                          mcqs[idx] = { ...q, codeSnippet: newVal };
                          onUpdateBlock({
                            ...block,
                            assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs }
                          });
                        }}
                        placeholder="Code snippet or Scratch block script..."
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="flex gap-1.5 items-center">
                          <input
                            type="text"
                            value={q.imageUrl || ''}
                            onChange={(e) => {
                              const mcqs = [...(block.assessmentData?.mcqQuestions || [])];
                              mcqs[idx] = { ...q, imageUrl: e.target.value };
                              onUpdateBlock({
                                ...block,
                                assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs }
                              });
                            }}
                            placeholder="Image URL / Diagram link..."
                            className="flex-1 border border-gray-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              uploadTargetIdxRef.current = idx;
                              fileInputRef.current?.click();
                            }}
                            disabled={uploadingIdx === idx}
                            title="Upload an image from your device"
                            className="p-1.5 border border-emerald-200 rounded-lg text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50 cursor-pointer disabled:opacity-60 shrink-0"
                          >
                            {uploadingIdx === idx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        {q.imageUrl && (
                          <div className="flex items-center gap-2 md:col-span-2">
                            <img src={q.imageUrl} alt="Question visual" className="h-14 w-auto rounded-lg border border-gray-200 object-contain bg-white" />
                            <button
                              type="button"
                              onClick={() => {
                                const mcqs = [...(block.assessmentData?.mcqQuestions || [])];
                                mcqs[idx] = { ...q, imageUrl: '' };
                                onUpdateBlock({ ...block, assessmentData: { ...block.assessmentData!, mcqQuestions: mcqs } });
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500 hover:text-red-700 cursor-pointer"
                            >
                              <X className="w-3 h-3" /> Remove image
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
  );
}
