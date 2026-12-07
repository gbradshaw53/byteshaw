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

interface FlowchartPracticeWidgetProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings?: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
  userRole?: string;
  sectionId?: string;
}

export function FlowchartPracticeWidget({ block, isTeacherMode, onUpdateBlock, onStudentScoreChange, userRole, sectionId }: FlowchartPracticeWidgetProps) {
  const {
    topic, setTopic, difficulty, setDifficulty, marks, setMarks, numQuestions, setNumQuestions,
    isGenerating, genError, questions, hasQuestions, currentIndex, setCurrentIndex, currentQuestion,
    studentData, setStudentData, selectedIds, setSelectedIds, editingShapeId, setEditingShapeId,
    isConnecting, setIsConnecting, connectorType, setConnectorType, isSubmitting, result, resultByQ,
    showSolutionByQ, setShowSolutionByQ, showSolution, showGenerator, setShowGenerator,
    isFullscreen, setIsFullscreen, isSidePanelCollapsed, setIsSidePanelCollapsed,
    saveLoadStatus, solutionCopyState, studentCopyState, markSyncStatus, markSyncError,
    handleSaveNow, handleLoadSaved, handleGenerate, handleAddShapeAt, handleAddShape,
    handleUpdateShapeText, handleUpdateConnectorLabel, handleDeleteSelected, handleReset, handleSubmit,
    handleCopySolutionImage, handleCopyStudentImage, totalMarks, solutionData,
  } = useFlowchartPracticeState({ block, onUpdateBlock, onStudentScoreChange, userRole, sectionId });

  const [showReviewModal, setShowReviewModal] = useState(false);

  // Fixed inset-0 only actually pins to the VIEWPORT if nothing between
  // this element and <body> has its own transform/filter/perspective —
  // this widget renders inside animated wrapper divs (Framer Motion) that
  // routinely do, which silently turns them into position:fixed's
  // containing block instead, so "Full Screen" only ever filled that
  // ancestor's own box rather than the real screen. Portaling straight to
  // document.body when fullscreen sidesteps that entirely — the same fix
  // InteractiveBlock.tsx's own fullscreen mode and every modal in this app
  // already rely on.
  const content = (
    <div
      id={`flowchart-practice-widget-${block.id}`}
      className={
        isFullscreen
          ? "fixed inset-0 z-[100000] bg-slate-950 p-3 sm:p-4 md:p-6 flex flex-col w-screen h-screen overflow-hidden select-none animate-fade-in"
          : "w-full space-y-6"
      }
    >
      {/* Always-present escape hatch, independent of hasQuestions/layout —
          the "real" Exit Full Screen button lives inside the canvas
          header further down, and Escape is also wired up above, but both
          depend on that header actually being reachable/rendered and on
          this widget still owning keyboard focus. A student got stuck
          with no way out in practice, so this floats on top of literally
          everything else the instant fullscreen is entered, regardless of
          what's happening underneath it. */}
      {isFullscreen && (
        <button
          type="button"
          onClick={() => setIsFullscreen(false)}
          title="Exit Full Screen (Esc)"
          className="fixed top-3 right-3 z-[100001] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900/95 hover:bg-slate-800 text-white border border-slate-700 shadow-xl cursor-pointer backdrop-blur-md"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>Exit Full Screen</span>
        </button>
      )}

      {/* Main Flowchart Practise Grid / Flex container */}
      <div className={`flex flex-col lg:flex-row gap-4 ${isFullscreen ? 'flex-1 min-h-0 overflow-hidden' : 'lg:items-stretch'}`}>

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

        {/* Right / Main Area: Build Canvas (flexes to fill 100% of height and width) */}
        <div className="flex-1 min-w-0 flex flex-col min-h-0">
          {currentQuestion ? (
            <div className={`flex flex-col flex-1 border border-slate-800 rounded-2xl overflow-hidden bg-slate-900 shadow-2xl transition-all ${
              isFullscreen
                ? 'h-full min-h-0'
                : 'min-h-[580px] h-[calc(100vh-240px)] max-h-[860px]'
            }`}>
              {/* Header Bar */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/90 shrink-0 flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  {isSidePanelCollapsed && (
                    <button
                      type="button"
                      onClick={() => setIsSidePanelCollapsed(false)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 hover:bg-cyan-900 transition-colors"
                      title="Show question task panel"
                    >
                      <PanelLeftOpen className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Show Task</span>
                    </button>
                  )}
                  <span className="text-xs font-extrabold text-slate-200 uppercase tracking-wider">
                    Build Your Flowchart
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleSaveNow}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Save your progress on this exercise to this device"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{saveLoadStatus === 'saved' ? 'Saved!' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSaved}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Load your last saved attempt on this exercise"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {saveLoadStatus === 'loaded' ? 'Loaded!' : saveLoadStatus === 'nothing-to-load' ? 'Nothing saved' : 'Load'}
                    </span>
                  </button>

                  <div className="h-4 w-[1px] bg-slate-800 hidden sm:block" />

                  {/* Just the one icon — Save/Load above already cover
                      "keep my progress"; a separate JSON file save/open and
                      a PNG/JPG/SVG export menu turned out to be three
                      different ways to do roughly the same thing sitting
                      side by side, which read as more confusing than
                      useful. One clear "get this into OneNote" action. */}
                  <button
                    type="button"
                    onClick={handleCopyStudentImage}
                    disabled={studentCopyState === 'copying'}
                    title={
                      studentCopyState === 'copying' ? 'Copying…'
                      : studentCopyState === 'copied' ? 'Copied!'
                      : studentCopyState === 'error' ? 'Copy failed — try again'
                      : 'Copy your flowchart as an image — paste directly into OneNote'
                    }
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {studentCopyState === 'copied' ? <CopyCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  <div className="h-4 w-[1px] bg-slate-800 hidden sm:block" />

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Reset drawing canvas"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFullscreen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 hover:border-cyan-500/50 transition-all cursor-pointer shadow-xs active:scale-95"
                    title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Expand Full Screen'}
                  >
                    {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting || studentData.shapes.length === 0}
                    // Deliberately bigger/bolder than every other button in
                    // this toolbar (which are all the same small size) —
                    // this is the one action that actually matters once a
                    // student's built something, and it was blending into
                    // Save/Load/Copy/Reset/Full Screen instead of standing
                    // out as the primary action.
                    className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed border border-emerald-300/60 text-white font-black px-5 py-2 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/40 cursor-pointer active:scale-95"
                  >
                    <CheckCircle2 className="w-4 h-4" /> {isSubmitting ? 'Marking…' : 'Submit for Marking'}
                  </button>
                </div>
              </div>

              {/* Interactive Canvas Viewport (100% flex height) */}
              <div className="flex flex-1 overflow-hidden min-h-0 h-full">
                <ShapePalette
                  onAddShape={handleAddShape}
                  onSetConnectorType={setConnectorType}
                  connectorType={connectorType}
                />
                <FlowchartCanvas
                  data={studentData}
                  setData={setStudentData}
                  selectedIds={selectedIds}
                  setSelectedIds={setSelectedIds}
                  editingShapeId={editingShapeId}
                  setEditingShapeId={setEditingShapeId}
                  isConnecting={isConnecting}
                  setIsConnecting={setIsConnecting}
                  connectorType={connectorType}
                  pushState={setStudentData}
                  onAddShapeAt={handleAddShapeAt}
                />
                <FlowchartPracticeSidePanel
                  data={studentData}
                  selectedIds={selectedIds}
                  onUpdateShapeText={handleUpdateShapeText}
                  onUpdateConnectorLabel={handleUpdateConnectorLabel}
                  onDeleteSelected={handleDeleteSelected}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-[300px] flex items-center justify-center border border-dashed border-slate-800 rounded-2xl text-sm text-slate-500 text-center px-6">
              {isTeacherMode ? 'Generate a question on the left to start building the canvas.' : 'Waiting for your teacher to set a question.'}
            </div>
          )}
        </div>
      </div>

      {currentQuestion && (
        <>
          {/* Result Banner */}
          {result && (
            <div className={`p-4 rounded-2xl border ${result.correct ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800' : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'}`}>
              <div className="flex items-center gap-2 mb-1.5">
                <Award className={`w-4 h-4 ${result.correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`} />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {result.score} / {totalMarks} marks {result.correct ? '— Correct!' : ''}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{result.feedback}</p>
              {markSyncStatus === 'saving' ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1.5">
                  <span className="w-3 h-3 border-2 border-slate-300 dark:border-slate-600 border-t-transparent rounded-full animate-spin" />
                  Saving your mark…
                </p>
              ) : markSyncStatus === 'saved' ? (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1.5">✓ Mark saved to your teacher's Markbook.</p>
              ) : markSyncStatus === 'error' ? (
                <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold mt-1.5">
                  ⚠ Could not save your mark{markSyncError ? ` (${markSyncError})` : ''} — check your connection, then try submitting again.
                </p>
              ) : markSyncStatus === 'not-a-student' ? (
                <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1.5">
                  Not saved as a student mark (not signed in as a student) — if you ARE a student, tell your teacher.
                </p>
              ) : null}
              <div className="flex items-center gap-2 flex-wrap mt-3">
                <button
                  type="button"
                  onClick={() => setShowSolutionByQ((prev) => ({ ...prev, [currentQuestion.id]: !prev[currentQuestion.id] }))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
                >
                  {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showSolution ? 'Hide Model Solution' : 'Show Model Solution'}
                </button>
                {showSolution && (
                  <>
                    <button
                      type="button"
                      onClick={handleCopySolutionImage}
                      disabled={solutionCopyState === 'copying'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 transition-colors cursor-pointer disabled:opacity-60"
                      title="Copy the model solution flowchart as an image — paste directly into OneNote"
                    >
                      {solutionCopyState === 'copied' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {solutionCopyState === 'copying' ? 'Copying…' : solutionCopyState === 'copied' ? 'Copied!' : solutionCopyState === 'error' ? 'Copy failed' : 'Copy to OneNote'}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Solution reveal — read-only preview of the canonical answer */}
          {result && showSolution && (
            <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900 shadow-2xl">
              <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900/80">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Model Solution</span>
              </div>
              <div className="pointer-events-none select-none min-h-[400px] h-[550px]">
                <FlowchartCanvas
                  data={solutionData}
                  setData={() => {}}
                  selectedIds={[]}
                  setSelectedIds={() => {}}
                  editingShapeId={null}
                  setEditingShapeId={() => {}}
                  isConnecting={false}
                  setIsConnecting={() => {}}
                  connectorType="straight"
                  pushState={() => {}}
                  onAddShapeAt={() => {}}
                />
              </div>
            </div>
          )}
        </>
      )}

      {showReviewModal && (
        <FlowchartPracticeReviewModal
          blockId={block.id}
          blockTitle={block.title || 'Flowchart Practice'}
          questions={questions}
          onClose={() => setShowReviewModal(false)}
        />
      )}
    </div>
  );

  return isFullscreen ? createPortal(content, document.body) : content;
}
