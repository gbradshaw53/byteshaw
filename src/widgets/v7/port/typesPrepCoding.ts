/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PrepDifficulty = 'easy' | 'medium' | 'hard';
export type PrepAccent = 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose';

/** One coding prep question: a task description (Markdown), optional
 * starter code, and the mark scheme/rubric the AI marks against — same
 * shape family as AssessmentTextQuestion in typesAssessment.ts, but for a
 * student's own typed code rather than a written answer. */
export interface PrepCodingQuestion {
  id: string;
  /** Short heading shown above the task, e.g. "Times tables". */
  title?: string;
  /** The task itself — Markdown (headings, lists, **bold**, `code`, ``` blocks). */
  prompt: string;
  starterCode?: string;
  markScheme?: string;
  maxMarks: number;
  difficulty?: PrepDifficulty;
  /** A nudge students can choose to reveal (Markdown). */
  hint?: string;
  /** One working solution — never sent for marking, shown only if the settings allow. */
  modelAnswer?: string;
}

export interface PrepCodingSettings {
  /** AI gives an instant suggested mark + feedback (default on). Off = the
   * teacher marks everything in Review Submissions. */
  aiMarking?: boolean;
  /** Show each question's hint button (default on). */
  showHints?: boolean;
  /** When students may see the model answer (default never). */
  revealModelAnswer?: 'never' | 'after_submit' | 'after_full_marks';
  /** Colour theme for the student view (default cyan). */
  accent?: PrepAccent;
}

export interface PrepCodingData {
  title: string;
  /** Shown above the questions — Markdown. */
  instructions?: string;
  questions: PrepCodingQuestion[];
  settings?: PrepCodingSettings;
}
