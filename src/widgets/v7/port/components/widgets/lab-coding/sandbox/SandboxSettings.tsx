/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Settings, Upload, Download, Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, X, Loader2
} from 'lucide-react';
import { CurriculumBlock, SandboxData, Exercise } from '../../../../types';
import { apiFetch } from '../../../../utils/api';
import { readAndResizeImageFile } from '../../../../utils/imageResize';
import { getErrorMessage } from '../../../../utils/errors';
import { uploadDataUrlToServerDetailed } from '../../../../utils/widgetFileUpload';
import { SandboxExerciseEditorPanel } from './SandboxExerciseEditorPanel';
import { appAlert } from '../../../../utils/appDialog';
import { aiAuthHeaders } from '../../../../utils/aiAuthHeaders';

interface SandboxSettingsProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  handleUploadJSON: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleDownloadJSON: () => void;
  sectionId?: string;
}

export function SandboxSettings({
  block,
  onUpdateBlock,
  handleUploadJSON,
  handleDownloadJSON,
  sectionId,
}: SandboxSettingsProps) {
  const [activeEditSetId, setActiveEditSetId] = useState<string | null>(null);
  const [activeEditExerciseId, setActiveEditExerciseId] = useState<string | null>(null);
  const [isGeneratingOutput, setIsGeneratingOutput] = useState(false);

  // Per-topic card image (shown on the dashboard's topic cards) — same
  // real-upload pattern as Card Deck's per-card images (uploadDataUrlToServerDetailed
  // storing a short /api/media/ URL, not base64 embedded on the block).
  const setImageInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetSetId, setUploadTargetSetId] = useState<string | null>(null);
  const [uploadingSetImageId, setUploadingSetImageId] = useState<string | null>(null);

  const triggerSetImageUpload = (setId: string) => {
    setUploadTargetSetId(setId);
    setImageInputRef.current?.click();
  };

  const handleSetImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !uploadTargetSetId || !block.sandboxData) return;
    setUploadingSetImageId(uploadTargetSetId);
    try {
      const resized = await readAndResizeImageFile(file, 800);
      // Timestamped filename — uploaded images are cached for a year
      // server-side, so a fixed name per topic would give every re-upload
      // the same cached URL and keep showing the old image.
      const result = await uploadDataUrlToServerDetailed(
        `topic-${uploadTargetSetId}-${Date.now()}.jpg`,
        resized,
        { sectionId, subSection: block.subSection, widgetName: block.title || block.id }
      );
      if (!result.success) {
        throw new Error('Could not save that image — please check your connection and try again.');
      }
      const newSets = (block.sandboxData.exerciseSets || []).map(s => s.id === uploadTargetSetId ? { ...s, imageUrl: result.url } : s);
      handleUpdateSandboxSetting('exerciseSets', newSets);
    } catch (err) {
      console.error('[Sandbox] Failed to process topic card image:', err);
      void appAlert(getErrorMessage(err) || 'Could not process that image. Please try a different file.');
    } finally {
      setUploadingSetImageId(null);
    }
  };

  const handleRemoveSetImage = (setId: string) => {
    if (!block.sandboxData) return;
    const newSets = (block.sandboxData.exerciseSets || []).map(s => s.id === setId ? { ...s, imageUrl: undefined } : s);
    handleUpdateSandboxSetting('exerciseSets', newSets);
  };

  useEffect(() => {
    if (block.sandboxData?.exerciseSets) {
      if (!activeEditSetId && block.sandboxData.exerciseSets[0]) {
        setActiveEditSetId(block.sandboxData.exerciseSets[0].id);
        if (block.sandboxData.exerciseSets[0].exercises?.[0]) {
          setActiveEditExerciseId(block.sandboxData.exerciseSets[0].exercises[0].id);
        }
      }
    }
  }, [block.sandboxData?.exerciseSets, activeEditSetId]);

  const handleUpdateSandboxSetting = (field: string, value: SandboxData[keyof SandboxData]) => {
    if (!block.sandboxData) return;
    onUpdateBlock({
      ...block,
      sandboxData: {
        ...block.sandboxData,
        [field]: value,
      },
    });
  };

  const handleGenerateExpectedOutput = async (ex: Exercise, setIndex: number, exIndex: number) => {
    if (isGeneratingOutput) return;
    setIsGeneratingOutput(true);
    try {
      const response = await apiFetch('/api/generate-validation-tests', {
        method: 'POST',
        headers: await aiAuthHeaders(),
        body: JSON.stringify({
          exerciseTitle: ex.title,
          instructions: ex.instructions,
          language: block.sandboxData?.language || 'python',
          initialCode: ex.initialCode || '',
          solution: ex.solution || '',
        })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.expectedOutput || data.expectedCode) {
          const newSets = [...(block.sandboxData?.exerciseSets || [])];
          if (data.expectedOutput) {
            newSets[setIndex].exercises[exIndex].expectedOutput = data.expectedOutput;
          }
          if (data.expectedCode) {
            newSets[setIndex].exercises[exIndex].expectedCode = data.expectedCode;
          }
          handleUpdateSandboxSetting('exerciseSets', newSets);
        }
      } else {
        console.error("Failed to generate expected output:", response.statusText);
      }
    } catch (err) {
      console.error("Failed to generate expected output", err);
    } finally {
      setIsGeneratingOutput(false);
    }
  };

  if (!block.sandboxData) return null;

  return (
    <div className="space-y-4 border border-dashed border-indigo-200 dark:border-indigo-800/60 rounded-2xl p-5 bg-indigo-50/15 text-gray-900">
      <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="text-base font-bold text-gray-900">Configure Sandbox & Exercises</h3>
            <p className="text-xs text-gray-500">Manage challenges, lessons, languages, and validation criteria.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-100/60 dark:border-indigo-900/40 transition-all cursor-pointer shadow-xs shrink-0"
            title="Upload full Sandbox and Exercise configuration as JSON"
          >
            <Upload size={14} className="text-indigo-600 dark:text-indigo-400 animate-pulse" />
            <span>Upload JSON</span>
            <input
              type="file"
              accept=".json"
              onChange={handleUploadJSON}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={handleDownloadJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all cursor-pointer shadow-xs shrink-0"
            title="Download full Sandbox and Exercise configuration as JSON"
          >
            <Download size={14} className="text-white" />
            <span>Download JSON</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* General & Left Selector Panel */}
        <div className="space-y-4 md:col-span-1 border-r border-indigo-100/40 pr-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">General Settings</label>
            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">Workspace Title</label>
                <input
                  type="text"
                  value={block.title}
                  onChange={(e) => onUpdateBlock({ ...block, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white font-bold focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">Programming Language</label>
                <select
                  value={block.sandboxData.language}
                  onChange={(e) => handleUpdateSandboxSetting('language', e.target.value as SandboxData['language'])}
                  className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                >
                  <option value="python">🐍 Python (Server Executed)</option>
                  <option value="javascript">🌐 JavaScript (Browser Sandbox)</option>
                  <option value="html">🕸️ HTML/CSS/JS (Live Preview)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Topics / Sets List */}
          <div className="pt-3 border-t border-indigo-100/50">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Exercise Topics</label>
              <button
                type="button"
                onClick={() => {
                  const newSets = [...(block.sandboxData?.exerciseSets || []), {
                    id: Math.random().toString(),
                    title: 'New Topic Set',
                    exercises: []
                  }];
                  handleUpdateSandboxSetting('exerciseSets', newSets);
                  setActiveEditSetId(newSets[newSets.length - 1].id);
                  setActiveEditExerciseId(null);
                }}
                className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100/80 px-2 py-1 rounded transition-all cursor-pointer"
              >
                <Plus size={12} /> Add Topic
              </button>
            </div>

            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {(!block.sandboxData.exerciseSets || block.sandboxData.exerciseSets.length === 0) ? (
                <div className="text-xs text-gray-400 italic py-2">No custom exercise sets created yet.</div>
              ) : (
                block.sandboxData.exerciseSets.map((set, setIndex) => {
                  const isSetSelected = activeEditSetId === set.id;
                  return (
                    <div key={set.id} className={`rounded-xl border transition-all ${isSetSelected ? 'border-indigo-300 bg-indigo-50/30' : 'border-gray-200 bg-white'}`}>
                      <div className="p-2 flex items-center justify-between gap-1">
                        <input
                          type="text"
                          value={set.title}
                          onChange={(e) => {
                            const newSets = [...(block.sandboxData?.exerciseSets || [])];
                            newSets[setIndex].title = e.target.value;
                            handleUpdateSandboxSetting('exerciseSets', newSets);
                          }}
                          onClick={() => {
                            setActiveEditSetId(set.id);
                            if (set.exercises?.[0]) {
                              setActiveEditExerciseId(set.exercises[0].id);
                            } else {
                              setActiveEditExerciseId(null);
                            }
                          }}
                          className="text-xs font-bold text-gray-800 bg-transparent hover:bg-gray-100/50 focus:bg-white px-1.5 py-0.5 rounded focus:outline-none flex-1 truncate cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newSets = block.sandboxData?.exerciseSets?.filter((_, idx) => idx !== setIndex) || [];
                            handleUpdateSandboxSetting('exerciseSets', newSets);
                            if (isSetSelected) {
                              setActiveEditSetId(newSets[0]?.id || null);
                              setActiveEditExerciseId(newSets[0]?.exercises?.[0]?.id || null);
                            }
                          }}
                          className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Topic Set"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>

                      {isSetSelected && (
                        <div className="px-2 pb-2 pt-1.5 border-t border-indigo-100/50 bg-indigo-50/10 space-y-2 rounded-b-xl">
                          {/* Topic card image — shown behind the icon on this
                              topic's card in the "Select a Learning Topic"
                              dashboard, for a bit of colour/personality per
                              topic instead of the flat icon-only card. */}
                          <div className="flex items-center gap-2">
                            {set.imageUrl && (
                              <img src={set.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-indigo-200" />
                            )}
                            <button
                              type="button"
                              onClick={() => triggerSetImageUpload(set.id)}
                              disabled={uploadingSetImageId === set.id}
                              className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-[10px] font-bold text-indigo-700 bg-white border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                            >
                              {uploadingSetImageId === set.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <ImageIcon className="w-3 h-3" />
                              )}
                              {uploadingSetImageId === set.id ? 'Uploading...' : set.imageUrl ? 'Change card image' : 'Upload card image'}
                            </button>
                            {set.imageUrl && (
                              <button
                                type="button"
                                onClick={() => handleRemoveSetImage(set.id)}
                                title="Remove topic card image"
                                className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer transition-colors shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="text-[9px] font-bold text-indigo-500 uppercase tracking-wider mb-1">Challenges:</div>
                          {(set.exercises || []).map((ex, exIndex) => {
                            const isExSelected = activeEditExerciseId === ex.id;
                            return (
                              <div
                                key={ex.id}
                                className={`w-full flex items-center justify-between gap-1.5 rounded-lg text-xs font-semibold p-1 transition-all border ${
                                  isExSelected 
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                                    : 'bg-white hover:bg-gray-100 text-gray-600 border-gray-200'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveEditSetId(set.id);
                                    setActiveEditExerciseId(ex.id);
                                  }}
                                  className="flex-1 text-left px-2 py-0.5 truncate cursor-pointer font-semibold"
                                >
                                  {exIndex + 1}. {ex.title || 'Untitled'}
                                </button>
                                
                                <div className="flex items-center gap-0.5 pr-1">
                                  <button
                                    type="button"
                                    disabled={exIndex === 0}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const newSets = [...(block.sandboxData?.exerciseSets || [])];
                                      const exercises = [...newSets[setIndex].exercises];
                                      const temp = exercises[exIndex];
                                      exercises[exIndex] = exercises[exIndex - 1];
                                      exercises[exIndex - 1] = temp;
                                      newSets[setIndex].exercises = exercises;
                                      handleUpdateSandboxSetting('exerciseSets', newSets);
                                    }}
                                    className={`p-1 rounded transition-colors ${
                                      isExSelected 
                                        ? 'hover:bg-indigo-700 disabled:opacity-30 text-white' 
                                        : 'hover:bg-gray-200 disabled:opacity-30 text-gray-400 hover:text-gray-600'
                                    } cursor-pointer`}
                                    title="Move Up"
                                  >
                                    <ArrowUp size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={exIndex === set.exercises.length - 1}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const newSets = [...(block.sandboxData?.exerciseSets || [])];
                                      const exercises = [...newSets[setIndex].exercises];
                                      const temp = exercises[exIndex];
                                      exercises[exIndex] = exercises[exIndex + 1];
                                      exercises[exIndex + 1] = temp;
                                      newSets[setIndex].exercises = exercises;
                                      handleUpdateSandboxSetting('exerciseSets', newSets);
                                    }}
                                    className={`p-1 rounded transition-colors ${
                                      isExSelected 
                                        ? 'hover:bg-indigo-700 disabled:opacity-30 text-white' 
                                        : 'hover:bg-gray-200 disabled:opacity-30 text-gray-400 hover:text-gray-600'
                                    } cursor-pointer`}
                                    title="Move Down"
                                  >
                                    <ArrowDown size={12} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                          
                          <button
                            type="button"
                            onClick={() => {
                              const newSets = [...(block.sandboxData?.exerciseSets || [])];
                              const newExercise = {
                                id: Math.random().toString(),
                                title: `Exercise ${newSets[setIndex].exercises.length + 1}`,
                                instructions: 'Create a program which asks the user...',
                                initialCode: block.sandboxData?.initialCode || '',
                                expectedOutput: '',
                                expectedCode: '',
                                solution: '',
                                guideContent: '',
                                guideIcon: 'BookOpen',
                                guideImages: [],
                                hint: ''
                              };
                              newSets[setIndex].exercises.push(newExercise);
                              handleUpdateSandboxSetting('exerciseSets', newSets);
                              setActiveEditSetId(set.id);
                              setActiveEditExerciseId(newExercise.id);
                            }}
                            className="w-full py-1.5 mt-1 text-[10px] text-indigo-600 hover:text-indigo-800 border border-dashed border-indigo-200 hover:border-indigo-400 bg-white rounded-lg flex items-center justify-center gap-1 font-bold transition-all cursor-pointer"
                          >
                            <Plus size={10} /> Add Challenge
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <input type="file" ref={setImageInputRef} onChange={handleSetImageFileChange} accept="image/*" className="hidden" />
        </div>

        {/* Right Details Editor Panel */}
        <SandboxExerciseEditorPanel
          block={block}
          activeEditSetId={activeEditSetId}
          activeEditExerciseId={activeEditExerciseId}
          isGeneratingOutput={isGeneratingOutput}
          onUpdateBlock={onUpdateBlock}
          onGenerateExpectedOutput={handleGenerateExpectedOutput}
          setActiveEditExerciseId={setActiveEditExerciseId}
          sectionId={sectionId}
        />
      </div>
    </div>
  );
}
