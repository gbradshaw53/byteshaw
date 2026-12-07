/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../typesAssessment';
import { REAL_PAST_PAPER_QUESTIONS } from './edexcelRealPastPapers';

// Roughly spec order (component 1 topic order) for topics REAL_PAST_PAPER_QUESTIONS
// actually uses — an unrecognised topic still gets included, just sorted
// alphabetically after these, so a future addition to the question bank
// can never silently vanish from the picker the way a hardcoded list did.
const TOPIC_SORT_ORDER = [
  'Computational Thinking, Algorithms & Programming',
  'Data Representation, Types & Compression',
  'Data Representation & Types',
  'Computers, Hardware & Systems Architecture',
  'Logic Gates & Boolean Logic',
  'Networks & Network Security',
  'Cybersecurity & Data Privacy',
];

// 'Autumn' sittings fall later in the calendar year than 'Summer' ones, so
// within a year Autumn sorts after Summer (most-recent-first overall).
const SEASON_WEIGHT: Record<string, number> = { Autumn: 1, Summer: 0 };

function compareYearLabelsDesc(a: string, b: string): number {
  const [seasonA, yearA] = a.split(' ');
  const [seasonB, yearB] = b.split(' ');
  if (yearA !== yearB) return Number(yearB) - Number(yearA);
  return (SEASON_WEIGHT[seasonB] ?? 0) - (SEASON_WEIGHT[seasonA] ?? 0);
}

// These two lists drive every Topic/Year <select> and quick-pick chip in
// the "Real Question Bank" picker (PastExamsWidget.tsx) — deriving them
// from the actual question data, instead of hand-maintaining a separate
// literal list, is what stops the picker from silently offering a
// combination that is guaranteed to return zero questions (as happened
// when the bank's own topic/year labels drifted from a stale hardcoded
// list here).
export const EDEXCEL_PAPER1_TOPICS: string[] = Array.from(
  new Set(REAL_PAST_PAPER_QUESTIONS.map((q) => q.topic).filter((t): t is string => !!t))
).sort((a, b) => {
  const ia = TOPIC_SORT_ORDER.indexOf(a);
  const ib = TOPIC_SORT_ORDER.indexOf(b);
  if (ia !== -1 && ib !== -1) return ia - ib;
  if (ia !== -1) return -1;
  if (ib !== -1) return 1;
  return a.localeCompare(b);
});

export const EDEXCEL_PAPER1_PAST_PAPER_YEARS: string[] = Array.from(
  new Set(REAL_PAST_PAPER_QUESTIONS.map((q) => q.year).filter((y): y is string => !!y))
).sort(compareYearLabelsDesc);

export const EDEXCEL_PAPER1_QUESTIONS: PastExamQuestion[] = REAL_PAST_PAPER_QUESTIONS;
