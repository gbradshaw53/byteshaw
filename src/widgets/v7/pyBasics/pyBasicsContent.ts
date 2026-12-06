/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PY_BASICS_WEEK1 } from './pyBasicsWeek1';
import { PY_BASICS_WEEK2 } from './pyBasicsWeek2';
import { PY_BASICS_WEEK3 } from './pyBasicsWeek3';
import { PY_BASICS_WEEK4 } from './pyBasicsWeek4';

/** 'extension' is a distinct, harder tier above 'bonus' — for students who
    finish EVERYTHING else (core exercises AND the regular bonus tasks)
    and need real stretch, not just "optional for anyone with time left".
    Several deliberately reach beyond this unit's own taught content
    (recursion, dictionaries, basic algorithms) so the brightest students
    meet genuinely new ideas, not just harder versions of what's already
    been taught. */
export type PyBasicsItemType = 'lesson' | 'exercise' | 'bonus' | 'extension';

export interface PyBasicsItem {
  id: string;
  title: string;
  type: PyBasicsItemType;
  /** Short, plain-language instructions — written for a Year 8 student
      meeting Python for the first time, not a GCSE exam-register brief. */
  instructions: string;
  initialCode: string;
  hints: string[];
  /** Loose grounding for the AI correctness check (server/aiRoutes/
      aiPyBasicsRoutes.ts) — NOT matched as an exact substring, just given
      to the model as "roughly what this should involve". Empty for a
      'lesson' item (read-and-run, no pass/fail). */
  expectedOutputContains: string[];
  /** Stars this item is worth once passed (lessons are worth 0 — they're
      just completed/read). */
  stars: number;
}

export interface PyBasicsWeek {
  id: string;
  weekNumber: number;
  title: string;
  theme: string;
  badgeId: string;
  badgeName: string;
  badgeEmoji: string;
  items: PyBasicsItem[];
}

/**
 * Four lessons (75 minutes each), one per week, for a mixed-ability Year 8
 * group whose predicted GCSE grades are mainly 6-9 — a genuinely able,
 * fast-moving cohort, not a class that needs a whole lesson to get through
 * two print() statements. Each week therefore carries a full lesson's
 * worth of graduated exercises (not two) PLUS several extension/bonus
 * tasks of increasing difficulty, so even the fastest students have real
 * stretch material rather than finishing in ten minutes with nothing left
 * to do. The whole unit moves at real pace through the same spine the
 * platform's actual GCSE Year 10 course covers (variables/IO/arithmetic ->
 * selection -> iteration -> lists -> functions — see DEFAULT_TIME_PLAN in
 * src/components/gcse-python/curriculumData.ts), reaching functions and
 * lists by the end rather than stalling on basic loops.
 */
export const PY_BASICS_WEEKS: PyBasicsWeek[] = [PY_BASICS_WEEK1, PY_BASICS_WEEK2, PY_BASICS_WEEK3, PY_BASICS_WEEK4];

export const ALL_BADGE_IDS = [...PY_BASICS_WEEKS.map((w) => w.badgeId), 'badge_all_bonus', 'badge_all_extension', 'badge_complete'];

export function findItem(itemId: string): { week: PyBasicsWeek; item: PyBasicsItem } | null {
  for (const week of PY_BASICS_WEEKS) {
    const item = week.items.find((i) => i.id === itemId);
    if (item) return { week, item };
  }
  return null;
}

export const TOTAL_POSSIBLE_STARS = PY_BASICS_WEEKS.reduce(
  (sum, w) => sum + w.items.reduce((s, i) => s + i.stars, 0),
  0
);

/** True once a saved code draft looks like a genuine attempt at an item —
 *  not empty, and not just the untouched starter template. Shared by the
 *  teacher panel's "items attempted" count and the server's backfill
 *  route (server/routes/pyBasicsRoutes.ts), so a pupil's saved work counts
 *  as "attempted" the same way in both places. */
export function looksLikeGenuineAttempt(code: string | undefined | null, initialCode: string | undefined | null): boolean {
  const trimmed = (code || '').trim();
  if (trimmed.length < 15) return false;
  if (trimmed === (initialCode || '').trim()) return false;
  const codeLines = trimmed.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  return codeLines.length > 0;
}
