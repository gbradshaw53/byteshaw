/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';

export interface PrepCodingResult {
  marks: number;
  max: number;
  feedback: string;
  /** Handed in with AI marking off: waiting for the teacher's mark. */
  pending?: boolean;
}

interface PersistedPrepCodingProgress {
  /** questionId -> the student's own current code for it. */
  studentCode: Record<string, string>;
  /** questionId -> the AI's mark/feedback, once submitted. */
  results: Record<string, PrepCodingResult>;
}

const BLANK: PersistedPrepCodingProgress = { studentCode: {}, results: {} };

// Same per-student, per-block localStorage pattern as useAssessmentState.ts
// (see getProgressStorageKey there) — kept here rather than imported since
// Assessment Lab's persisted shape is specific to its own 5 question types.
function getLoggedInUserKey(): string {
  const loggedInUser = typeof window !== 'undefined' ? (safeLocalStorageGet('cs_logged_in_user') || '') : '';
  return loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
}

function storageKey(blockId: string): string {
  return `cs_prep_coding_progress_${getLoggedInUserKey()}_${blockId}`;
}

/** Forgets this browser's saved answers for a widget (teacher "Reset preview"). */
export function clearPrepProgress(blockId: string): void {
  try { localStorage.removeItem(storageKey(blockId)); } catch { /* storage unavailable */ }
}

function loadProgress(blockId: string): PersistedPrepCodingProgress {
  try {
    const saved = safeLocalStorageGet(storageKey(blockId));
    if (!saved) return { ...BLANK };
    const parsed = JSON.parse(saved);
    return { studentCode: parsed.studentCode || {}, results: parsed.results || {} };
  } catch {
    return { ...BLANK };
  }
}

/** A student's own typed code per question, and the AI's mark/feedback
 * once submitted — kept in this browser (same scope as most other coding
 * widgets' own work, e.g. OO Class Designer), not synced across devices.
 * The mark itself is still safely recorded server-side regardless (see
 * usePrepCodingGrading.ts), so losing this local copy only costs the
 * student's in-progress typing, never an already-earned mark. */
export function usePrepCodingState(block: CurriculumBlock) {
  const [progress, setProgress] = useState<PersistedPrepCodingProgress>(() => loadProgress(block.id));

  useEffect(() => {
    safeLocalStorageSet(storageKey(block.id), JSON.stringify(progress));
  }, [progress, block.id]);

  const setStudentCode = (questionId: string, code: string) => {
    setProgress((prev) => ({ ...prev, studentCode: { ...prev.studentCode, [questionId]: code } }));
  };

  const setResult = (questionId: string, result: PrepCodingResult) => {
    setProgress((prev) => ({ ...prev, results: { ...prev.results, [questionId]: result } }));
  };

  /** Clears this browser's answers (the teacher's "Reset preview"). */
  const resetAll = () => setProgress({ studentCode: {}, results: {} });

  /** Unlocks questions a teacher has unsubmitted (their code is kept to edit). */
  const clearResults = (questionIds: string[]) => {
    if (questionIds.length === 0) return;
    setProgress((prev) => {
      const results = { ...prev.results };
      questionIds.forEach((id) => { delete results[id]; });
      return { ...prev, results };
    });
  };

  return { progress, setStudentCode, setResult, resetAll, clearResults };
}
