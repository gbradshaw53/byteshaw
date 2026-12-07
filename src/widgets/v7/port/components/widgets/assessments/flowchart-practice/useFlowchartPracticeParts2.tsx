// Split out of useFlowchartPracticeState.ts (copied from CompshawV7) to keep files under 500 lines.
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
import type { FlowchartPracticeParts1State } from './useFlowchartPracticeParts1';
import { EMPTY_FLOWCHART, SHAPE_DEFAULTS } from './useFlowchartPracticeState';

export function useFlowchartPracticeParts2(prev: FlowchartPracticeParts1State) {
  const { block, onUpdateBlock, onStudentScoreChange, userRole, sectionId, topic, difficulty, marks, numQuestions, setIsGenerating, setGenError, questions, setCurrentIndex, currentQuestion, setStudentDataByQ, studentData, setStudentData, selectedIds, setSelectedIds, setIsSubmitting, resultByQ, setResultByQ, setShowSolutionByQ, setMarkSyncStatus, setMarkSyncError, setSolutionCopyState, setStudentCopyState } = prev;
  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenError(null);
    try {
      const count = Math.max(1, Math.min(10, numQuestions || 1));
      const results = await Promise.all(
        Array.from({ length: count }, async () => {
          const res = await apiFetch('/api/generate-flowchart-question', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic, difficulty }),
          });
          if (!res.ok) throw new Error('Failed to generate flowchart question');
          const responseJson = await res.json();
          if (!responseJson.question || !responseJson.solution) throw new Error('No question returned from generator');
          return responseJson;
        })
      );

      const newQuestions: FlowchartPracticeQuestionItem[] = results.map((r, i) => ({
        id: `fcq-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`,
        question: r.question,
        solution: r.solution,
        marks,
      }));

      onUpdateBlock({
        ...block,
        flowchartPracticeData: { topic, difficulty, marks, questions: newQuestions },
      });
      setStudentDataByQ({});
      setResultByQ({});
      setShowSolutionByQ({});
      setSelectedIds([]);
      setCurrentIndex(0);
    } catch (err) {
      setGenError(getErrorMessage(err) || 'Failed to generate flowchart question(s).');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddShapeAt = (type: 'rectangle' | 'diamond' | 'parallelogram' | 'start' | 'stop', x: number, y: number) => {
    const defaults = SHAPE_DEFAULTS[type];
    const newShape = {
      id: `shape-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type,
      x,
      y,
      width: defaults.width,
      height: defaults.height,
      text: defaults.text,
      color: defaults.color,
    };
    setStudentData((prev) => ({ ...prev, shapes: [...prev.shapes, newShape] }));
    setSelectedIds([newShape.id]);
  };

  const handleAddShape = (type: 'rectangle' | 'diamond' | 'parallelogram' | 'start' | 'stop') => {
    const x = 150 + (studentData.shapes.length * 20) % 200;
    const y = 100 + (studentData.shapes.length * 20) % 150;
    handleAddShapeAt(type, x, y);
  };

  const handleUpdateShapeText = (id: string, text: string) => {
    setStudentData((prev) => ({ ...prev, shapes: prev.shapes.map((s) => (s.id === id ? { ...s, text } : s)) }));
  };

  const handleUpdateConnectorLabel = (id: string, label: string) => {
    setStudentData((prev) => ({ ...prev, connectors: prev.connectors.map((c) => (c.id === id ? { ...c, label } : c)) }));
  };

  const handleDeleteSelected = () => {
    setStudentData((prev) => ({
      shapes: prev.shapes.filter((s) => !selectedIds.includes(s.id)),
      connectors: prev.connectors.filter((c) => !selectedIds.includes(c.id) && !selectedIds.includes(c.fromNodeId) && !selectedIds.includes(c.toNodeId)),
    }));
    setSelectedIds([]);
  };

  const handleReset = () => {
    setStudentData(EMPTY_FLOWCHART);
    setSelectedIds([]);
    if (currentQuestion) {
      setResultByQ((prev) => {
        const next = { ...prev };
        delete next[currentQuestion.id];
        return next;
      });
      setShowSolutionByQ((prev) => ({ ...prev, [currentQuestion.id]: false }));
    }
  };

  const handleSubmit = async () => {
    if (!currentQuestion) return;
    setIsSubmitting(true);
    setMarkSyncStatus('idle');
    setMarkSyncError(null);
    try {
      const studentDescription = describeFlowchart(studentData);
      const canonicalDescription = describeFlowchart(currentQuestion.solution);
      const res = await apiFetch('/api/grade-flowchart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion.question, canonicalDescription, studentDescription, marks: currentQuestion.marks || 5 }),
      });
      const resultJson = await res.json();
      const newResult = {
        score: resultJson.score || 0,
        correct: !!resultJson.correct,
        feedback: resultJson.feedback || 'Your flowchart has been marked.',
      };
      const nextResultByQ = { ...resultByQ, [currentQuestion.id]: newResult };
      setResultByQ(nextResultByQ);
      if (typeof resultJson.score === 'number') {
        awardXpOnce(block.id, `flowchart_practice_${currentQuestion.id}`, resultJson.score * 5, onStudentScoreChange);
      }

      // Record one combined mark across every question in this set (earned
      // = whatever's been graded so far, ungraded questions contribute 0;
      // max = every question's own marks, summed) so Markbook's
      // "Assessment/Quiz score" Laboratory Activity source can pick this
      // widget up the same way Block Coding Basics' combined quiz mark does
      // — previously the AI grading here only ever fed XP, with no way to
      // get a real per-task mark into Markbook at all.
      if (!isStaffRole(userRole)) {
        setMarkSyncStatus('saving');
        const earned = questions.reduce((sum, q) => sum + (nextResultByQ[q.id]?.score || 0), 0);
        const max = questions.reduce((sum, q) => sum + (q.marks || 5), 0);
        const saveResult = await saveAssessmentScore({
          blockId: block.id,
          blockTitle: block.title || 'Flowchart Practice',
          blockType: 'assessment',
          sectionId,
          earned,
          max,
          markComplete: true,
        });
        setMarkSyncStatus(saveResult.success ? 'saved' : 'error');
        setMarkSyncError(saveResult.error || null);

        // Also send the actual built flowchart up to the server, not just
        // the score — a teacher who doubts the AI's marking (it sometimes
        // gets it very wrong) otherwise has no way to see what a student
        // actually built at all, since the canvas itself only ever lived
        // in this browser's own localStorage.
        saveFlowchartPracticeSubmission({
          blockId: block.id,
          blockTitle: block.title || 'Flowchart Practice',
          questionId: currentQuestion.id,
          questionText: currentQuestion.question,
          shapes: studentData.shapes,
          connectors: studentData.connectors,
          score: newResult.score,
          maxScore: currentQuestion.marks || 5,
          correct: newResult.correct,
          feedback: newResult.feedback,
        });

        // Same bar this widget already uses for Markbook's markComplete
        // above — the generic Mark Complete checkbox is permanently
        // disabled for this type (see useInteractiveBlockData.ts), so
        // without this a Flowchart Practice could never show as "done" in
        // the Rank Profile / progress % / badges no matter how many
        // questions a student submitted.
        markWidgetGenuinelyComplete(block, sectionId, userRole);
      } else {
        // Reached only when isStaffRole(userRole) is true at submit time —
        // either a teacher/admin previewing their own question (expected:
        // nothing should save under their name) or a genuine student whose
        // cached role had gone stale. Distinct from 'idle' so the UI can
        // say something explicit either way instead of staying silent.
        setMarkSyncStatus('not-a-student');
      }
    } catch (err) {
      setResultByQ((prev) => ({ ...prev, [currentQuestion.id]: { score: 0, correct: false, feedback: 'Could not reach the marking service — please try submitting again.' } }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Same export toolkit FlowchartWidget.tsx's own "Copy Image" button uses
  // (exportUtils.ts's proper SVG-based renderer, not a DOM screenshot) —
  // applied here to the model solution and, separately, to the student's
  // own in-progress canvas, as one "get this into OneNote" action each.
  const handleCopySolutionImage = async () => {
    setSolutionCopyState('copying');
    try {
      const ok = await copyFlowchartImageToClipboard(currentQuestion?.solution || EMPTY_FLOWCHART);
      setSolutionCopyState(ok ? 'copied' : 'error');
    } catch (err) {
      console.error('Copy solution to clipboard failed:', err);
      setSolutionCopyState('error');
    } finally {
      setTimeout(() => setSolutionCopyState('idle'), 2500);
    }
  };

  const handleCopyStudentImage = async () => {
    setStudentCopyState('copying');
    try {
      const ok = await copyFlowchartImageToClipboard(studentData);
      setStudentCopyState(ok ? 'copied' : 'error');
    } catch (err) {
      console.error('Copy your flowchart to clipboard failed:', err);
      setStudentCopyState('error');
    } finally {
      setTimeout(() => setStudentCopyState('idle'), 2500);
    }
  };

  const totalMarks = currentQuestion?.marks || marks || 5;
  const solutionData = useMemo(() => currentQuestion?.solution || EMPTY_FLOWCHART, [currentQuestion?.solution]);

  return { ...prev, handleGenerate, handleAddShapeAt, handleAddShape, handleUpdateShapeText, handleUpdateConnectorLabel, handleDeleteSelected, handleReset, handleSubmit, handleCopySolutionImage, handleCopyStudentImage, totalMarks, solutionData };
}

export type FlowchartPracticePartsState = ReturnType<typeof useFlowchartPracticeParts2>;
