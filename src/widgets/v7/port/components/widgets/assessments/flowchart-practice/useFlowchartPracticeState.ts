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
function getUserKey(): string {
  const raw = (typeof window !== 'undefined' && localStorage.getItem('cs_logged_in_user')) || '';
  return raw.trim() ? raw.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
}

interface UseFlowchartPracticeStateParams {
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
