/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PY_BASICS_WEEKS } from './pyBasicsContent';
import type { PyBasicsProgress } from './pyBasicsApi';

/**
 * Python Basics progress in units (one unit = one week's lesson), pace
 * against the course (a unit a week), and - for staff only - how that
 * compares with what you'd expect from the pupil's MidYIS score.
 *
 * A unit is "complete" when its lesson and core exercises are passed;
 * bonus and extension tasks are stretch on top. The MidYIS expectation is
 * a rough, transparent rule of thumb (higher score -> more of the stretch
 * tasks expected), not a CEM prediction - it says how it was worked out.
 */

const DAY = 86400000;
const WEEK = 7 * DAY;
const isCore = (t: string) => t === 'lesson' || t === 'exercise';

export interface UnitProgress {
  id: string; number: number; title: string; badgeEmoji: string;
  coreDone: number; coreTotal: number; extraDone: number; extraTotal: number;
  complete: boolean; completedAt?: string; startedAt?: string;
}

export function unitProgress(p?: PyBasicsProgress | null): UnitProgress[] {
  const done = new Set(p?.completedItemIds || []);
  const at = p?.completedAt || {};
  return PY_BASICS_WEEKS.map((w) => {
    const core = w.items.filter((i) => isCore(i.type));
    const extra = w.items.filter((i) => !isCore(i.type));
    const coreDone = core.filter((i) => done.has(i.id)).length;
    const stamps = w.items.filter((i) => done.has(i.id) && at[i.id]).map((i) => at[i.id]).sort();
    const complete = core.length > 0 && coreDone === core.length;
    return {
      id: w.id, number: w.weekNumber, title: w.title, badgeEmoji: w.badgeEmoji,
      coreDone, coreTotal: core.length,
      extraDone: extra.filter((i) => done.has(i.id)).length, extraTotal: extra.length,
      complete,
      completedAt: complete ? core.map((i) => at[i.id]).filter(Boolean).sort().pop() : undefined,
      startedAt: stamps[0],
    };
  });
}

/** Earliest pass time in the list (ISO), i.e. when the course started for them / the class. */
export function firstActivity(list: (PyBasicsProgress | undefined | null)[]): string | undefined {
  return list.flatMap((p) => Object.values(p?.completedAt || {})).filter(Boolean).sort()[0];
}

/** Which unit the course has reached by now: one a week from the start. */
export function unitsDue(startIso: string | undefined, now = Date.now()): number {
  if (!startIso) return 1;
  const weeks = Math.floor((now - new Date(startIso).getTime()) / WEEK) + 1;
  return Math.max(1, Math.min(PY_BASICS_WEEKS.length, weeks));
}

export type Pace = 'ahead' | 'on-pace' | 'behind' | 'not-started';

/** Pace for anyone (shown to pupils too): no ability data involved. */
export function pace(units: UnitProgress[], due: number): { pace: Pace; completed: number; due: number; message: string } {
  const completed = units.filter((u) => u.complete).length;
  const anything = units.some((u) => u.coreDone + u.extraDone > 0);
  if (!anything) return { pace: 'not-started', completed, due, message: 'Start Unit 1 to get going!' };
  if (completed >= due) {
    return { pace: 'ahead', completed, due, message: completed >= units.length ? 'You’ve finished every unit. Amazing! Try the bonus and extension tasks.' : `You’re ahead: ${completed} unit${completed === 1 ? '' : 's'} done, and the course is on Unit ${due}.` };
  }
  if (completed >= due - 1) return { pace: 'on-pace', completed, due, message: `You’re on track. The course is on Unit ${due}, so finish it this week.` };
  const behindBy = due - 1 - completed;
  return { pace: 'behind', completed, due, message: `The course is on Unit ${due}. You have ${behindBy} unit${behindBy === 1 ? '' : 's'} to catch up on, so start with Unit ${completed + 1}.` };
}

export type MidyisBand = { name: string; coreRate: number; extraRate: number };
export function midyisBand(score: number): MidyisBand {
  if (score >= 115) return { name: 'well above average', coreRate: 1, extraRate: 0.6 };
  if (score >= 100) return { name: 'above average', coreRate: 1, extraRate: 0.35 };
  if (score >= 85) return { name: 'average', coreRate: 1, extraRate: 0.1 };
  return { name: 'below average', coreRate: 0.8, extraRate: 0 };
}

export type Expectation = 'above' | 'in-line' | 'below' | 'no-data';

/** STAFF ONLY: progress against what their MidYIS score suggests by now. */
export function vsMidyis(units: UnitProgress[], due: number, midyis: number | null | undefined): {
  verdict: Expectation; label: string; expected: number; actual: number; explain: string;
} {
  const actual = units.reduce((a, u) => a + u.coreDone + u.extraDone, 0);
  if (typeof midyis !== 'number' || !Number.isFinite(midyis)) {
    return { verdict: 'no-data', label: 'No MidYIS', expected: 0, actual, explain: 'No MidYIS score on their record. Add one in the Markbook to compare.' };
  }
  const band = midyisBand(midyis);
  // Units before this week's should be done; this week's unit is still in
  // progress, so only half of it is expected yet (matches pace()).
  const expected = Math.max(1, Math.round(units.slice(0, due).reduce((a, u, i) => {
    const share = i < due - 1 ? 1 : 0.5;
    return a + share * (band.coreRate * u.coreTotal + band.extraRate * u.extraTotal);
  }, 0)));
  const ratio = actual / expected;
  const verdict: Expectation = ratio >= 1.15 ? 'above' : ratio >= 0.85 ? 'in-line' : 'below';
  const label = verdict === 'above' ? 'Above expected' : verdict === 'in-line' ? 'In line' : 'Below expected';
  const stretch = band.extraRate ? ` plus about ${Math.round(band.extraRate * 100)}% of the bonus/extension tasks` : '';
  const core = band.coreRate < 1 ? `about ${Math.round(band.coreRate * 100)}% of the core tasks` : 'all the core tasks';
  return {
    verdict, label, expected, actual,
    explain: `MidYIS ${midyis} (${band.name}). With the course on Unit ${due}, we'd expect ${core}${stretch} in ${due > 1 ? `Units 1–${due - 1}, and about half of Unit ${due}` : 'about half of Unit 1'}: about ${expected} tasks. Done: ${actual} (${Math.round(ratio * 100)}% of expected). A rough guide, not a CEM prediction.`,
  };
}
