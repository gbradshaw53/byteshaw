import React from 'react';
import {
  Trash2, Loader2, Sparkles, BookOpen, Lightbulb, HelpCircle, Award, Info, Terminal, Settings, Code
} from 'lucide-react';
import { CurriculumBlock, SandboxData, Exercise } from '../../../../types';
import FormattingToolbar from '../../../FormattingToolbar';
import { SandboxMarkdownImageUploader } from './SandboxMarkdownImageUploader';

interface SandboxExerciseEditorPanelProps {
  block: CurriculumBlock;
  activeEditSetId: string | null;
  activeEditExerciseId: string | null;
  isGeneratingOutput: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onGenerateExpectedOutput: (ex: Exercise, setIndex: number, exIndex: number) => void;
  setActiveEditExerciseId: (id: string | null) => void;
  sectionId?: string;
}

export function SandboxExerciseEditorPanel({
  block,
  activeEditSetId,
  activeEditExerciseId,
  isGeneratingOutput,
  onUpdateBlock,
  onGenerateExpectedOutput,
  setActiveEditExerciseId,
  sectionId,
}: SandboxExerciseEditorPanelProps) {
  if (!block.sandboxData) return null;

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

  return (
    <div className="md:col-span-2 space-y-4">
      {activeEditSetId && activeEditExerciseId ? (() => {
        const setIndex = block.sandboxData.exerciseSets?.findIndex(s => s.id === activeEditSetId);
        const exIndex = block.sandboxData.exerciseSets?.[setIndex!]?.exercises?.findIndex(e => e.id === activeEditExerciseId);
        if (setIndex === undefined || exIndex === undefined || setIndex === -1 || exIndex === -1) {
          return (
            <div className="bg-white border border-indigo-100 rounded-2xl p-8 flex flex-col items-center justify-center text-center min-h-[300px]">
              <Code className="w-8 h-8 text-gray-300 mb-2" />
              <p className="text-xs text-gray-500 font-medium">Select a challenge from the left panel to configure its details.</p>
            </div>
          );
        }

        const ex = block.sandboxData.exerciseSets![setIndex].exercises[exIndex];

        return (
          <div className="bg-white border border-indigo-100 rounded-2xl p-4 md:p-5 shadow-sm space-y-4 text-left">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600 block">Editing Challenge</span>
                <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1 mt-0.5">
                  <span className="text-gray-500">{block.sandboxData.exerciseSets![setIndex].title}</span>
                  <span className="text-gray-300">/</span>
                  <span className="text-indigo-600">{ex.title}</span>
                </h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newSets = [...(block.sandboxData?.exerciseSets || [])];
                  newSets[setIndex].exercises.splice(exIndex, 1);
                  handleUpdateSandboxSetting('exerciseSets', newSets);
                  setActiveEditExerciseId(newSets[setIndex]?.exercises?.[0]?.id || null);
                }}
                className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 size={13} /> Delete Challenge
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Challenge Title</label>
                <input
                  type="text"
                  value={ex.title}
                  onChange={(e) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].title = e.target.value;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none font-semibold text-gray-800"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-gray-600">Expected output regex</label>
                  <button
                    type="button"
                    disabled={isGeneratingOutput}
                    onClick={() => onGenerateExpectedOutput(ex, setIndex, exIndex)}
                    className="text-[10px] text-indigo-600 hover:text-indigo-800 disabled:text-gray-400 font-bold flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 disabled:bg-gray-100 px-2 py-0.5 rounded transition-all cursor-pointer"
                  >
                    {isGeneratingOutput ? (
                      <>
                        <Loader2 size={10} className="animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={10} />
                        <span>AI Generate</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  value={ex.expectedOutput || ''}
                  onChange={(e) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].expectedOutput = e.target.value;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  rows={3}
                  placeholder="e.g. hello\s+world or \b5\b"
                  className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white font-mono focus:ring-1 focus:ring-indigo-500 focus:outline-none text-emerald-700 font-semibold leading-normal resize-y"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Expected code regex validation</label>
                <textarea
                  value={ex.expectedCode || ''}
                  onChange={(e) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].expectedCode = e.target.value;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  rows={3}
                  placeholder="e.g. for\s+\w+\s+in\s+range"
                  className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white font-mono focus:ring-1 focus:ring-indigo-500 focus:outline-none text-indigo-700 font-semibold leading-normal resize-y"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Challenge Instructions (Supports Markdown & HTML)</label>
              <FormattingToolbar
                textareaId={`ex-instructions-${setIndex}-${exIndex}`}
                value={ex.instructions}
                onChange={(val) => {
                  const newSets = [...(block.sandboxData?.exerciseSets || [])];
                  newSets[setIndex].exercises[exIndex].instructions = val;
                  handleUpdateSandboxSetting('exerciseSets', newSets);
                }}
              />
              <textarea
                id={`ex-instructions-${setIndex}-${exIndex}`}
                value={ex.instructions}
                onChange={(e) => {
                  const newSets = [...(block.sandboxData?.exerciseSets || [])];
                  newSets[setIndex].exercises[exIndex].instructions = e.target.value;
                  handleUpdateSandboxSetting('exerciseSets', newSets);
                }}
                rows={5}
                placeholder="Write clear instruction text for this specific challenge step..."
                className="w-full border border-t-0 border-gray-300 rounded-b-xl px-3 py-2 text-xs bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none text-gray-700 leading-relaxed"
              />
              <div className="mt-2">
                <SandboxMarkdownImageUploader
                  images={ex.instructionImages || []}
                  onImagesChange={(images) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].instructionImages = images;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  targetTextareaId={`ex-instructions-${setIndex}-${exIndex}`}
                  onInsertIntoTarget={(newText) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].instructions = newText;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  uploadOptions={{
                    sectionId,
                    subSection: block.subSection,
                    widgetName: `${block.htmlSourceFileName || block.title || block.id}_${ex.id}`,
                  }}
                  label="Upload Instruction Images"
                />
              </div>
            </div>

            {/* Theory Guide Config */}
            <div className="bg-indigo-50/30 border border-indigo-100 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen size={14} /> Theory Guide Learning Box (Optional)
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Explain the theory behind this challenge step. Students will see this in a special "Theory Guide" panel next to their instructions to help them learn the concept.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Select Guide Icon</label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { name: 'BookOpen', label: 'Book', icon: BookOpen },
                      { name: 'Lightbulb', label: 'Concept', icon: Lightbulb },
                      { name: 'HelpCircle', label: 'Explanation', icon: HelpCircle },
                      { name: 'Award', label: 'Challenge', icon: Award },
                      { name: 'Info', label: 'Info', icon: Info },
                      { name: 'Terminal', label: 'Tech', icon: Terminal },
                      { name: 'Sparkles', label: 'AI Coach', icon: Sparkles },
                    ].map((item) => {
                      const IconComp = item.icon;
                      const isSelected = (ex.guideIcon || 'BookOpen') === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => {
                            const newSets = [...(block.sandboxData?.exerciseSets || [])];
                            newSets[setIndex].exercises[exIndex].guideIcon = item.name;
                            handleUpdateSandboxSetting('exerciseSets', newSets);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <IconComp size={13} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Add Image by URL</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      id={`ex-guide-img-url-${setIndex}-${exIndex}`}
                      placeholder="e.g. https://example.com/image.png"
                      className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1 text-xs bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const input = e.currentTarget;
                          const url = input.value.trim();
                          if (url) {
                            const newSets = [...(block.sandboxData?.exerciseSets || [])];
                            const currentImages = ex.guideImages || [];
                            newSets[setIndex].exercises[exIndex].guideImages = [...currentImages, url];
                            handleUpdateSandboxSetting('exerciseSets', newSets);
                            input.value = '';
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById(`ex-guide-img-url-${setIndex}-${exIndex}`) as HTMLInputElement;
                        const url = input?.value.trim();
                        if (url) {
                          const newSets = [...(block.sandboxData?.exerciseSets || [])];
                          const currentImages = ex.guideImages || [];
                          newSets[setIndex].exercises[exIndex].guideImages = [...currentImages, url];
                          handleUpdateSandboxSetting('exerciseSets', newSets);
                          if (input) input.value = '';
                        }
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1 rounded-lg text-xs transition-all cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Image Upload Area */}
              <SandboxMarkdownImageUploader
                images={ex.guideImages || []}
                onImagesChange={(images) => {
                  const newSets = [...(block.sandboxData?.exerciseSets || [])];
                  newSets[setIndex].exercises[exIndex].guideImages = images;
                  handleUpdateSandboxSetting('exerciseSets', newSets);
                }}
                targetTextareaId={`ex-guide-${setIndex}-${exIndex}`}
                onInsertIntoTarget={(newText) => {
                  const newSets = [...(block.sandboxData?.exerciseSets || [])];
                  newSets[setIndex].exercises[exIndex].guideContent = newText;
                  handleUpdateSandboxSetting('exerciseSets', newSets);
                }}
                uploadOptions={{
                  sectionId,
                  subSection: block.subSection,
                  widgetName: `${block.htmlSourceFileName || block.title || block.id}_${ex.id}`,
                }}
                label="Upload Guide Images"
              />

              {/* Guide Content Markdown Editor */}
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Theory Explanation Content (Supports Markdown & HTML)</label>
                <FormattingToolbar
                  textareaId={`ex-guide-${setIndex}-${exIndex}`}
                  value={ex.guideContent || ''}
                  onChange={(val) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].guideContent = val;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                />
                <textarea
                  id={`ex-guide-${setIndex}-${exIndex}`}
                  value={ex.guideContent || ''}
                  onChange={(e) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].guideContent = e.target.value;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  rows={6}
                  placeholder="Write comprehensive theory explanation, diagrams, and code snippets behind this concept step here..."
                  className="w-full border border-t-0 border-gray-300 rounded-b-xl px-3 py-2 text-xs bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none text-gray-700 leading-relaxed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Template Initial Code</label>
                <textarea
                  value={ex.initialCode}
                  onChange={(e) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].initialCode = e.target.value;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  rows={6}
                  placeholder="# Starter code template..."
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-slate-950 text-slate-100 font-mono focus:ring-1 focus:ring-indigo-500 focus:outline-none leading-relaxed"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Model Reference Solution</label>
                <textarea
                  value={ex.solution || ''}
                  onChange={(e) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].solution = e.target.value;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  rows={6}
                  placeholder="# Reference solution code..."
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-emerald-950/80 text-emerald-100 font-mono focus:ring-1 focus:ring-indigo-500 focus:outline-none leading-relaxed"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Help Hint (Optional)</label>
                <textarea
                  value={ex.hint || ''}
                  onChange={(e) => {
                    const newSets = [...(block.sandboxData?.exerciseSets || [])];
                    newSets[setIndex].exercises[exIndex].hint = e.target.value;
                    handleUpdateSandboxSetting('exerciseSets', newSets);
                  }}
                  rows={6}
                  placeholder="Provide a hint if they click 'Show Hint'..."
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-amber-50/20 border-amber-200 text-amber-950 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        );
      })() : (
        <div className="bg-white border border-indigo-100 rounded-2xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
          <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 mb-3 animate-pulse">
            <Settings className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-gray-800 text-sm">Select a Topic & Challenge</h4>
          <p className="text-xs text-gray-500 mt-1 max-w-xs leading-relaxed">
            Choose one of the existing topics or click <strong>Add Topic</strong> on the left side to customize instruction flow, starter code templates, and automated validation patterns.
          </p>
        </div>
      )}
    </div>
  );
}
