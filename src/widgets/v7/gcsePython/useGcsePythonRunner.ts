import { useEffect, useMemo, useRef, useState } from 'react';
import { safeLocalStorageSet } from './gcsePythonUtils';
import { Exercise, ExamQuestion, Milestone, Submission } from './curriculumData';
import { useGcsePythonExecution } from '../python/useGcsePythonExecution';
import { useGcsePythonExamGrading } from './useGcsePythonExamGrading';
import { appConfirm } from '../shims';

interface UseGcsePythonRunnerParams {
  instanceId: string;
  loggedInUser: string;
  activeMilestoneId: string;
  activeItemId: string;
  activeTaskTab: 'lesson' | 'exercise' | 'challenge' | 'exam';
  currentUnit: Milestone | undefined;
  activeItem: Exercise | ExamQuestion | null;
  submissions: Submission[];
  setSubmissions: (subs: Submission[]) => void;
  completedIds: string[];
  setCompletedIds: (ids: string[]) => void;
  saveDraft: (val: string) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

/**
 * Owns the whole GCSE Python "run code" experience: virtual in-memory text
 * files and the current code draft, plus wiring together the Skulpt
 * execution engine (useGcsePythonExecution) and AI exam grading
 * (useGcsePythonExamGrading). Split out of GcsePythonLearningWidget.tsx
 * purely to keep that file under the 500-line limit.
 */
export function useGcsePythonRunner({
  instanceId,
  loggedInUser,
  activeMilestoneId,
  activeItemId,
  activeTaskTab,
  currentUnit,
  activeItem,
  submissions,
  setSubmissions,
  completedIds,
  setCompletedIds,
  saveDraft,
  showToast,
}: UseGcsePythonRunnerParams) {
  const getSavedItemCode = (uId: string, iId: string, fallback: string = '') => {
    try {
      const draftKey1 = `gcse_draft_${instanceId}_${loggedInUser}_${uId}_${iId}`;
      const draft1 = localStorage.getItem(draftKey1);
      if (draft1 !== null && draft1 !== undefined) return draft1;

      const draftKey2 = `gcse_draft_${instanceId}_${loggedInUser}_${iId}`;
      const draft2 = localStorage.getItem(draftKey2);
      if (draft2 !== null && draft2 !== undefined) return draft2;
    } catch {}

    const match = submissions.find(s => s.studentEmail === loggedInUser && s.itemId === iId);
    if (match && typeof match.code === 'string') {
      return match.code;
    }
    return fallback;
  };

  const [codeContent, setCodeContent] = useState<string>(() => {
    return getSavedItemCode(activeMilestoneId, activeItemId, '');
  });

  useEffect(() => {
    if (!activeItem) return;
    const restored = getSavedItemCode(activeMilestoneId, activeItemId, activeItem.initialCode || '');
    setCodeContent(restored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeItemId, activeMilestoneId, loggedInUser, instanceId]);

  // Virtual in-memory text files for Python file handling
  const isFileHandlingMilestone = Boolean(
    activeMilestoneId === 'u8' ||
    activeMilestoneId.toLowerCase().includes('file') ||
    (currentUnit?.files && Object.keys(currentUnit.files).length > 0) ||
    (activeItem?.files && Object.keys(activeItem.files).length > 0)
  );

  const defaultVirtualFiles = useMemo<Record<string, string>>(() => {
    const unitFiles = currentUnit?.files || {};
    const itemFiles = activeItem?.files || {};
    const merged = { ...unitFiles, ...itemFiles };
    if (Object.keys(merged).length > 0) {
      return merged;
    }
    if (activeMilestoneId === 'u8' || activeMilestoneId.toLowerCase().includes('file')) {
      return {
        'scores.txt': 'Alice,85\nBob,92\nCharlie,78\nDaisy,95\nEthan,88\n',
        'data.txt': '10,20,30,40,50\n60,70,80,90,100\n',
      };
    }
    return {};
  }, [currentUnit?.files, activeItem?.files, activeMilestoneId]);

  const sanitizeFiles = (filesObj: any, forFileMilestone: boolean): Record<string, string> => {
    if (!filesObj || typeof filesObj !== 'object' || Array.isArray(filesObj)) return {};
    const res: Record<string, string> = {};
    for (const [k, v] of Object.entries(filesObj)) {
      if (typeof v !== 'string') continue;
      if (k === 'notes.txt' && v.includes('Python file handling demo notes')) continue;
      if (!forFileMilestone && (k === 'scores.txt' || k === 'data.txt' || k === 'notes.txt')) continue;
      res[k] = v;
    }
    return res;
  };

  const [virtualFiles, setVirtualFiles] = useState<Record<string, string>>(() => {
    const userKey = `gcse_python_files_${instanceId}_${loggedInUser}_${activeMilestoneId}`;
    const local = localStorage.getItem(userKey);
    if (local) {
      try {
        const parsed = JSON.parse(local);
        const cleaned = sanitizeFiles(parsed, isFileHandlingMilestone);
        if (Object.keys(cleaned).length > 0) return cleaned;
      } catch {}
    }
    return defaultVirtualFiles;
  });

  const virtualFilesRef = useRef<Record<string, string>>(virtualFiles);

  // Clear legacy mock file keys from older versions
  useEffect(() => {
    try {
      const legacyKeys = [
        `gcse_python_files_${instanceId}_${loggedInUser}`,
        `gcse_python_files_${instanceId}`,
        'gcse_python_files'
      ];
      legacyKeys.forEach(k => localStorage.removeItem(k));
    } catch {}
  }, [instanceId, loggedInUser]);

  useEffect(() => {
    const userKey = `gcse_python_files_${instanceId}_${loggedInUser}_${activeMilestoneId}`;
    const local = localStorage.getItem(userKey);
    if (local) {
      try {
        const parsed = JSON.parse(local);
        const cleaned = sanitizeFiles(parsed, isFileHandlingMilestone);
        if (Object.keys(cleaned).length > 0) {
          setVirtualFiles(cleaned);
          return;
        }
      } catch {}
    }
    setVirtualFiles(defaultVirtualFiles);
  }, [loggedInUser, instanceId, activeMilestoneId, isFileHandlingMilestone, defaultVirtualFiles]);

  useEffect(() => {
    virtualFilesRef.current = virtualFiles;
    const userKey = `gcse_python_files_${instanceId}_${loggedInUser}_${activeMilestoneId}`;
    safeLocalStorageSet(userKey, JSON.stringify(virtualFiles));
  }, [virtualFiles, instanceId, loggedInUser, activeMilestoneId]);

  const {
    terminalOutput,
    setTerminalOutput,
    isRunning,
    errorLine,
    setErrorLine,
    inputsToUse,
    setInputsToUse,
    inputsToUseRef,
    isWaitingForInput,
    isWaitingForInputRef,
    currentTypedInput,
    setCurrentTypedInput,
    handleInputSubmit,
    runPythonScript,
    handleRunClick,
  } = useGcsePythonExecution({
    instanceId,
    activeItemId,
    activeMilestoneId,
    codeContent,
    virtualFilesRef,
    saveDraft,
  });

  const { isGrading, gradingResult, setGradingResult, handleExamGrading } = useGcsePythonExamGrading({
    loggedInUser,
    activeMilestoneId,
    activeItemId,
    activeTaskTab,
    currentUnit,
    activeItem,
    codeContent,
    submissions,
    setSubmissions,
    completedIds,
    setCompletedIds,
    showToast,
  });

  // Reset grading result whenever the active item changes (mirrors the
  // execution hook's own terminal/errorLine reset on the same trigger).
  const prevItemForGradingRef = useRef<string>(activeItemId);
  useEffect(() => {
    if (prevItemForGradingRef.current !== activeItemId) {
      prevItemForGradingRef.current = activeItemId;
      setGradingResult(null);
    }
  }, [activeItemId, setGradingResult]);

  const handleResetExercise = async () => {
    if (!activeItem) return;
    const confirmReset = (await appConfirm(`Reset "${activeItem.title}" back to the starting code template? Any unsaved edits will be cleared.`));
    if (!confirmReset) return;

    const initial = activeItem.initialCode || '';
    setCodeContent(initial);
    saveDraft(initial);

    try {
      const draftKey1 = `gcse_draft_${instanceId}_${loggedInUser}_${activeMilestoneId}_${activeItemId}`;
      localStorage.removeItem(draftKey1);
      const draftKey2 = `gcse_draft_${instanceId}_${loggedInUser}_${activeItemId}`;
      localStorage.removeItem(draftKey2);
      sessionStorage.removeItem(`gcse_py_terminal_${instanceId}_${activeItemId}`);
    } catch {}

    setTerminalOutput('');
    setErrorLine(null);
    setGradingResult(null);
    showToast('Exercise reset to starter code template.', 'info');
  };

  return {
    codeContent,
    setCodeContent,
    terminalOutput,
    setTerminalOutput,
    isRunning,
    isGrading,
    gradingResult,
    errorLine,
    setErrorLine,
    virtualFiles,
    setVirtualFiles,
    inputsToUse,
    setInputsToUse,
    inputsToUseRef,
    isWaitingForInput,
    isWaitingForInputRef,
    currentTypedInput,
    setCurrentTypedInput,
    handleInputSubmit,
    runPythonScript,
    handleRunClick,
    handleResetExercise,
    handleExamGrading,
  };
}
