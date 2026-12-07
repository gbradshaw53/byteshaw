/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CurriculumBlock, FlowchartData, FlowchartPracticeData, FlowchartPracticeQuestionItem } from '../../../../types';
import { apiFetch } from '../../../../utils/api';
import { getErrorMessage } from '../../../../utils/errors';
import { describeFlowchart } from './describeFlowchart';
import { awardXpOnce } from '../../../../utils/studentXpOnce';
import { copyFlowchartImageToClipboard } from '../../lesson-resources/flowchart/utils/exportUtils';
import { saveAssessmentScore } from '../../../../utils/assessmentScoreTracking';
import { saveFlowchartPracticeSubmission } from '../../../../utils/flowchartPracticeSubmissions';
import { saveWidgetProgress, fetchWidgetProgress } from '../../../../utils/widgetProgressSync';
import { markWidgetGenuinelyComplete } from '../../../../utils/markWidgetComplete';
import { isStaffRole } from '../../../../utils/userRoles';
import { appConfirm } from '../../../../utils/appDialog';
import { useFlowchartPracticeParts1 } from './useFlowchartPracticeParts1';
import { useFlowchartPracticeParts2 } from './useFlowchartPracticeParts2';

export const EMPTY_FLOWCHART: FlowchartData = { shapes: [], connectors: [] };

export const SHAPE_DEFAULTS: Record<'rectangle' | 'diamond' | 'parallelogram' | 'start' | 'stop', { width: number; height: number; text: string; color: string }> = {
  start: { width: 100, height: 50, text: 'Start', color: '#059669' },
  stop: { width: 100, height: 50, text: 'Stop', color: '#e11d48' },
  rectangle: { width: 120, height: 60, text: 'New Step', color: '#2563eb' },
  diamond: { width: 120, height: 80, text: 'Decision?', color: '#d97706' },
  parallelogram: { width: 120, height: 60, text: 'Input/Output', color: '#7c3aed' },
};

// Same per-user normalisation useInteractiveBlockData.ts/useStudentXp.ts
// already apply to cs_logged_in_user everywhere else this app keys a
// localStorage entry by "whoever's currently signed in" — reused here so
// a save made under one login is only ever loaded back under that same
// login, however it's capitalised/spaced.
export function getUserKey(): string {
  const raw = (typeof window !== 'undefined' && localStorage.getItem('cs_logged_in_user')) || '';
  return raw.trim() ? raw.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
}

export interface UseFlowchartPracticeStateParams {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange?: (points: number) => void;
  userRole?: string;
  sectionId?: string;
}

/**
 * All config/build/grading state and handlers for the Flowchart Practice
 * widget — split out of FlowchartPracticeWidget.tsx (which was over the
 * project's 500-line convention) as a hook, since none of it is JSX. The
 * component itself is left as (mostly) a pure render of whatever this
 * returns.
 */
export function useFlowchartPracticeState({ block, onUpdateBlock, onStudentScoreChange, userRole, sectionId }: UseFlowchartPracticeStateParams) {
  const s1 = useFlowchartPracticeParts1({ block, onUpdateBlock, onStudentScoreChange, userRole, sectionId });
  const s = useFlowchartPracticeParts2(s1);
  const { topic, setTopic, difficulty, setDifficulty, marks, setMarks, numQuestions, setNumQuestions, isGenerating, genError, questions, hasQuestions, currentIndex, setCurrentIndex, currentQuestion, studentData, setStudentData, selectedIds, setSelectedIds, editingShapeId, setEditingShapeId, isConnecting, setIsConnecting, connectorType, setConnectorType, isSubmitting, resultByQ, result, showSolutionByQ, setShowSolutionByQ, showSolution, showGenerator, setShowGenerator, isFullscreen, setIsFullscreen, isSidePanelCollapsed, setIsSidePanelCollapsed, saveLoadStatus, markSyncStatus, markSyncError, solutionCopyState, studentCopyState, handleSaveNow, handleLoadSaved, handleGenerate, handleAddShapeAt, handleAddShape, handleUpdateShapeText, handleUpdateConnectorLabel, handleDeleteSelected, handleReset, handleSubmit, handleCopySolutionImage, handleCopyStudentImage, totalMarks, solutionData } = s;
  return {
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
  };
}
