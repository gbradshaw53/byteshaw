/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Sparkles, GraduationCap, Maximize2, Minimize2, ClipboardCheck } from 'lucide-react';
import { generatePseudocode } from './evaluator';

import { FlowgorithmWidgetProps } from './types';
import { FlowgorithmHeader } from './FlowgorithmHeader';
import { FlowgorithmCanvas } from './FlowgorithmCanvas';
import { FlowgorithmEditor } from './FlowgorithmEditor';
import { FlowgorithmModals } from './FlowgorithmModals';
import { FlowgorithmQuickGuideModal } from './FlowgorithmQuickGuideModal';
import { FlowgorithmFloatingConsole } from './FlowgorithmFloatingConsole';
import { FlowgorithmTeacherReview } from './FlowgorithmTeacherReview';
import { useFlowgorithmData } from './useFlowgorithmData';

export const FlowgorithmWidget: React.FC<FlowgorithmWidgetProps> = (props) => {
  const data = useFlowgorithmData(props);
  const [showQuickGuide, setShowQuickGuide] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const resolvedBlockId = props.blockId || props.block?.id;

  // Escape exits fullscreen — same convention as FlowchartPracticeWidget /
  // InteractiveBlock's own fullscreen modes.
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);
  const {
    subroutines, activeSubIndex, setActiveSubIndex, activeSubroutine,
    selectedBlockId, setSelectedBlockId, hoveredBlockId, setHoveredBlockId,
    hoveredConnectorId, setHoveredConnectorId,
    activeInsertConnectorId, setActiveInsertConnectorId, validationErrors,

    showSubModal, setShowSubModal, subModalMode, subFormName, setSubFormName,
    subFormReturnType, setSubFormReturnType, subFormReturnVar, setSubFormReturnVar,
    subFormParameters, setSubFormParameters,

    interpreter, runSpeed, setRunSpeed, inputVal, setInputVal, activeTab, setActiveTab,
    isConsolePoppedOut, setIsConsolePoppedOut,
    canvasContainerRef,
    flowchartContentRef,

    isPanning, handleMouseDown, handleMouseMove, handleMouseUp,

    showInstructions, setShowInstructions, showClassroomTasks, setShowClassroomTasks,

    dialog, setDialog,

    handleDownloadFile, handleUploadFile, handleResetCanvas, handleLoadPreset,
    handleContainerDragStart, handleExportPNG, handleCopyFlowchartToClipboard,

    handleOpenSubModal, handleSaveSubroutine, handleDeleteSubroutine,

    handleAddBlockToActiveSub, handleDeleteBlock, handleUpdateBlockValue,
    selectedBlock,

    clearConsole, resetExecution, handleToggleRun, handleStepOnce, handleInputSubmit,

    isStandalone,
  } = data;

  // Portaling straight to document.body when fullscreen sidesteps the
  // classic "position:fixed loses the real viewport as its containing
  // block under a transformed ancestor" gotcha (Framer Motion wrapper
  // divs, etc.) — the same fix InteractiveBlock.tsx and FlowchartPracticeWidget
  // already rely on for their own fullscreen modes.
  const content = (
    // @container: the sidebar/canvas split below responds to this widget's
    // own available width (via @5xl: etc.) rather than the page's viewport
    // width (the old lg: breakpoint) — when this widget is embedded in a
    // narrower context (a grid/deck card, a smaller split-screen window),
    // the viewport can easily stay well past the "lg" breakpoint while the
    // widget itself has nowhere near enough room for a 320px sidebar next
    // to a full canvas, and the two columns visibly overflowed/overlapped
    // rather than actually fitting side by side.
    <div
      className={`@container flex flex-col gap-6 w-full text-slate-800 ${
        isFullscreen
          ? 'fixed inset-0 z-[100000] bg-white dark:bg-slate-950 p-3 sm:p-4 md:p-6 overflow-y-auto'
          : 'h-full'
      }`}
      id="flowgorithm-widget-body"
      onDragStart={handleContainerDragStart}
      onDragStartCapture={handleContainerDragStart}
    >
      {/* Always-present escape hatch, independent of layout — floats on
          top of literally everything the instant fullscreen is entered,
          regardless of what's rendered underneath it (Escape also exits). */}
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

      {/* TOP-RIGHT UTILITY BUTTONS — Reference Guide and Classroom Tasks
          used to be one combined "Reference Guide & Classroom Tasks"
          banner buried at the top of the left sidebar; split into their
          own modals and moved up here so both are reachable in one click
          regardless of which panel a teacher is currently looking at. */}
      <div className="flex items-center justify-end gap-2">
        <button
          onClick={() => setIsFullscreen((f) => !f)}
          title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Expand Full Screen'}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-200 shadow-sm transition-colors cursor-pointer"
          id="flowgorithm-fullscreen-toggle-btn"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-indigo-500" /> : <Maximize2 className="w-3.5 h-3.5 text-indigo-500" />}
          {isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
        </button>
        <button
          onClick={() => setShowQuickGuide(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-200 shadow-sm transition-colors cursor-pointer"
          id="flowgorithm-open-quick-guide-btn"
        >
          <GraduationCap className="w-3.5 h-3.5 text-indigo-500" /> Quick Guide
        </button>
        <button
          onClick={() => setShowInstructions(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-200 shadow-sm transition-colors cursor-pointer"
          id="flowgorithm-open-reference-guide-btn"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Reference Guide
        </button>
        <button
          onClick={() => setShowClassroomTasks(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-200 shadow-sm transition-colors cursor-pointer"
          id="flowgorithm-open-classroom-tasks-btn"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Classroom Tasks
        </button>
        {props.isTeacherMode && resolvedBlockId && (
          <button
            onClick={() => setShowReview(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-200 shadow-sm transition-colors cursor-pointer"
            id="flowgorithm-review-student-work-btn"
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-indigo-500" /> Review Student Work
          </button>
        )}
      </div>
      {showReview && resolvedBlockId && (
        <FlowgorithmTeacherReview blockId={resolvedBlockId} onClose={() => setShowReview(false)} />
      )}
      <FlowgorithmQuickGuideModal isOpen={showQuickGuide} onClose={() => setShowQuickGuide(false)} />

      {/* FLOATING CONSOLE — pops open automatically when a run starts (see
          the interpreter.status effect in useFlowgorithmData.ts); dragging
          its title bar or the corner handle repositions/resizes it, and
          closing it docks the same live console back into the sidebar. */}
      {isConsolePoppedOut && (
        <FlowgorithmFloatingConsole
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          interpreter={interpreter}
          pseudocodeLines={(generatePseudocode(activeSubroutine.blocks) || '').split('\n')}
          consoleHistory={interpreter.consoleHistory}
          clearConsole={clearConsole}
          inputVal={inputVal}
          setInputVal={setInputVal}
          handleInputSubmit={handleInputSubmit}
          onClose={() => setIsConsolePoppedOut(false)}
        />
      )}

      {/* TOP SECTION: SIDE-BY-SIDE PANELS */}
      <div className="flex flex-col @5xl:flex-row gap-6 w-full items-stretch">

        {/* LEFT SIDEBAR */}
        <FlowgorithmHeader
          interpreter={interpreter}
          runSpeed={runSpeed}
          setRunSpeed={setRunSpeed}
          handleToggleRun={handleToggleRun}
          handleStepOnce={handleStepOnce}
          resetExecution={resetExecution}
          handleExportPNG={handleExportPNG}
          handleCopyFlowchartToClipboard={handleCopyFlowchartToClipboard}
          handleLoadPreset={handleLoadPreset}
          handleDownloadFile={handleDownloadFile}
          handleUploadFile={handleUploadFile}
          handleResetCanvas={handleResetCanvas}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          pseudocodeLines={(generatePseudocode(activeSubroutine.blocks) || '').split('\n')}
          consoleHistory={interpreter.consoleHistory}
          clearConsole={clearConsole}
          inputVal={inputVal}
          setInputVal={setInputVal}
          handleInputSubmit={handleInputSubmit}
          isPoppedOut={isConsolePoppedOut}
          onBringBack={() => setIsConsolePoppedOut(false)}
        />

        {/* CENTER WORKSPACE: CANVAS */}
        <FlowgorithmCanvas
          subroutines={subroutines}
          activeSubIndex={activeSubIndex}
          setActiveSubIndex={setActiveSubIndex}
          setSelectedBlockId={setSelectedBlockId}
          handleOpenSubModal={handleOpenSubModal}
          handleDeleteSubroutine={handleDeleteSubroutine}
          activeSubroutine={activeSubroutine}
          canvasContainerRef={canvasContainerRef}
          flowchartContentRef={flowchartContentRef}
          handleMouseDown={handleMouseDown}
          handleMouseMove={handleMouseMove}
          handleMouseUp={handleMouseUp}
          isStandalone={isStandalone}
          isPanning={isPanning}
          interpreter={interpreter}
          validationErrors={validationErrors}
          selectedBlockId={selectedBlockId}
          hoveredBlockId={hoveredBlockId}
          setHoveredBlockId={setHoveredBlockId}
          hoveredConnectorId={hoveredConnectorId}
          setHoveredConnectorId={setHoveredConnectorId}
          activeInsertConnectorId={activeInsertConnectorId}
          setActiveInsertConnectorId={setActiveInsertConnectorId}
          handleAddBlockToActiveSub={handleAddBlockToActiveSub}
          handleDeleteBlock={handleDeleteBlock}
        />

        {/* PROPERTIES EDITOR PANEL */}
        <FlowgorithmEditor
          selectedBlock={selectedBlock}
          selectedBlockId={selectedBlockId}
          setSelectedBlockId={setSelectedBlockId}
          handleUpdateBlockValue={handleUpdateBlockValue}
          handleDeleteBlock={handleDeleteBlock}
        />

      </div>

      {/* MODALS & DIALOGS */}
      <FlowgorithmModals
        showSubModal={showSubModal}
        setShowSubModal={setShowSubModal}
        subModalMode={subModalMode}
        subFormName={subFormName}
        setSubFormName={setSubFormName}
        subFormReturnType={subFormReturnType}
        setSubFormReturnType={setSubFormReturnType}
        subFormReturnVar={subFormReturnVar}
        setSubFormReturnVar={setSubFormReturnVar}
        subFormParameters={subFormParameters}
        setSubFormParameters={setSubFormParameters}
        activeSubroutine={activeSubroutine}
        handleSaveSubroutine={handleSaveSubroutine}
        showInstructions={showInstructions}
        setShowInstructions={setShowInstructions}
        showClassroomTasks={showClassroomTasks}
        setShowClassroomTasks={setShowClassroomTasks}
        dialog={dialog}
        setDialog={setDialog}
      />

    </div>
  );

  return isFullscreen ? createPortal(content, document.body) : content;
};
