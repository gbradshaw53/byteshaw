import React, { useState, useEffect, useRef } from 'react';
import { CurriculumBlock, Exercise } from '../../../../types';
import { apiFetch } from '../../../../utils/api';
import {
  stripPythonComments,
  stripJsComments,
  findPythonInputs,
  findJsInputs
} from './sandboxUtils';
import { executeSandboxCode } from './executeSandboxCode';
import { getErrorMessage } from '../../../../utils/errors';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../../utils/safeStorage';
import { isStaffRole } from '../../../../utils/userRoles';
import { saveWidgetProgress, fetchWidgetProgress } from '../../../../utils/widgetProgressSync';
import { saveAssessmentScore } from '../../../../utils/assessmentScoreTracking';
import { markWidgetGenuinelyComplete } from '../../../../utils/markWidgetComplete';
import { appAlert } from '../../../../utils/appDialog';
import { usePassLog } from './labPassLog';

interface UseSandboxProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
  userRole?: string;
  sectionId?: string;
}

export function useSandbox({
  block,
  isTeacherMode,
  onUpdateBlock,
  onStudentScoreChange,
  userRole,
  sectionId,
}: UseSandboxProps) {
  // Both roles start on the dashboard (the "Select a Learning Topic"
  // opening page) rather than jumping straight into the first topic's
  // first exercise — teacher mode used to default here instead, so
  // opening the Lab as a teacher skipped straight past the topic overview
  // every time.
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [completedExerciseIds, setCompletedExerciseIds] = useState<string[]>(() => {
    try {
      const loggedInUser = localStorage.getItem('cs_logged_in_user') || '';
      const userKey = loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
      const saved = localStorage.getItem(`sandbox-completed-${block.id}-${userKey}`) || localStorage.getItem(`sandbox-completed-${block.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [sandboxCode, setSandboxCode] = useState(block.sandboxData?.initialCode || '');
  const [sandboxOutput, setSandboxOutput] = useState('');
  const [sandboxPassed, setSandboxPassed] = useState<boolean | null>(null);
  const [validationResults, setValidationResults] = useState<{ outputPassed: boolean; codePassed: boolean } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [pendingInputs, setPendingInputs] = useState<{ prompt: string; value: string }[] | null>(null);
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const passLog = usePassLog(block.id, userRole);
  useEffect(() => { if (showSolution) passLog.reveal(); }, [showSolution]); // eslint-disable-line react-hooks/exhaustive-deps
  const [activeTab, setActiveTab] = useState<'instructions' | 'guide'>(() => {
    const initialSet = block.sandboxData?.exerciseSets?.[0];
    const initialEx = initialSet?.exercises?.[0];
    return initialEx?.guideContent ? 'guide' : 'instructions';
  });
  const [isTheoryZoomed, setIsTheoryZoomed] = useState<boolean>(false);
  const [isByteOpen, setIsByteOpen] = useState<boolean>(false);

  // Ask Byte's chat lives in useByteChat.ts (used by SandboxByteDrawer).

  // Bumped exactly once per fresh, just-now "Run" that passes — not when
  // sandboxPassed is merely restored by navigating back to an
  // already-solved step (see the effect below) — so SandboxBlock can fire
  // its confetti/"Well done" celebration only on a genuine new solve.
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);
  const triggerCelebration = () => {
    setCelebrationTrigger(t => t + 1);
  };

  // Persistence triggers
  useEffect(() => {
    try {
      const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
      const userKey = loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
      if (completedExerciseIds.length > 0) {
        safeLocalStorageSet(`sandbox-completed-${block.id}-${userKey}`, JSON.stringify(completedExerciseIds));
      }
    } catch (err) {
      console.error(err);
    }
  }, [completedExerciseIds, block.id]);

  // Total exercise count across every set — the denominator for both the
  // server-side combined mark below and the teacher-facing progress review
  // (SandboxProgressReviewModal.tsx). Falls back to 1 for the legacy
  // single-exercise mode (no exerciseSets at all), matching executeCode's
  // own `exerciseKey = selectedExerciseId || block.id` convention — that
  // mode only ever has one "exercise" to complete: the block itself.
  const totalExerciseCount = block.sandboxData?.exerciseSets?.reduce((sum, s) => sum + (s.exercises?.length || 0), 0) || 1;

  // Previously completedExerciseIds lived ONLY in this browser's
  // localStorage — a teacher had no way to see a student's per-exercise
  // progress at all, and nothing about it ever reached Markbook. Pulls in
  // whatever's already recorded server-side (from another device, or this
  // one before a cache clear) and unions it into local state — a UNION,
  // not a "pick newer" comparison like Flowchart Practice's canvas backup,
  // because completion only ever grows: merging in a stale server copy can
  // never wrongly erase a locally-completed exercise, only add ones this
  // device doesn't know about yet.
  useEffect(() => {
    if (isStaffRole(userRole)) return;
    let active = true;
    fetchWidgetProgress(block.id).then((remote) => {
      if (!active) return;
      const remoteIds = Array.isArray(remote.data) ? (remote.data as string[]) : [];
      if (remoteIds.length === 0) return;
      setCompletedExerciseIds((prev) => Array.from(new Set([...prev, ...remoteIds])));
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id, userRole]);

  // Backs completedExerciseIds up to the server on every genuine change
  // (including the very first exercise), and feeds the same combined
  // "N of M exercises completed" mark into Markbook every other Lab-type
  // widget in this app already reports (Block Coding Basics, Robot Space
  // Jump, CPU Walkthrough) — this Lab previously only ever awarded XP,
  // with no persisted score a teacher's Markbook could show or a
  // "Laboratory Activity" source (MarkbookLabActivitySourceEditor.tsx)
  // could pick up at all. Deliberately skips the very first run (mount,
  // before any real completion) so opening the widget doesn't spam a
  // 0-of-N save every single time.
  // When each exercise was first completed, for the teacher's progress
  // window (dates, pace). Stored as its own progress record
  // ("<blockId>__times": { exerciseId: ms }) so the existing completed-ids
  // record and everything that reads it stay exactly as they were. Only
  // stamped on a real pass - ids merged in from another device keep the
  // time that device recorded (or none, for completions before this).
  const timesKey = `${block.id}__times`;
  const stampCompletion = (exerciseId: string) => {
    if (isStaffRole(userRole)) return;
    const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
    const userKey = loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
    const localKey = `sandbox-times-${block.id}-${userKey}`;
    let times: Record<string, number> = {};
    try { times = JSON.parse(localStorage.getItem(localKey) || '{}') || {}; } catch { /* start fresh */ }
    if (times[exerciseId]) return;
    times[exerciseId] = Date.now();
    safeLocalStorageSet(localKey, JSON.stringify(times));
    // Merge with the server copy first so another device's times aren't lost.
    fetchWidgetProgress(timesKey).then((remote) => {
      const merged: Record<string, number> = { ...(remote.data && typeof remote.data === 'object' ? remote.data as Record<string, number> : {}) };
      for (const [id, at] of Object.entries(times)) merged[id] = merged[id] ? Math.min(merged[id], at) : at;
      safeLocalStorageSet(localKey, JSON.stringify(merged));
      saveWidgetProgress(timesKey, merged, Date.now());
    }).catch(() => saveWidgetProgress(timesKey, times, Date.now()));
  };

  const isFirstRenderRef = useRef(true);
  useEffect(() => {
    if (isFirstRenderRef.current) { isFirstRenderRef.current = false; return; }
    if (isStaffRole(userRole) || completedExerciseIds.length === 0) return;
    saveWidgetProgress(block.id, completedExerciseIds, Date.now());
    saveAssessmentScore({
      blockId: block.id,
      blockTitle: block.sandboxData?.title || block.title || 'Coding Lab',
      blockType: 'assessment',
      sectionId,
      earned: completedExerciseIds.length,
      max: totalExerciseCount,
      markComplete: completedExerciseIds.length >= totalExerciseCount,
    });
    if (completedExerciseIds.length >= totalExerciseCount) {
      markWidgetGenuinelyComplete(block, sectionId, userRole);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completedExerciseIds]);

  useEffect(() => {
    if (selectedExerciseId) {
      setSandboxPassed(completedExerciseIds.includes(selectedExerciseId) ? true : null);
    }
  }, [selectedExerciseId, selectedSetId]);

  useEffect(() => {
    if (sandboxPassed === true && selectedExerciseId) {
      if (!completedExerciseIds.includes(selectedExerciseId)) {
        setCompletedExerciseIds(prev => [...prev, selectedExerciseId]);
      }
    }
  }, [sandboxPassed, selectedExerciseId]);

  // Return to the dashboard whenever a *different* Lab widget is switched
  // into (block.id changed) — same reasoning as the initializer above:
  // land on "Select a Learning Topic", not whichever topic happened to be
  // first, for either role.
  useEffect(() => {
    setSelectedSetId(null);
    setSelectedExerciseId(null);
    setSandboxOutput('');
    setSandboxPassed(null);
    setShowHint(false);
  }, [block.id, isTeacherMode]);

  useEffect(() => {
    setShowHint(false);
    setFailedAttempts(0);
    setShowSolution(false);
    passLog.open(selectedExerciseId);

    const currentSet = block.sandboxData?.exerciseSets?.find(s => s.id === selectedSetId);
    const currentEx = currentSet?.exercises?.find(e => e.id === selectedExerciseId);
    if (currentEx?.guideContent) {
      setActiveTab('guide');
    } else {
      setActiveTab('instructions');
    }
  }, [selectedExerciseId, selectedSetId, block.sandboxData?.exerciseSets]);

  useEffect(() => {
    if (block.sandboxData?.exerciseSets) {
      const selectedSet = block.sandboxData.exerciseSets.find(s => s.id === selectedSetId);
      const selectedExercise = selectedSet?.exercises.find(e => e.id === selectedExerciseId);
      if (selectedExercise) {
        setSandboxCode(selectedExercise.initialCode);
        setSandboxOutput('');
        setSandboxPassed(null);
      }
    } else if (block.sandboxData) {
      setSandboxCode(block.sandboxData.initialCode || '');
    }
  }, [selectedSetId, selectedExerciseId, block.sandboxData?.exerciseSets, block.sandboxData?.initialCode]);

  const selectedSet = block.sandboxData?.exerciseSets?.find(s => s.id === selectedSetId);
  const selectedExercise: Exercise = (selectedSet?.exercises?.find(e => e.id === selectedExerciseId) as Exercise) || {
    id: 'fallback',
    title: 'Custom Editor',
    instructions: block.content || 'Write and run your code live below!',
    initialCode: block.sandboxData?.initialCode || '',
    expectedOutput: block.sandboxData?.expectedOutput || '',
    expectedCode: block.sandboxData?.expectedCode || '',
    solution: block.sandboxData?.solution || '',
    hint: block.sandboxData?.hint || '',
    guideContent: block.sandboxData?.guideContent || '',
    guideIcon: block.sandboxData?.guideIcon || 'BookOpen',
    guideImages: block.sandboxData?.guideImages || [],
  };
  const selectedExerciseIndex = selectedSet?.exercises?.findIndex((e) => e.id === selectedExerciseId) ?? 0;

  const handleUploadJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Parsed result is not a valid JSON object.');
        }
        if (!parsed.sandboxData) {
          throw new Error('Uploaded JSON is missing "sandboxData" property.');
        }

        const updatedBlock = {
          ...block,
          ...parsed,
          id: block.id,
          type: block.type,
        };

        onUpdateBlock(updatedBlock);

        const firstSet = updatedBlock.sandboxData?.exerciseSets?.[0];
        if (firstSet) {
          setSelectedSetId(firstSet.id);
          const firstEx = firstSet.exercises?.[0];
          if (firstEx) {
            setSelectedExerciseId(firstEx.id);
            setSandboxCode(firstEx.initialCode || updatedBlock.sandboxData.initialCode || '');
          } else {
            setSelectedExerciseId(null);
            setSandboxCode(updatedBlock.sandboxData.initialCode || '');
          }
        } else {
          setSelectedSetId(null);
          setSelectedExerciseId(null);
          setSandboxCode(updatedBlock.sandboxData.initialCode || '');
        }

        setSandboxOutput('');
        setSandboxPassed(null);
        setValidationResults(null);

        void appAlert('Curriculum Block successfully uploaded and updated!');
      } catch (err) {
        console.error(err);
        void appAlert(`Failed to parse and upload JSON config: ${getErrorMessage(err) || 'Unknown error'}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadJSON = () => {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(block, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      const fileName = `${(block.title || 'playground').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-curriculum-block.json`;
      downloadAnchor.setAttribute('download', fileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.error('Failed to download JSON', err);
      void appAlert('Could not download JSON. Please try again.');
    }
  };

  // Re-running an already-solved exercise (clicking Run again on code that
  // already passed) used to award XP again on every click — completedExerciseIds
  // already exists to track genuine per-exercise completion (it's what the
  // "restored, don't re-celebrate" effect above and below key off), it just
  // was never consulted before onStudentScoreChange fired. Falls back to
  // block.id as the key for a sandbox with no exercise sets at all (the
  // legacy single-exercise mode), which the existing completedExerciseIds
  // effect (keyed only on selectedExerciseId) never covered either.
  const executeCode = async (inputValues: string[]) => {
    const exerciseKey = selectedExerciseId || block.id;
    const alreadyCompleted = completedExerciseIds.includes(exerciseKey);
    passLog.run();
    // Only a real attempt (changed from the starter code) counts towards Reveal Solution.
    const tried = !!sandboxCode.trim() && sandboxCode.trim() !== (selectedExercise.initialCode || '').trim();
    await executeSandboxCode({
      block,
      sandboxCode,
      selectedSetId,
      selectedExerciseId,
      inputValues,
      setSandboxOutput,
      setSandboxPassed,
      setValidationResults,
      setFailedAttempts: tried ? setFailedAttempts : () => {},
      onStudentScoreChange: alreadyCompleted ? () => {} : (points) => {
        onStudentScoreChange(points);
        setCompletedExerciseIds(prev => (prev.includes(exerciseKey) ? prev : [...prev, exerciseKey]));
        stampCompletion(exerciseKey);
        passLog.pass(exerciseKey, sandboxCode);
      },
      onSolved: triggerCelebration,
    });
  };

  const handleRunCode = async () => {
    if (!block.sandboxData) return;
    const lang = block.sandboxData.language;

    if (lang === 'html') {
      const initialCode = selectedExercise.initialCode || block.sandboxData.initialCode || '';
      const tried = !!sandboxCode.trim() && sandboxCode.trim() !== initialCode.trim();
      if (!tried) {
        setSandboxOutput("Write some code of your own before running it — there's nothing to check yet!");
        setSandboxPassed(false);
        return;
      }
      setSandboxOutput('HTML rendering updated in simulated browser.');
      setSandboxPassed(true);
      const exerciseKey = selectedExerciseId || block.id;
      if (!completedExerciseIds.includes(exerciseKey)) {
        onStudentScoreChange(15);
        setCompletedExerciseIds(prev => (prev.includes(exerciseKey) ? prev : [...prev, exerciseKey]));
        stampCompletion(exerciseKey);
        passLog.pass(exerciseKey, sandboxCode);
      }
      triggerCelebration();
      return;
    }

    let prompts: string[] = [];
    if (lang === 'python') {
      const cleanCode = stripPythonComments(sandboxCode);
      prompts = findPythonInputs(cleanCode);
    } else if (lang === 'javascript') {
      const cleanCode = stripJsComments(sandboxCode);
      prompts = findJsInputs(cleanCode);
    }

    if (prompts.length > 0) {
      setPendingInputs(prompts.map(p => ({ prompt: p, value: '' })));
    } else {
      await executeCode([]);
    }
  };

  return {
    selectedSetId,
    setSelectedSetId,
    selectedExerciseId,
    setSelectedExerciseId,
    completedExerciseIds,
    setCompletedExerciseIds,
    sandboxCode,
    setSandboxCode,
    sandboxOutput,
    setSandboxOutput,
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
  };
}
