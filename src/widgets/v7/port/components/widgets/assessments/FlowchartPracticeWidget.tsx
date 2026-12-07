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
import { useFlowchartPracticeWidget } from './useFlowchartPracticeWidget';
import { FlowchartPracticeLeftArea } from './FlowchartPracticeLeftArea';

export interface FlowchartPracticeWidgetProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings?: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
  userRole?: string;
  sectionId?: string;
}

export function FlowchartPracticeWidget({ block, isTeacherMode, onUpdateBlock, onStudentScoreChange, userRole, sectionId }: FlowchartPracticeWidgetProps) {
  const s = useFlowchartPracticeWidget({ block, isTeacherMode, onUpdateBlock, onStudentScoreChange, userRole, sectionId });
  const { marks, questions, hasQuestions, currentQuestion, studentData, setStudentData, selectedIds, setSelectedIds, editingShapeId, setEditingShapeId, isConnecting, setIsConnecting, connectorType, setConnectorType, isSubmitting, result, setShowSolutionByQ, showSolution, isFullscreen, setIsFullscreen, isSidePanelCollapsed, setIsSidePanelCollapsed, saveLoadStatus, solutionCopyState, studentCopyState, markSyncStatus, markSyncError, handleSaveNow, handleLoadSaved, handleAddShapeAt, handleAddShape, handleUpdateShapeText, handleUpdateConnectorLabel, handleDeleteSelected, handleReset, handleSubmit, handleCopySolutionImage, handleCopyStudentImage, totalMarks, solutionData, showReviewModal, setShowReviewModal } = s;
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

        <FlowchartPracticeLeftArea s={s} />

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
