// Split out of yearPlannerDateUtils.ts (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SectionConfig } from '../../../../types';
import { getSchoolCalendarData, getWeekCommencingDateObj, getWeekCommencingDate } from './yearPlannerDateUtils';


/**
 * Formats a break's real School Settings dates for display, e.g. "26–30 Oct"
 * or "29 Oct – 2 Nov" when it spans a month boundary. Used on the half-term
 * separator banners so they always show the actual configured dates rather
 * than leaving it to the reader to infer them from the surrounding weeks'
 * "w/c" labels (which are teaching-week dates, not the break's own dates).
 */
export function formatBreakDateRange(startIso: string, endIso: string): string {
  const parseDate = (dStr: string) => {
    const parts = (dStr || '').split('-').map(Number);
    if (parts.length === 3) return new Date(parts[0], parts[1] - 1, parts[2]);
    return null;
  };
  const start = parseDate(startIso);
  const end = parseDate(endIso);
  if (!start) return '';
  const dayMonth = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  if (!end || end.getTime() === start.getTime()) return dayMonth(start);
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()}–${dayMonth(end)}`;
  }
  return `${dayMonth(start)} – ${dayMonth(end)}`;
}

/** Parses getWeekCommencingDate's own output format ("19 Oct 2026") back
 * into a Date — kept in one place next to the function that produces that
 * exact string, rather than re-implementing the format elsewhere. */
export function parseWeekCommencingDisplayDate(s: string): Date | null {
  // Keyed by the abbreviation's first 3 letters, matched case-insensitively —
  // toLocaleDateString('en-GB', {month:'short'}) renders September as the
  // 4-letter "Sept" (not "Sep") under this runtime's ICU data, and other
  // Node/browser ICU builds could plausibly differ for other months too. A
  // strict 3-letter-only match silently failed to parse any "Sept" date,
  // which made every September week invisible to findCurrentWeekForDate —
  // it would skip straight to whatever October (or later) week happened to
  // parse first and treat THAT as the current week, regardless of how far
  // in the past the real current week actually was.
  const months: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  const m = (s || '').match(/^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})$/);
  if (!m) return null;
  const month = months[m[2].slice(0, 3).toLowerCase()];
  if (month === undefined) return null;
  return new Date(parseInt(m[3], 10), month, parseInt(m[1], 10));
}

/**
 * Which term (by array position — 0/1/2, matching School Settings'
 * Autumn/Spring/Summer order the same way buildYearPlannerMap's term ids
 * do) a date actually falls in, straight off School Settings' own
 * start/end dates — deliberately independent of whether that term has any
 * Year Planner weeks built out yet. A date inside a gap between terms
 * (half-term/holiday, or before the first term starts) lands on whichever
 * term starts next — an August summer holiday should point at the
 * upcoming Autumn term, not linger on the just-finished Summer one — and a
 * date after the last configured term's end falls back to that last term.
 */
export function findCurrentTermIndexForDate(targetDateIso: string, sections?: SectionConfig[]): number {
  const { schoolTermDates } = getSchoolCalendarData(sections);
  const targetMs = new Date(targetDateIso).getTime();
  if (isNaN(targetMs) || schoolTermDates.length === 0) return 0;

  let containing = -1;
  schoolTermDates.forEach((t, idx) => {
    if (!t.startDate || !t.endDate) return;
    const start = new Date(t.startDate).getTime();
    const end = new Date(t.endDate).getTime();
    if (targetMs >= start && targetMs <= end) containing = idx;
  });
  if (containing !== -1) return containing;

  let closestFutureIdx = -1;
  let closestFutureStart = Infinity;
  let latestPastIdx = -1;
  let latestPastEnd = -Infinity;
  schoolTermDates.forEach((t, idx) => {
    if (t.startDate) {
      const start = new Date(t.startDate).getTime();
      if (start > targetMs && start < closestFutureStart) { closestFutureStart = start; closestFutureIdx = idx; }
    }
    if (t.endDate) {
      const end = new Date(t.endDate).getTime();
      if (end < targetMs && end > latestPastEnd) { latestPastEnd = end; latestPastIdx = idx; }
    }
  });
  if (closestFutureIdx !== -1) return closestFutureIdx;
  if (latestPastIdx !== -1) return latestPastIdx;
  return 0;
}

/**
 * Finds which term + week a given date falls into — the "which topic are
 * we on" lookup the "What Now?" widget needs to turn "today" (or any date
 * a teacher picks) into a specific week/topic in a Year Planner, and what
 * the term selector defaults to on open. The TERM is resolved first via
 * findCurrentTermIndexForDate above (School Settings' real calendar dates),
 * then the WEEK within that term is whichever has the latest commencing
 * date still on/before the target date — falling back to that term's first
 * week if none qualify (e.g. the term just started and nothing's been
 * built out in it yet, which previously meant it could never be picked at
 * all, and a school starting a fresh Autumn term defaulted to whichever
 * OLDER term still had weeks in it — typically the previous Summer).
 */
export function findCurrentWeekForDate(
  terms: { id: string; weeks: any[] }[],
  targetDateIso: string,
  plannerData?: any,
  sections?: SectionConfig[]
): { termIndex: number; weekIndex: number; weekStartMs: number; daysSinceWeekStart: number } | null {
  if (!terms || terms.length === 0) return null;
  const targetDate = new Date(targetDateIso);
  if (isNaN(targetDate.getTime())) return null;
  const targetMs = targetDate.getTime();

  const termIndex = Math.min(findCurrentTermIndexForDate(targetDateIso, sections), terms.length - 1);
  const term = terms[termIndex];

  let best: { weekIndex: number; ms: number } | null = null;
  let earliest: { weekIndex: number; ms: number } | null = null;
  (term?.weeks || []).forEach((_w: any, weekIndex: number) => {
    const displayDate = getWeekCommencingDate(term.id, weekIndex, plannerData, sections);
    const d = parseWeekCommencingDisplayDate(displayDate);
    if (!d) return;
    const ms = d.getTime();
    if (!earliest || ms < earliest.ms) earliest = { weekIndex, ms };
    if (ms <= targetMs && (!best || ms > best.ms)) {
      best = { weekIndex, ms };
    }
  });

  // This term has no weeks built out at all — still land on it (that's the
  // whole fix), just at its own nominal week 0 start date rather than a
  // real populated week.
  const result = best || earliest || { weekIndex: 0, ms: getWeekCommencingDateObj(term?.id || '', 0, plannerData, sections).getTime() };
  return {
    termIndex,
    weekIndex: result.weekIndex,
    weekStartMs: result.ms,
    daysSinceWeekStart: Math.round((targetMs - result.ms) / 86400000),
  };
}
