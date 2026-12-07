/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WeeklyPlannerTerm, WeeklyPlannerWeek } from '../../../../types';

/**
 * A Weekly Planner week only carries a termId, never a date of its own —
 * its real calendar date comes from whichever term it's in, IF that term
 * was created from (or synced to) School Settings' own term dates (see
 * weeklyPlannerTermSync.ts). Given that, a week's date is just
 * term.startDate + 7 days for every OTHER week already in that same term
 * ahead of it, in the planner's own week order — the simplest version of
 * the "w/c" convention the Year Planner uses, deliberately without that
 * widget's half-term-skip logic: a Weekly Planner's weeks are whatever a
 * teacher has actually added, in whatever order, not a fixed generated
 * sequence, so there's no reliable "week index" to apply a break offset
 * to. A teacher who leaves a week out for half-term already gets the
 * right date on the following week for free, since it's just counting
 * actual weeks-in-this-term that precede it.
 *
 * Returns undefined (not a guess) whenever there's nothing real to base a
 * date on — no term, or a term with no startDate — so every caller can
 * just skip showing a date rather than show a wrong one.
 */
export function getWeeklyPlannerWeekDate(
  week: WeeklyPlannerWeek,
  allWeeks: WeeklyPlannerWeek[],
  terms: WeeklyPlannerTerm[] | undefined
): string | undefined {
  if (!week.termId || !terms) return undefined;
  const term = terms.find(t => t.id === week.termId);
  if (!term?.startDate) return undefined;

  const weeksInTerm = allWeeks.filter(w => w.termId === week.termId);
  const indexInTerm = weeksInTerm.findIndex(w => w.id === week.id);
  if (indexInTerm < 0) return undefined;

  const parts = term.startDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return undefined;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + indexInTerm * 7);

  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
