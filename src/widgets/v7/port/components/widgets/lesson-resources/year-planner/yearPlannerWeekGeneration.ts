/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { YearPlannerWeek, SectionConfig } from '../../../../types';
import { calculateTermWeeksFromCalendar } from './yearPlannerDateUtils';

/**
 * Blank weeks stop wherever a teacher last clicked "+ Add Week" — nothing
 * otherwise prompts them toward the term's real length, so a term half
 * filled in (e.g. stopping right at the half-term break) looks identical to
 * a genuinely short term everywhere that reads `weeks.length` (the Matrix
 * view, printing, "What Now?"), silently dropping every week after
 * whatever point data entry stopped.
 *
 * Returns the blank week entries needed to top a term up to the teaching
 * week count calculateTermWeeksFromCalendar derives from the school's own
 * configured term start/end dates (School Settings > School Calendar) — the
 * same figure already shown as a label in the editor — rather than
 * requiring a teacher to notice the shortfall and add each missing week by
 * hand. Returns an empty array if the term is already at or past that
 * count (never trims existing weeks).
 */
export function computeMissingWeeks(
  currentTerm: { id: string; weeks: YearPlannerWeek[] },
  plannerData: any,
  sections: SectionConfig[]
): YearPlannerWeek[] {
  const { teachingWeeks } = calculateTermWeeksFromCalendar(currentTerm.id, plannerData, sections);
  const existingCount = currentTerm.weeks.length;
  const missingCount = teachingWeeks - existingCount;
  if (missingCount <= 0) return [];

  let nextWeekNumber = existingCount > 0 ? Math.max(...currentTerm.weeks.map((w: any) => w.weekNumber)) + 1 : 1;
  const newWeeks: YearPlannerWeek[] = [];
  for (let i = 0; i < missingCount; i++) {
    newWeeks.push({
      id: `yw-${Date.now()}-${i}`,
      weekNumber: nextWeekNumber,
      title: `Week ${nextWeekNumber}: New Topic`,
      topic: 'Core Curriculum',
      objectives: 'Enter learning objectives here...',
      activities: 'Enter lesson activities here...',
      assessment: ''
    });
    nextWeekNumber++;
  }
  return newWeeks;
}
