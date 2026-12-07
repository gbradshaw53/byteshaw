/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, Check, Sparkles } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';

interface AssessmentEditorHeaderProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  state: AssessmentState;
  handleAiGenerate: () => void;
}

export function AssessmentEditorHeader({ block, onUpdateBlock, state, handleAiGenerate }: AssessmentEditorHeaderProps) {
  const {
    aiPrompt, setAiPrompt, aiYearGroup, setAiYearGroup, aiNumMcqs, setAiNumMcqs,
    aiNumTexts, setAiNumTexts, aiGenerating, aiError, aiSuccess, aiUsedFallback,
    assessmentActiveTab, setAssessmentActiveTab,
  } = state;

  // A live ticking counter, not just a static "usually takes ~20s" line —
  // generation legitimately runs up to 55s for a large MCQ/written-question
  // count (see aiContentRoutes.ts's own timeout, bumped there after a real
  // 10-MCQ/3-written request measured at 18.7s), and a silent spinner for
  // that long reads as "stuck," not "still working."
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [mcqInput, setMcqInput] = React.useState(String(aiNumMcqs));
  React.useEffect(() => {
    if (!aiGenerating) { setElapsedSeconds(0); return; }
    setElapsedSeconds(0);
    const interval = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, [aiGenerating]);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
            <span className="text-sm font-bold text-indigo-600 uppercase tracking-wider">Assessment Creator &amp; Editor</span>
            <span className="text-xs text-gray-400 font-semibold">Teacher Mode Active</span>
          </div>

          {/* Edit Assessment Title */}
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Assessment Title</label>
            <input
              type="text"
              value={block.assessmentData.title}
              onChange={(e) => {
                // Keep the widget's own card title (block.title — shown in
                // folders, list/grid views, etc.) in sync with the
                // assessment's own title, so they can never drift apart.
                onUpdateBlock({
                  ...block,
                  title: e.target.value,
                  assessmentData: { ...block.assessmentData!, title: e.target.value }
                });
              }}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white font-bold text-slate-800"
            />
          </div>

          {/* Max Attempts */}
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Max Attempts</label>
            <input
              type="number"
              min={0}
              value={block.assessmentData.maxAttempts || ''}
              placeholder="Unlimited"
              onChange={(e) => {
                const raw = e.target.value;
                const parsed = raw === '' ? undefined : Math.max(0, parseInt(raw, 10) || 0);
                onUpdateBlock({ ...block, assessmentData: { ...block.assessmentData!, maxAttempts: parsed } });
              }}
              className="w-32 border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white font-bold text-slate-800"
            />
            <p className="text-[10px] text-gray-400 mt-1">How many full run-throughs a student gets, including their first. Leave blank for unlimited.</p>
          </div>

          {/* AI Generator Panel */}
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600 animate-pulse animate-duration-1000" />
              <span className="text-sm font-extrabold text-slate-800">Generate Entire Content with AI</span>
            </div>
            
            <p className="text-xs text-slate-600 font-medium">
              Enter a custom computer science topic, and Gemini will automatically generate high-quality MCQs, written response questions, sorting activities, and matching definitions tailored to your requested grade level!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-4 space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Assessment Topic / Prompt</label>
                <input
                  type="text"
                  placeholder="e.g. Binary numbers and addition, Python lists and loops..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="w-full border border-purple-200 rounded-xl px-3 py-2 text-sm bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Target Year Group</label>
                <select
                  value={aiYearGroup}
                  onChange={(e) => setAiYearGroup(e.target.value)}
                  className="w-full border border-purple-200 rounded-xl px-3 py-2 text-sm bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                >
                  <option value="Year 7">Year 7 (KS3)</option>
                  <option value="Year 8">Year 8 (KS3)</option>
                  <option value="Year 9">Year 9 (KS3)</option>
                  <option value="Year 10">Year 10 (GCSE)</option>
                  <option value="Year 11">Year 11 (GCSE)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Number of MCQs</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={mcqInput}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setMcqInput(raw);
                    const val = parseInt(raw, 10);
                    // Leave the committed count alone while the field is
                    // empty/mid-edit, so clearing it to type a new number
                    // doesn't snap back to 1 on every keystroke.
                    if (!isNaN(val)) setAiNumMcqs(Math.max(1, Math.min(25, val)));
                  }}
                  onBlur={() => {
                    const val = parseInt(mcqInput, 10);
                    const clamped = isNaN(val) ? 1 : Math.max(1, Math.min(25, val));
                    setMcqInput(String(clamped));
                    setAiNumMcqs(clamped);
                  }}
                  className="w-full border border-purple-200 rounded-xl px-3 py-2 text-sm bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Number of Written Questions</label>
                <select
                  value={aiNumTexts}
                  onChange={(e) => setAiNumTexts(Number(e.target.value))}
                  className="w-full border border-purple-200 rounded-xl px-3 py-2 text-sm bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                >
                  {[1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={n}>{n} Question{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4">
                <button
                  type="button"
                  disabled={aiGenerating}
                  onClick={handleAiGenerate}
                  className={`w-full flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white rounded-xl shadow-md transition-all cursor-pointer ${
                    aiGenerating 
                      ? 'bg-purple-400 cursor-not-allowed' 
                      : 'bg-purple-600 hover:bg-purple-700 hover:shadow-lg active:scale-95'
                  }`}
                >
                  {aiGenerating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Generating Custom Assessment... {elapsedSeconds}s (usually 15–30s, up to 55s for larger sets)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate {aiNumMcqs} MCQs &amp; {aiNumTexts} Written Questions</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {aiError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-100 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            {aiSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-100 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Success! AI has generated a complete set of MCQs, written questions, and interactive activities below. Feel free to review or edit!</span>
              </div>
            )}

            {aiUsedFallback && (
              <div className="p-3 bg-amber-50 text-amber-800 text-xs font-bold rounded-xl border border-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  The AI couldn't generate this in time, so a generic backup question set was used instead — it likely won't closely match "{aiPrompt}". Review it below, or try generating again in a moment for something actually tailored to your topic.
                </span>
              </div>
            )}
          </div>

          {/* Sub-Editor Tabs for Question Types */}
          <div className="border-b border-slate-200">
            <div className="flex flex-wrap gap-2 -mb-px">
              {['mcq', 'text', 'youtube', 'dragdrop', 'match'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setAssessmentActiveTab(type as 'mcq' | 'text' | 'youtube' | 'dragdrop' | 'match')}
                  className={`py-2 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    assessmentActiveTab === type
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {type === 'mcq' ? '🧩 MCQ' :
                   type === 'text' ? '✍️ Written' :
                   type === 'youtube' ? '📺 YouTube' :
                   type === 'dragdrop' ? '🫳 Sorter' :
                   '🔗 Matching'}
                </button>
              ))}
            </div>
          </div>
    </>
  );
}
