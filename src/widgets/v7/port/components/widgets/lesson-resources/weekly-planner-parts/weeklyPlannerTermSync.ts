/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SectionConfig, WeeklyPlannerTerm } from '../../../../types';
import { getSchoolCalendarData } from '../year-planner/yearPlannerDateUtils';

/**
 * School Settings' own term dates (Autumn/Spring/Summer, or however a
 * school has actually named/split them), reshaped into WeeklyPlannerTerm
 * objects — same source and same id/title/startDate/endDate the Year
 * Planner export already uses, so a Weekly Planner's terms carry the
 * school's real term names and real start dates instead of a teacher
 * having to type "Term 1"/"Term 2" and getting no date to show for it.
 * Falls back to getSchoolCalendarData's own generic defaults when a
 * school hasn't configured Calendar Dates at all yet — same as every
 * other widget that reads this.
 */
export function getSchoolSettingsTerms(sections?: SectionConfig[]): WeeklyPlannerTerm[] {
  const { schoolTermDates } = getSchoolCalendarData(sections);
  return schoolTermDates.map(t => ({
    id: t.id,
    title: t.title,
    startDate: t.startDate,
    endDate: t.endDate,
  }));
}

/**
 * The next School Settings term not already present (by id) in a
 * planner's current term list — used by "Add Term" so it offers the
 * school's real next term before ever falling back to a generic
 * "Term N" placeholder.
 */
export function getNextUnusedSchoolSettingsTerm(
  currentTerms: WeeklyPlannerTerm[],
  sections?: SectionConfig[]
): WeeklyPlannerTerm | undefined {
  const schoolTerms = getSchoolSettingsTerms(sections);
  const usedIds = new Set(currentTerms.map(t => t.id));
  return schoolTerms.find(t => !usedIds.has(t.id));
}

/**
 * Roughly how many teaching weeks fall inside one term, from its own
 * startDate/endDate — deliberately NOT yearPlannerDateUtils'
 * calculateTermWeeksFromCalendar, which resolves a term by matching
 * "autumn"/"spring"/"summer" in its id/title and assumes exactly three
 * terms exist; a school's real Calendar Dates setup can have any number
 * of terms (e.g. six half-termly ones), which that matching would get
 * wrong. Used only to decide how many imported weeks land in this term
 * before moving to the next — a rough guide, not a scheduling promise —
 * so a missing/invalid date just falls back to 1 rather than blocking
 * the whole distribution.
 */
export function estimateTermWeekCount(term: WeeklyPlannerTerm): number {
  if (!term.startDate || !term.endDate) return 1;
  const parse = (d: string) => {
    const parts = d.split('-').map(Number);
    return parts.length === 3 && parts.every(n => !isNaN(n)) ? new Date(parts[0], parts[1] - 1, parts[2]) : null;
  };
  const start = parse(term.startDate);
  const end = parse(term.endDate);
  if (!start || !end || end <= start) return 1;
  return Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 7)));
}
