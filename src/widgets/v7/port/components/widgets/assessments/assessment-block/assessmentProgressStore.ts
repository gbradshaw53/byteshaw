/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { safeLocalStorageGet } from '../../../../utils/safeStorage';

/* Split out of useAssessmentState.ts: what a pupil's progress looks like and where it is kept in the browser. */
// The subset of state that represents a student's actual progress on an
// assessment (answers, what's been checked/graded, and scores) — as
// opposed to pure UI state (which tab is open, a mid-drag selection) that
// isn't meaningful to restore. Persisted per student login + block, so an
// assessment a student has completed stays showing as completed for that
// same login — reloading the page, navigating away and back, or logging
// out and back in previously reset every answer/grade back to blank,
// which looked like "my completed assessment un-completed itself".
export interface PersistedAssessmentProgress {
  assessmentMcqAnswers: Record<string, number>;
  assessmentMcqChecked: Record<string, boolean>;
  assessmentTextAnswers: Record<string, string>;
  assessmentTextChecked: Record<string, boolean>;
  assessmentTextGrades: Record<string, { score: number; feedback: string; loading: boolean }>;
  assessmentYtAnswers: Record<string, string>;
  assessmentYtChecked: Record<string, boolean>;
  assessmentYtGrades: Record<string, { score: number; feedback: string; loading: boolean }>;
  assessmentDdAssignments: Record<string, string>;
  assessmentDdChecked: boolean;
  assessmentDdScore: { correct: number; total: number } | null;
  assessmentMatchPairs: Record<string, string>;
  assessmentMatchChecked: boolean;
  assessmentMatchScore: { correct: number; total: number } | null;
  assessmentCompletedSections: string[];
  /** This device's clock reading at save time — compared against the
   * server backup on load so whichever copy is actually newer wins. See
   * BlockCodingLearnTab.tsx's identical field for the full reasoning. */
  savedAt?: number;
}

export const BLANK_PROGRESS: PersistedAssessmentProgress = {
  assessmentMcqAnswers: {},
  assessmentMcqChecked: {},
  assessmentTextAnswers: {},
  assessmentTextChecked: {},
  assessmentTextGrades: {},
  assessmentYtAnswers: {},
  assessmentYtChecked: {},
  assessmentYtGrades: {},
  assessmentDdAssignments: {},
  assessmentDdChecked: false,
  assessmentDdScore: null,
  assessmentMatchPairs: {},
  assessmentMatchChecked: false,
  assessmentMatchScore: null,
  assessmentCompletedSections: [],
};

function getLoggedInUserKey(): string {
  const loggedInUser = typeof window !== 'undefined' ? (safeLocalStorageGet('cs_logged_in_user') || '') : '';
  return loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
}

export function getProgressStorageKey(blockId: string): string {
  return `cs_assessment_progress_${getLoggedInUserKey()}_${blockId}`;
}

// Kept as its own tiny storage entry rather than folded into
// PersistedAssessmentProgress above — it's a UI-view flag ("show the
// locked/finished state"), not answer data, and this way finishing/
// resetting an attempt doesn't need to thread through that object's
// existing load/persist effects at all.
export function getFinishedStorageKey(blockId: string): string {
  return `cs_assessment_finished_${getLoggedInUserKey()}_${blockId}`;
}

export function loadProgress(blockId: string): PersistedAssessmentProgress {
  try {
    const saved = safeLocalStorageGet(getProgressStorageKey(blockId));
    if (!saved) return { ...BLANK_PROGRESS };
    const parsed = JSON.parse(saved);
    return { ...BLANK_PROGRESS, ...parsed };
  } catch {
    return { ...BLANK_PROGRESS };
  }
}

