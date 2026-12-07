/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock } from '../../../../types';

// Custom Hook and Sub-components
import { useSandbox } from './useSandbox';
import { SandboxSettings } from './SandboxSettings';
import { SandboxDashboard } from './SandboxDashboard';
import { SandboxByteDrawer } from './SandboxByteDrawer';
import { SandboxTheoryZoomModal } from './SandboxTheoryZoomModal';
import { SandboxHeader } from './SandboxHeader';
import { SandboxNavigation } from './SandboxNavigation';
import { SandboxInstructionsPanel } from './SandboxInstructionsPanel';
import { SandboxEditorPanel } from './SandboxEditorPanel';
import { SandboxTerminalPanel } from './SandboxTerminalPanel';
import { SandboxModals } from './SandboxModals';
import { SandboxCelebration } from './SandboxCelebration';

interface SandboxBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
  layoutMode?: 'list' | 'grid' | 'deck';
  sectionId?: string;
  userRole?: string;
}

export function SandboxBlock({
  block,
  isTeacherMode,
  isEditingSettings,
  onUpdateBlock,
  onStudentScoreChange,
  layoutMode = 'list',
  sectionId,
  userRole,
}: SandboxBlockProps) {
  const {
    selectedSetId,
    setSelectedSetId,
    selectedExerciseId,
    setSelectedExerciseId,
    completedExerciseIds,
    sandboxCode,
    setSandboxCode,
    sandboxOutput,
    sandboxPassed,
    setSandboxPassed,
    validationResults,
    showHint,
    setShowHint,
    pendingInputs,
    setPendingInputs,
    failedAttempts,
    showSolution,
    setShowSolution,
    activeTab,
    setActiveTab,
    isTheoryZoomed,
    setIsTheoryZoomed,
    isByteOpen,
    setIsByteOpen,
    celebrationTrigger,
    selectedSet,
    selectedExercise,
    selectedExerciseIndex,
    handleUploadJSON,
    handleDownloadJSON,
    executeCode,
    handleRunCode,
  } = useSandbox({
    block,
    isTeacherMode,
    onUpdateBlock,
    onStudentScoreChange,
    userRole,
    sectionId,
  });

  if (!block.sandboxData) {
    return <p className="text-sm font-semibold text-gray-400 italic">No sandbox data structure found.</p>;
  }

  return (
    <div className="space-y-4 text-slate-900" id={`block-sandbox-${block.id}`}>
      {isTeacherMode && isEditingSettings ? (
        <SandboxSettings
          block={block}
          onUpdateBlock={onUpdateBlock}
          handleUploadJSON={handleUploadJSON}
          handleDownloadJSON={handleDownloadJSON}
          sectionId={sectionId}
        />
      ) : selectedSetId === null ? (
        <SandboxDashboard 
          block={block}
          completedExerciseIds={completedExerciseIds}
          setSelectedSetId={setSelectedSetId}
          setSelectedExerciseId={setSelectedExerciseId}
          isTeacherMode={isTeacherMode}
          handleUploadJSON={handleUploadJSON}
          handleDownloadJSON={handleDownloadJSON}
        />
      ) : (
        <>
          <SandboxHeader 
            block={block}
            selectedSetId={selectedSetId}
            setSelectedSetId={setSelectedSetId}
            isTeacherMode={isTeacherMode}
            handleUploadJSON={handleUploadJSON}
            handleDownloadJSON={handleDownloadJSON}
          />

          <SandboxNavigation 
            block={block}
            selectedSet={selectedSet}
            setSelectedSetId={setSelectedSetId}
            selectedExerciseId={selectedExerciseId}
            setSelectedExerciseId={setSelectedExerciseId}
            completedExerciseIds={completedExerciseIds}
          />

          {/* Task on the left (stays in view), code + output on the right. */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-4 items-start" id="lab-instructions-buddy-panel">
            <div key={selectedExercise.id} className="lab-rise lg:sticky lg:top-4">
              <SandboxInstructionsPanel 
                selectedExercise={selectedExercise}
                selectedExerciseIndex={selectedExerciseIndex}
                selectedSet={selectedSet}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                setIsTheoryZoomed={setIsTheoryZoomed}
                setIsByteOpen={setIsByteOpen}
              />
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-800 shadow-lg bg-slate-950">
              <SandboxEditorPanel 
                block={block}
                sandboxCode={sandboxCode}
                setSandboxCode={setSandboxCode}
                sandboxPassed={sandboxPassed}
                setSandboxPassed={setSandboxPassed}
                handleRunCode={handleRunCode}
                selectedExercise={selectedExercise}
                setShowHint={setShowHint}
                failedAttempts={failedAttempts}
                showSolution={showSolution}
                setShowSolution={setShowSolution}
              />
              <SandboxTerminalPanel 
                block={block}
                sandboxPassed={sandboxPassed}
                validationResults={validationResults}
                sandboxOutput={sandboxOutput}
                sandboxCode={sandboxCode}
              />
            </div>
          </div>
        </>
      )}

      {/* Confetti + Byte "well done" celebration on a freshly-solved step */}
      <SandboxCelebration trigger={celebrationTrigger} />

      {/* Modals */}
      <SandboxModals
        selectedExercise={selectedExercise}
        pendingInputs={pendingInputs}
        setPendingInputs={setPendingInputs}
        showHint={showHint}
        setShowHint={setShowHint}
        showSolution={showSolution}
        setShowSolution={setShowSolution}
        executeCode={executeCode}
        language={block.sandboxData?.language || 'python'}
      />

      {/* Sliding Byte AI companion drawer */}
      <SandboxByteDrawer
        isByteOpen={isByteOpen}
        setIsByteOpen={setIsByteOpen}
        context={{
          stepId: selectedExercise?.id || null,
          title: selectedExercise?.title || block.sandboxData?.title || 'Coding step',
          instructions: selectedExercise?.instructions || block.sandboxData?.instructions || '',
          language: block.sandboxData?.language || 'python',
          code: sandboxCode,
          output: sandboxOutput,
          passed: sandboxPassed,
          attempts: failedAttempts,
        }}
      />

      {/* Zoomed Theory Guide Study Modal */}
      <SandboxTheoryZoomModal
        isTheoryZoomed={isTheoryZoomed}
        setIsTheoryZoomed={setIsTheoryZoomed}
        selectedExercise={selectedExercise}
        selectedExerciseIndex={selectedExerciseIndex}
        selectedSet={selectedSet}
      />
    </div>
  );
}
