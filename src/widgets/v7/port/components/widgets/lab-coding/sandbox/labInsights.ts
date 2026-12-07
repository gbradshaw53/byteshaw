/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ExerciseSet } from '../../../../types';
import type { LabLog } from './labPassLog';

/**
 * Coding Lab progress: units (exercise sets), completion, pace, and - for
 * staff only - how a student compares with classmates of similar MidYIS.
 * The Lab has no timetable, so "where they should be" is measured against
 * peers with a similar MidYIS score rather than a calendar.
 */

export interface LabStudent {
  studentId: string;
  name: string;
  completedIds: string[];
  /** exerciseId -> ms first completed (only for completions since this was recorded). */
  times: Record<string, number>;
  /** Last progress save (ms), 0 if never. */
  lastActive: number;
  midyis: number | null;
  /** Roster photo, if the school has one. */
  photoUrl?: string;
  /** How each exercise was done (since this was recorded). */
  log?: LabLog;
}

export interface LabUnit { id: string; title: string; done: number; total: number; complete: boolean; completedAt?: number }

export function labUnits(sets: ExerciseSet[], s: Pick<LabStudent, 'completedIds' | 'times'>): LabUnit[] {
  const done = new Set(s.completedIds);
  return sets.filter((set) => (set.exercises || []).length).map((set) => {
    const ex = set.exercises || [];
    const d = ex.filter((e) => done.has(e.id));
    const complete = d.length === ex.length;
    const ts = d.map((e) => s.times[e.id]).filter(Boolean) as number[];
    return { id: set.id, title: set.title, done: d.length, total: ex.length, complete, completedAt: complete && ts.length === d.length ? Math.max(...ts) : undefined };
  });
}

export const pctDone = (sets: ExerciseSet[], s: Pick<LabStudent, 'completedIds'>) => {
  const all = sets.flatMap((x) => (x.exercises || []).map((e) => e.id));
  if (!all.length) return 0;
  const done = new Set(s.completedIds);
  return (all.filter((id) => done.has(id)).length / all.length) * 100;
};

const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export type LabExpectation = 'above' | 'in-line' | 'below' | 'too-early' | 'no-data';

/**
 * STAFF ONLY. Expected progress = the median of classmates with a similar
 * MidYIS (within 7 points, widening to 12 if fewer than 3 such peers).
 * 15+ percentage points either side counts as above/below.
 */
export function labVsMidyis(student: LabStudent, group: LabStudent[], sets: ExerciseSet[]): { verdict: LabExpectation; label: string; actual: number; expected: number | null; explain: string } {
  const actual = pctDone(sets, student);
  if (student.midyis === null) return { verdict: 'no-data', label: 'No MidYIS', actual, expected: null, explain: 'No MidYIS score on their record. Add one in the Markbook to compare.' };
  const others = group.filter((g) => g.studentId !== student.studentId && g.midyis !== null);
  let range = 7;
  let peers = others.filter((g) => Math.abs(g.midyis! - student.midyis!) <= range);
  if (peers.length < 3) { range = 12; peers = others.filter((g) => Math.abs(g.midyis! - student.midyis!) <= range); }
  if (peers.length < 3) return { verdict: 'no-data', label: 'Too few to compare', actual, expected: null, explain: `MidYIS ${student.midyis}: fewer than 3 classmates in this group have a similar MidYIS score, so there's nothing fair to compare with.` };
  const expected = median(peers.map((p) => pctDone(sets, p)));
  if (expected < 5 && actual < 5) return { verdict: 'too-early', label: 'Too early', actual, expected, explain: `MidYIS ${student.midyis}. Neither they nor similar classmates have done much yet.` };
  const diff = actual - expected;
  const verdict: LabExpectation = diff >= 15 ? 'above' : diff <= -15 ? 'below' : 'in-line';
  return {
    verdict, actual, expected,
    label: verdict === 'above' ? 'Above expected' : verdict === 'below' ? 'Below expected' : 'In line',
    explain: `MidYIS ${student.midyis}. ${peers.length} classmates with a similar score (${student.midyis - range}–${student.midyis + range}) have done a median of ${Math.round(expected)}% of the Lab; this student has done ${Math.round(actual)}%. A rough guide from this group, not a CEM prediction.`,
  };
}

/** One of: ahead / on track / behind, against the group's median (no ability data; safe to show anyone). */
export function labPace(student: LabStudent, group: LabStudent[], sets: ExerciseSet[]): 'ahead' | 'on-track' | 'behind' | 'not-started' {
  const mine = pctDone(sets, student);
  if (!student.completedIds.length) return 'not-started';
  const mid = median(group.map((g) => pctDone(sets, g)));
  return mine >= mid + 15 ? 'ahead' : mine <= mid - 15 ? 'behind' : 'on-track';
}
