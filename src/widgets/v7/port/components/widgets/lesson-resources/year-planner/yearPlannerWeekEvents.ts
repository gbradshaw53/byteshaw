/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Event-badge matching and continuous-week-numbering helpers — split out of
// yearPlannerDateUtils.ts (which had grown past 500 lines) to keep that
// file to core calendar/date math only. These are about which events show
// on a given week and how weeks are numbered/labelled across terms, not
// date computation itself.

import { SectionConfig } from '../../../../types';
import { getSchoolCalendarData } from './yearPlannerDateUtils';

/**
 * A single event/break's own date (from a plain "YYYY-MM-DD" string, as
 * stored on a school event/half-term) as a compact "Mon 30/01" — weekday
 * + numeric DD/MM — for sitting right next to an event's title, where a
 * week's own w/c date only proves the event falls somewhere in that 7-day
 * span, not which specific day or day of the week.
 */
export function formatEventDateShort(isoDateStr: string): string {
  if (!isoDateStr) return '';
  const parts = isoDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => Number.isNaN(n))) return '';
  const [year, month, day] = parts;
  const d = new Date(year, month - 1, day);
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'short' });
  return `${weekday} ${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;
}

export interface EventsForWeekResult {
  isHoliday: boolean;
  isHalfTerm: boolean;
  isInset: boolean;
  isExam: boolean;
  eventTitles: string[];
  /** Same events as eventTitles, paired with each one's own actual date —
   * a week's badge only proves the event falls somewhere in that 7-day
   * span, not which day, and a short one-off (an exeat, an INSET day) can
   * land anywhere in the week, not necessarily on its Monday. */
  eventEntries: { title: string; date: string }[];
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

const YEAR_GROUP_FAMILIES: { familyId: string; aliases: string[] }[] = [
  {
    familyId: 'lower-4th',
    aliases: ['l4', 'liv', 'lower 4th', 'lower 4', 'lower iv', 'lower fourth', 'year 8', 'y8']
  },
  {
    familyId: 'upper-4th',
    aliases: ['u4', 'uiv', 'upper 4th', 'upper 4', 'upper iv', 'upper fourth', 'year 9', 'y9']
  },
  {
    familyId: 'remove',
    aliases: ['remove', 'removes', 'year 7', 'y7', 'lower school']
  },
  {
    familyId: 'lower-5th',
    aliases: ['l5', 'lv', 'lower 5th', 'lower 5', 'lower v', 'lower fifth', 'year 10', 'y10']
  },
  {
    familyId: 'upper-5th',
    aliases: ['u5', 'uv', 'upper 5th', 'upper 5', 'upper v', 'upper fifth', 'year 11', 'y11', 'gcse']
  },
  {
    familyId: 'lower-6th',
    aliases: ['l6', 'lvi', 'lower 6th', 'lower 6', 'lower vi', 'lower sixth', 'year 12', 'y12', 'sixth form']
  },
  {
    familyId: 'upper-6th',
    aliases: ['u6', 'uvi', 'upper 6th', 'upper 6', 'upper vi', 'upper sixth', 'year 13', 'y13', 'ucas', 'sixth form']
  }
];

export function findYearGroupFamily(str: string): string | null {
  if (!str) return null;
  const sLower = str.toLowerCase().trim();
  for (const family of YEAR_GROUP_FAMILIES) {
    for (const alias of family.aliases) {
      const regex = new RegExp(`\\b${alias.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
      if (regex.test(sLower) || sLower === alias) {
        return family.familyId;
      }
    }
  }
  return null;
}

export function isEventRelevantToYearGroup(
  eventYearGroups: string[] | undefined,
  eventTitle: string,
  targetYearGroup?: string
): boolean {
  if (!targetYearGroup) return true;

  const targetLower = targetYearGroup.toLowerCase().trim();
  if (targetLower === 'all' || targetLower === 'all-years' || targetLower === 'whole school') return true;

  const targetFamily = findYearGroupFamily(targetYearGroup);

  // 1. Explicit yearGroups array check
  if (eventYearGroups && eventYearGroups.length > 0) {
    if (eventYearGroups.includes('all') || eventYearGroups.includes('all-years') || eventYearGroups.includes('whole school')) return true;

    const matchesExplicit = eventYearGroups.some(yg => {
      const yLower = yg.toLowerCase().trim();
      if (yLower === 'all' || yLower === 'all-years' || yLower === 'whole school') return true;
      if (yLower === targetLower) return true;
      const ygFamily = findYearGroupFamily(yg);
      if (targetFamily && ygFamily && targetFamily === ygFamily) return true;
      return targetLower.includes(yLower) || yLower.includes(targetLower);
    });

    if (matchesExplicit) return true;
    return false;
  }

  // 2. Title-based check: find any year group families mentioned in the title
  const titleLower = eventTitle.toLowerCase().trim();
  const mentionedFamilies = new Set<string>();

  for (const family of YEAR_GROUP_FAMILIES) {
    for (const alias of family.aliases) {
      const regex = new RegExp(`\\b${alias.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
      if (regex.test(titleLower)) {
        mentionedFamilies.add(family.familyId);
      }
    }
  }

  if (mentionedFamilies.size > 0) {
    if (!targetFamily) {
      return Array.from(mentionedFamilies).some(famId => targetLower.includes(famId));
    }
    return mentionedFamilies.has(targetFamily);
  }

  return true;
}

export function getEventsForWeek(
  termId: string,
  weekIndex: number,
  weekCommencingDateStr: string,
  yearPlannerData?: any,
  sections?: SectionConfig[],
  allowedCategories?: Set<string> | string[],
  currentYearGroup?: string
): EventsForWeekResult {
  const { schoolHalfTerms } = getSchoolCalendarData(sections);
  const customEvents = yearPlannerData?.schoolEvents || [];

  const allowedSet = allowedCategories ? new Set(Array.from(allowedCategories).map(c => c.toLowerCase())) : null;

  const allEvents = [
    ...schoolHalfTerms.map(ht => ({
      date: ht.startDate,
      endDate: ht.endDate,
      title: ht.title,
      category: ht.type || 'holiday',
      yearGroups: ht.yearGroups
    })),
    ...customEvents.map((e: any) => ({
      date: e.date,
      endDate: e.date,
      title: e.title,
      category: e.category || 'other',
      yearGroups: e.yearGroups
    }))
  ]
    .filter(evt => !allowedSet || allowedSet.has((evt.category || '').toLowerCase()))
    .filter(evt => isEventRelevantToYearGroup(evt.yearGroups, evt.title, currentYearGroup));

  const parseDate = (dStr: string) => {
    if (!dStr) return null;
    const parts = dStr.split('-').map(Number);
    if (parts.length === 3) return new Date(parts[0], parts[1] - 1, parts[2]);
    return new Date(dStr);
  };

  const weekStart = parseDate(weekCommencingDateStr);
  if (!weekStart) {
    return { isHoliday: false, isHalfTerm: false, isInset: false, isExam: false, eventTitles: [], eventEntries: [], badgeBg: '#ffffff', badgeText: '#0f172a', badgeBorder: '#e2e8f0' };
  }

  const weekEnd = new Date(weekStart.getTime());
  weekEnd.setDate(weekEnd.getDate() + 6);

  const matchingTitles: string[] = [];
  const matchingEntries: { title: string; date: string }[] = [];
  let isHoliday = false;
  let isHalfTerm = false;
  let isInset = false;
  let isExam = false;

  allEvents.forEach(evt => {
    const eStart = parseDate(evt.date);
    const eEnd = parseDate(evt.endDate || evt.date);
    if (!eStart) return;

    if ((eStart >= weekStart && eStart <= weekEnd) || (eEnd >= weekStart && eEnd <= weekEnd) || (eStart <= weekStart && eEnd >= weekEnd)) {
      matchingTitles.push(evt.title);
      matchingEntries.push({ title: evt.title, date: evt.date });
      const cat = (evt.category || '').toLowerCase();
      const tit = evt.title.toLowerCase();

      if (cat.includes('half') || cat.includes('holiday') || cat.includes('exeat') || tit.includes('half term') || tit.includes('holiday') || tit.includes('break') || tit.includes('exeat')) {
        isHoliday = true;
        if (tit.includes('half term')) isHalfTerm = true;
      }
      if (cat.includes('inset') || tit.includes('inset')) isInset = true;
      if (cat.includes('exam') || tit.includes('exam') || tit.includes('assessment')) isExam = true;
    }
  });

  const uniqueTitles = Array.from(new Set(matchingTitles));
  // Same de-dup as uniqueTitles (first occurrence's date wins for a
  // repeated title) so eventEntries lines up 1:1 with it.
  const seenTitles = new Set<string>();
  const uniqueEntries = matchingEntries.filter(e => {
    if (seenTitles.has(e.title)) return false;
    seenTitles.add(e.title);
    return true;
  });

  let badgeBg = '#f1f5f9';
  let badgeText = '#334155';
  let badgeBorder = '#cbd5e1';

  if (isInset) {
    badgeBg = '#fef3c7';
    badgeText = '#92400e';
    badgeBorder = '#fde68a';
  } else if (isHalfTerm || isHoliday) {
    badgeBg = '#e0f2fe';
    badgeText = '#075985';
    badgeBorder = '#7dd3fc';
  } else if (isExam) {
    badgeBg = '#ffe4e6';
    badgeText = '#9f1239';
    badgeBorder = '#fecdd3';
  } else if (uniqueTitles.length > 0) {
    badgeBg = '#f3e8ff';
    badgeText = '#5b21b6';
    badgeBorder = '#d8b4fe';
  }

  return { isHoliday, isHalfTerm, isInset, isExam, eventTitles: uniqueTitles, eventEntries: uniqueEntries, badgeBg, badgeText, badgeBorder };
}

/**
 * Calculates continuous week numbers across terms (e.g. Week 1 to Week 39)
 */
export function getContinuousWeekNumber(
  terms: { weeks: any[] }[],
  termIndex: number,
  weekIndexInTerm: number
): number {
  if (!terms || terms.length === 0) return weekIndexInTerm + 1;
  let count = 0;
  for (let i = 0; i < termIndex && i < terms.length; i++) {
    count += (terms[i]?.weeks?.length || 0);
  }
  return count + weekIndexInTerm + 1;
}

/**
 * Gets range of continuous week numbers for a term (e.g. "Weeks 1–14")
 */
export function getTermContinuousWeekRange(
  terms: { weeks: any[] }[],
  termIndex: number
): { startWeek: number; endWeek: number; label: string } {
  if (!terms || !terms[termIndex] || !terms[termIndex].weeks || terms[termIndex].weeks.length === 0) {
    return { startWeek: 0, endWeek: 0, label: '' };
  }
  const startWeek = getContinuousWeekNumber(terms, termIndex, 0);
  const endWeek = getContinuousWeekNumber(terms, termIndex, terms[termIndex].weeks.length - 1);
  return {
    startWeek,
    endWeek,
    label: startWeek === endWeek ? `Week ${startWeek}` : `Weeks ${startWeek}–${endWeek}`
  };
}
