// Split out of FlowchartPracticeWidget.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles, CheckCircle2, AlertCircle, RotateCcw,
  Eye, EyeOff, Award, GitBranch, ChevronDown, ChevronUp,
  Maximize2, Minimize2, PanelLeftClose, PanelLeftOpen,
  ChevronLeft, ChevronRight, Save, FolderOpen, Copy, Check,
  CopyCheck, Users,
} from 'lucide-react';
import { CurriculumBlock } from '../../../types';
import { ShapePalette } from '../lesson-resources/flowchart/ShapePalette';
import { FlowchartCanvas } from '../lesson-resources/flowchart/FlowchartCanvas';
import { FlowchartPracticeSidePanel } from './flowchart-practice/FlowchartPracticeSidePanel';
import { FlowchartPracticeReviewModal } from './flowchart-practice/FlowchartPracticeReviewModal';
import { useFlowchartPracticeState } from './flowchart-practice/useFlowchartPracticeState';
import type { FlowchartPracticeWidgetState } from './useFlowchartPracticeWidget';


export function FlowchartPracticeLeftArea({ s }: { s: FlowchartPracticeWidgetState }) {
  const { block, isTeacherMode, topic, setTopic, difficulty, setDifficulty, marks, setMarks, numQuestions, setNumQuestions, isGenerating, genError, questions, hasQuestions, currentIndex, setCurrentIndex, currentQuestion, result, resultByQ, showGenerator, setShowGenerator, isFullscreen, isSidePanelCollapsed, setIsSidePanelCollapsed, handleGenerate, totalMarks, setShowReviewModal } = s;
  return (
    <>
        {/* Left Side Panel: Task Prompt + AI Generator (collapsible for maximum drawing room) */}
        {!isSidePanelCollapsed ? (
          <div className={`shrink-0 bg-slate-900 text-slate-100 rounded-2xl p-5 shadow-2xl border border-slate-800 relative text-left flex flex-col transition-all ${
            isFullscreen
              ? 'lg:w-80 xl:w-96 min-h-0 overflow-y-auto'
              : 'lg:w-72 xl:w-80 lg:overflow-y-auto min-h-[300px] lg:max-h-[820px]'
          }`}>
            <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

            <div className="space-y-3 relative z-10 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-cyan-400 font-bold flex items-center gap-1.5 uppercase tracking-wider">
                  <GitBranch className="w-3.5 h-3.5" /> Flowchart Practise
                </span>
                <button
                  type="button"
                  onClick={() => setIsSidePanelCollapsed(true)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                  title="Collapse side panel"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              </div>

              {/* Question navigator — students move between exercises in
                  the set at their own pace (not gated on finishing the
                  previous one); a green tick just marks which ones have
                  already been submitted, as a progress cue. */}
              {questions.length > 1 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {questions.map((q, i) => {
                    const isDone = !!resultByQ[q.id];
                    const isCurrent = i === currentIndex;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(i)}
                        title={isDone ? `Question ${i + 1} — submitted (${resultByQ[q.id]?.score}/${q.marks})` : `Question ${i + 1} — ${q.marks} mark${q.marks === 1 ? '' : 's'}`}
                        className={`w-7 h-7 rounded-lg text-[11px] font-black flex items-center justify-center transition-all cursor-pointer border ${
                          isCurrent
                            ? 'bg-cyan-500 border-cyan-400 text-slate-950'
                            : isDone
                            ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300 hover:border-emerald-500'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {isDone && !isCurrent ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
                      </button>
                    );
                  })}
                </div>
              )}

              {questions.length > 1 && (
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <span>Exercise {currentIndex + 1} of {questions.length}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                      className="p-1 rounded-lg hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      title="Previous exercise"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={currentIndex >= questions.length - 1}
                      onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                      className="p-1 rounded-lg hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      title="Next exercise"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <h2 className="text-sm font-bold leading-relaxed text-white">
                {currentQuestion ? currentQuestion.question : 'No question set yet'}
              </h2>
              {/* How many marks THIS question is worth — previously only
                  ever shown after submitting (inside the Marks Earned box
                  below), so a student looking at a question they hadn't
                  attempted yet had no way to tell. */}
              {currentQuestion && (
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-950/40 border border-amber-800/50 px-2 py-0.5 rounded-full">
                  <Award className="w-3 h-3" /> {totalMarks} mark{totalMarks === 1 ? '' : 's'}
                </span>
              )}

              {!hasQuestions && (
                <p className="text-xs text-slate-400">
                  {isTeacherMode ? 'Use the generator below to set AI flowchart question(s).' : 'Ask your teacher to generate a question for this widget.'}
                </p>
              )}

              {result && (
                <div className="bg-slate-800/90 backdrop-blur border border-slate-700/80 rounded-xl p-3 text-center shadow-lg">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Marks Earned</div>
                  <div className="text-2xl font-black text-amber-400 flex items-center justify-center gap-1">
                    <span>{result.score}</span>
                    <span className="text-slate-500 text-lg">/ {totalMarks}</span>
                  </div>
                </div>
              )}

              {isTeacherMode && (
                <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                  {hasQuestions && (
                    <button
                      type="button"
                      onClick={() => setShowReviewModal(true)}
                      className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold px-4 py-2 rounded-xl text-xs transition-all cursor-pointer border border-slate-700"
                      title="See what each student actually built, alongside the AI's score — and correct it if the AI got it wrong"
                    >
                      <Users className="w-3.5 h-3.5" /> Review Student Work
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowGenerator((v) => !v)}
                    className="w-full flex items-center justify-between text-xs font-bold text-cyan-400 uppercase tracking-wider cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4" /> AI Question Generator
                    </span>
                    {showGenerator ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {showGenerator && (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">Topic / Focus Area</label>
                        <input
                          type="text"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          placeholder="e.g. Sequencing, Selection, Loops"
                          className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                          style={{ color: '#f1f5f9', backgroundColor: '#1e293b', caretColor: '#38bdf8' }}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">Difficulty</label>
                        <select
                          value={difficulty}
                          onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                          className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
                          style={{ color: '#f1f5f9', backgroundColor: '#1e293b' }}
                        >
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Marks Each</label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={marks}
                            onChange={(e) => setMarks(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                            className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            style={{ color: '#f1f5f9', backgroundColor: '#1e293b', caretColor: '#38bdf8' }}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">No. of Questions</label>
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={numQuestions}
                            onChange={(e) => setNumQuestions(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                            className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            style={{ color: '#f1f5f9', backgroundColor: '#1e293b', caretColor: '#38bdf8' }}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50 cursor-pointer"
                      >
                        <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                        {isGenerating
                          ? `Generating ${numQuestions > 1 ? `${numQuestions} Questions` : 'Question'}…`
                          : hasQuestions
                          ? `⚡ Generate ${numQuestions > 1 ? `${numQuestions} New Questions` : 'New Question'}`
                          : `⚡ Generate ${numQuestions > 1 ? `${numQuestions} Questions` : 'Question'}`}
                      </button>
                      {genError && (
                        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" /> {genError}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}
    </>
  );
}
