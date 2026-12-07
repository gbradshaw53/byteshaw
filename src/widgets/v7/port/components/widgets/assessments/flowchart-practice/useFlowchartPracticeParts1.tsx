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
import { EMPTY_FLOWCHART, getUserKey, type UseFlowchartPracticeStateParams } from './useFlowchartPracticeState';

export function useFlowchartPracticeParts1({ block, onUpdateBlock, onStudentScoreChange, userRole, sectionId }: UseFlowchartPracticeStateParams) {
  const rawData: FlowchartPracticeData = block.flowchartPracticeData || {};

  // Teacher config state
  const [topic, setTopic] = useState(rawData.topic || 'Algorithms & Pseudocode');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>(rawData.difficulty || 'medium');
  const [marks, setMarks] = useState(rawData.marks || 5);
  const [numQuestions, setNumQuestions] = useState(() => Math.max(1, rawData.questions?.length || 1));
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // The current, multi-question shape — migrated from the older single
  // question/solution fields on read (never written back in that shape),
  // so a widget saved before this existed still loads correctly. See
  // FlowchartPracticeData's own comment in contentWidgetData.ts.
  const questions: FlowchartPracticeQuestionItem[] = useMemo(() => {
    if (rawData.questions && rawData.questions.length > 0) return rawData.questions;
    if (rawData.question && rawData.solution) {
      return [{ id: 'legacy', question: rawData.question, solution: rawData.solution, marks: rawData.marks || 5 }];
    }
    return [];
  }, [rawData.questions, rawData.question, rawData.solution, rawData.marks]);
  const hasQuestions = questions.length > 0;

  const [currentIndex, setCurrentIndex] = useState(0);
  useEffect(() => {
    if (currentIndex >= questions.length && questions.length > 0) setCurrentIndex(0);
  }, [questions.length, currentIndex]);
  const currentQuestion: FlowchartPracticeQuestionItem | undefined = questions[currentIndex];

  // Student build state — per question, ephemeral React state (not written
  // back to the shared block), but each question's canvas is also
  // save/loadable to THIS device's localStorage — see the save/load
  // effects and handlers below.
  const [studentDataByQ, setStudentDataByQ] = useState<Record<string, FlowchartData>>({});
  const studentData = (currentQuestion && studentDataByQ[currentQuestion.id]) || EMPTY_FLOWCHART;
  const setStudentData: React.Dispatch<React.SetStateAction<FlowchartData>> = (updater) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    setStudentDataByQ((prev) => {
      const current = prev[qId] || EMPTY_FLOWCHART;
      const next = typeof updater === 'function' ? (updater as (p: FlowchartData) => FlowchartData)(current) : updater;
      return { ...prev, [qId]: next };
    });
  };

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingShapeId, setEditingShapeId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectorType, setConnectorType] = useState<'straight' | 'curve' | 'angular'>('straight');

  // Persisted per (block, student) device — NOT per-question like the
  // canvas saves below, since this is one small map covering every
  // question in the set. Previously this was plain React state: a page
  // refresh silently wiped every already-graded result, and since
  // handleSubmit computes the combined Markbook mark by summing THIS map,
  // the next submission after a refresh would send a lower total than
  // what the server already had on record — a refresh could actually
  // regress a student's recorded mark, not just forget to show it.
  const resultsStorageKey = `cs_flowchart_practice_results_${block.id}_${getUserKey()}`;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultByQ, setResultByQ] = useState<Record<string, { score: number; correct: boolean; feedback: string }>>(() => {
    try {
      const saved = localStorage.getItem(resultsStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch { /* ignore a corrupt/missing save — just start blank */ }
    return {};
  });
  useEffect(() => {
    try { localStorage.setItem(resultsStorageKey, JSON.stringify(resultByQ)); } catch { /* best-effort only */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultByQ, resultsStorageKey]);
  const result = currentQuestion ? resultByQ[currentQuestion.id] || null : null;
  const [showSolutionByQ, setShowSolutionByQ] = useState<Record<string, boolean>>({});
  const showSolution = currentQuestion ? !!showSolutionByQ[currentQuestion.id] : false;
  const [showGenerator, setShowGenerator] = useState(() => !hasQuestions);

  // Fullscreen & responsive panel toggles
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSidePanelCollapsed, setIsSidePanelCollapsed] = useState(false);

  const [saveLoadStatus, setSaveLoadStatus] = useState<'idle' | 'saved' | 'loaded' | 'nothing-to-load'>('idle');
  // Real, awaited confirmation that the mark this student just saw on
  // screen actually reached the server — previously saveAssessmentScore
  // here was fire-and-forget (its result never inspected), so a save that
  // silently failed (e.g. the userRole === 'student' check below not
  // matching a genuine student's stale/mis-threaded role — see
  // isStaffRole's own doc comment) looked IDENTICAL to a successful one:
  // the AI's score/feedback still rendered fine, since grading itself
  // doesn't depend on this check, only the save does. A student — and
  // whoever they later show a screenshot to — had no way to tell "shown"
  // apart from "actually recorded" (root-caused live: Mariella Bennett's
  // Flowchart Practice mark never reached Markbook despite a screenshot
  // clearly showing her completing it).
  const [markSyncStatus, setMarkSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error' | 'not-a-student'>('idle');
  const [markSyncError, setMarkSyncError] = useState<string | null>(null);
  // Solution and student canvases get their own independent copy-status
  // (each has its own button) — matching the same "brief confirmation,
  // then fade back" pattern FlowchartWidget.tsx's own Copy Image button uses.
  const [solutionCopyState, setSolutionCopyState] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');
  const [studentCopyState, setStudentCopyState] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');

  const userKeyRef = useRef(getUserKey());
  const getSaveKey = (qId: string) => `cs_flowchart_practice_${block.id}_${qId}_${userKeyRef.current}`;
  const getProgressKey = (qId: string) => `${block.id}_flowchart_${qId}`;

  // Reset selection and pull in any existing save the moment the student
  // switches to a different question in the set — this only ever seeds
  // studentDataByQ when nothing is already held in memory for that
  // question THIS session, so it never clobbers work just drawn a moment
  // ago on a re-render. Also reconciled against a server backup
  // (widgetProgressSync.ts): the drawn canvas previously lived ONLY in
  // this one browser's localStorage — a student who'd built most of a
  // flowchart but not yet clicked Submit for AI marking had NOTHING
  // recorded anywhere else, so clearing site data or switching devices
  // lost that work completely, same class of gap as Block Coding Basics'
  // Sort/Maze progress.
  useEffect(() => {
    setSelectedIds([]);
    setEditingShapeId(null);
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    let active = true;
    (async () => {
      let local: (FlowchartData & { savedAt?: number }) | null = null;
      try {
        const saved = localStorage.getItem(getSaveKey(qId));
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed.shapes) && Array.isArray(parsed.connectors)) local = parsed;
        }
      } catch { /* ignore a corrupt/missing save — just start blank */ }

      const remote = !isStaffRole(userRole) ? await fetchWidgetProgress(getProgressKey(qId)) : { data: null, savedAt: 0 };
      const remoteData = remote.data as (FlowchartData & { savedAt?: number }) | null;
      const useRemote = !!remoteData && Array.isArray(remoteData.shapes) && remote.savedAt > (local?.savedAt || 0);
      const winner = useRemote ? remoteData : local;

      if (!active || !winner) return;
      setStudentDataByQ((prev) => (prev[qId] ? prev : { ...prev, [qId]: { shapes: winner.shapes, connectors: winner.connectors } }));
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestion?.id, userRole]);

  // Quiet auto-save, debounced — separate from the explicit Save button
  // below, which exists for a student who wants to be SURE a checkpoint
  // is written before trying something risky, not because auto-save
  // doesn't already cover the normal case. Now also backed up to the
  // server (widgetProgressSync.ts) on the same debounce — see the load
  // effect above for why.
  useEffect(() => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    const qData = studentDataByQ[qId];
    if (!qData) return;
    const timer = setTimeout(() => {
      const toSave = { ...qData, savedAt: Date.now() };
      try { localStorage.setItem(getSaveKey(qId), JSON.stringify(toSave)); } catch { /* best-effort only */ }
      if (!isStaffRole(userRole)) saveWidgetProgress(getProgressKey(qId), toSave, toSave.savedAt);
    }, 800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentDataByQ, currentQuestion?.id, userRole]);

  const handleSaveNow = () => {
    if (!currentQuestion) return;
    try {
      localStorage.setItem(getSaveKey(currentQuestion.id), JSON.stringify(studentData));
      setSaveLoadStatus('saved');
    } catch {
      setSaveLoadStatus('nothing-to-load');
    }
    setTimeout(() => setSaveLoadStatus('idle'), 2000);
  };

  const handleLoadSaved = async () => {
    if (!currentQuestion) return;
    try {
      const saved = localStorage.getItem(getSaveKey(currentQuestion.id));
      if (!saved) {
        setSaveLoadStatus('nothing-to-load');
        setTimeout(() => setSaveLoadStatus('idle'), 2000);
        return;
      }
      if (studentData.shapes.length > 0 && !(await appConfirm('Load your last save? This will replace what you currently have on the canvas.'))) {
        return;
      }
      const parsed = JSON.parse(saved);
      setStudentDataByQ((prev) => ({ ...prev, [currentQuestion.id]: parsed }));
      setSelectedIds([]);
      setSaveLoadStatus('loaded');
    } catch {
      setSaveLoadStatus('nothing-to-load');
    }
    setTimeout(() => setSaveLoadStatus('idle'), 2000);
  };

  // Keyboard shortcut listener: Escape exits fullscreen, Delete/Backspace removes selected items
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        return;
      }
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        e.preventDefault();
        setStudentData((prev) => ({
          shapes: prev.shapes.filter((s) => !selectedIds.includes(s.id)),
          connectors: prev.connectors.filter((c) => !selectedIds.includes(c.id) && !selectedIds.includes(c.fromNodeId) && !selectedIds.includes(c.toNodeId)),
        }));
        setSelectedIds([]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, isFullscreen]);

  return { block, onUpdateBlock, onStudentScoreChange, userRole, sectionId, rawData, topic, setTopic, difficulty, setDifficulty, marks, setMarks, numQuestions, setNumQuestions, isGenerating, setIsGenerating, genError, setGenError, questions, hasQuestions, currentIndex, setCurrentIndex, currentQuestion, studentDataByQ, setStudentDataByQ, studentData, setStudentData, selectedIds, setSelectedIds, editingShapeId, setEditingShapeId, isConnecting, setIsConnecting, connectorType, setConnectorType, resultsStorageKey, isSubmitting, setIsSubmitting, resultByQ, setResultByQ, result, showSolutionByQ, setShowSolutionByQ, showSolution, showGenerator, setShowGenerator, isFullscreen, setIsFullscreen, isSidePanelCollapsed, setIsSidePanelCollapsed, saveLoadStatus, setSaveLoadStatus, markSyncStatus, setMarkSyncStatus, markSyncError, setMarkSyncError, solutionCopyState, setSolutionCopyState, studentCopyState, setStudentCopyState, userKeyRef, getSaveKey, getProgressKey, handleSaveNow, handleLoadSaved };
}

export type FlowchartPracticeParts1State = ReturnType<typeof useFlowchartPracticeParts1>;
