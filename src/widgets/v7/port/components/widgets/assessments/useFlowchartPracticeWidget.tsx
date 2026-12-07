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
import { type FlowchartPracticeWidgetProps } from './FlowchartPracticeWidget';

export function useFlowchartPracticeWidget({ block, isTeacherMode, onUpdateBlock, onStudentScoreChange, userRole, sectionId }: FlowchartPracticeWidgetProps) {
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
  return { block, isTeacherMode, onUpdateBlock, onStudentScoreChange, userRole, sectionId, topic, setTopic, difficulty, setDifficulty, marks, setMarks, numQuestions, setNumQuestions, isGenerating, genError, questions, hasQuestions, currentIndex, setCurrentIndex, currentQuestion, studentData, setStudentData, selectedIds, setSelectedIds, editingShapeId, setEditingShapeId, isConnecting, setIsConnecting, connectorType, setConnectorType, isSubmitting, result, resultByQ, showSolutionByQ, setShowSolutionByQ, showSolution, showGenerator, setShowGenerator, isFullscreen, setIsFullscreen, isSidePanelCollapsed, setIsSidePanelCollapsed, saveLoadStatus, solutionCopyState, studentCopyState, markSyncStatus, markSyncError, handleSaveNow, handleLoadSaved, handleGenerate, handleAddShapeAt, handleAddShape, handleUpdateShapeText, handleUpdateConnectorLabel, handleDeleteSelected, handleReset, handleSubmit, handleCopySolutionImage, handleCopyStudentImage, totalMarks, solutionData, showReviewModal, setShowReviewModal };
}

export type FlowchartPracticeWidgetState = ReturnType<typeof useFlowchartPracticeWidget>;
