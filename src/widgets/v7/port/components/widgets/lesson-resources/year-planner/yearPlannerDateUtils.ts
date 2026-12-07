/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SectionConfig } from '../../../../types';
export { formatBreakDateRange, findCurrentTermIndexForDate, findCurrentWeekForDate } from './yearPlannerDateFind';

export interface SchoolCalendarTerm {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
}

export interface SchoolCalendarHalfTerm {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  type?: string;
  yearGroups?: string[];
}

/**
 * Extract term dates and half-term breaks configured in the Dashboard (under School Calendar).
 * Checks sections prop, local storage cache, and defaults.
 */
export function getSchoolCalendarData(sections?: SectionConfig[]) {
  let existingTerms: SchoolCalendarTerm[] | null = null;
  let existingHalfTerms: SchoolCalendarHalfTerm[] | null = null;

  try {
    const activeSchoolId = typeof localStorage !== 'undefined'
      ? localStorage.getItem('cs_school_id') || 'default-school'
      : 'default-school';
    const savedTerms = localStorage.getItem(`cs_school_calendar_terms_${activeSchoolId}`) || localStorage.getItem('cs_school_calendar_terms');
    if (savedTerms) existingTerms = JSON.parse(savedTerms);
    const savedHalf = localStorage.getItem(`cs_school_calendar_halfterms_${activeSchoolId}`) || localStorage.getItem('cs_school_calendar_halfterms');
    if (savedHalf) existingHalfTerms = JSON.parse(savedHalf);
  } catch {
    // Ignore storage warnings
  }

  if (!existingTerms || existingTerms.length === 0) {
    existingTerms = sections?.find(yg => yg.termDates && yg.termDates.length > 0)?.termDates || null;
  }

  if (!existingHalfTerms || existingHalfTerms.length === 0) {
    existingHalfTerms = sections?.find(yg => yg.halfTerms && yg.halfTerms.length > 0)?.halfTerms || null;
  }

  const schoolTermDates: SchoolCalendarTerm[] = (existingTerms && existingTerms.length > 0) ? existingTerms : [
    { id: 'term-1', title: 'Autumn Term 2026', startDate: '2026-09-02', endDate: '2026-12-18' },
    { id: 'term-2', title: 'Spring Term 2027', startDate: '2027-01-04', endDate: '2027-03-26' },
    { id: 'term-3', title: 'Summer Term 2027', startDate: '2027-04-12', endDate: '2027-07-23' },
  ];

  const schoolHalfTerms: SchoolCalendarHalfTerm[] = (existingHalfTerms && existingHalfTerms.length > 0) ? existingHalfTerms : [
    { id: 'ht-1', title: 'Autumn Half Term', startDate: '2026-10-26', endDate: '2026-10-30', type: 'half-term' },
    { id: 'ht-2', title: 'Christmas Holidays', startDate: '2026-12-21', endDate: '2027-01-01', type: 'holiday' },
    { id: 'ht-3', title: 'Spring Half Term', startDate: '2027-02-15', endDate: '2027-02-19', type: 'half-term' },
    { id: 'ht-4', title: 'Easter Holidays', startDate: '2027-03-29', endDate: '2027-04-09', type: 'holiday' },
    { id: 'ht-5', title: 'Summer Half Term', startDate: '2027-05-31', endDate: '2027-06-04', type: 'half-term' },
    { id: 'ht-6', title: 'INSET Training Day', startDate: '2026-09-01', endDate: '2026-09-01', type: 'inset' },
  ];

  const existingDateTypes = sections?.find(yg => yg.dateTypes && yg.dateTypes.length > 0)?.dateTypes;
  const dateTypes = (existingDateTypes && existingDateTypes.length > 0) ? existingDateTypes : [
    { id: 'half-term', name: 'Half Term Break', color: 'blue' },
    { id: 'holiday', name: 'Holiday', color: 'sky' },
    { id: 'inset', name: 'INSET Day', color: 'amber' },
    { id: 'exam', name: 'Exams / Assessment', color: 'rose' },
    { id: 'exeat', name: 'Exeat', color: 'purple' },
    { id: 'event', name: 'Key School Event', color: 'indigo' },
    { id: 'trip', name: 'School Trip', color: 'emerald' }
  ];

  return { schoolTermDates, schoolHalfTerms, dateTypes };
}

export interface HalfTermBreakInfo {
  diffWeeks: number;
  durationWeeks: number;
  /** The break's own real calendar dates (ISO yyyy-mm-dd), straight from
   * School Settings — NOT derived from diffWeeks/weekIndex maths, so a
   * caller displaying these can't be thrown off by how the surrounding
   * teaching weeks get labelled or offset. */
  startDate: string;
  endDate: string;
}

export function getHalfTermBreakInfo(termId: string, plannerData?: any, sections?: SectionConfig[]): HalfTermBreakInfo | null {
  const { schoolTermDates, schoolHalfTerms } = getSchoolCalendarData(sections);
  const normalizedTermId = (termId || '').toLowerCase();
  
  // Find term start date. School Settings (the Dashboard's School Calendar)
  // is authoritative whenever it has a real date configured for this term —
  // plannerData's own autumnStart/springStart/summerStart is consulted only
  // as a last-resort fallback for a term School Settings has no data for at
  // all. This used to be the other way around (plannerData first), which
  // meant a term-start value saved on the widget itself — set once, by hand
  // or by a since-fixed "Sync" button — froze permanently and silently
  // stopped tracking School Settings on every subsequent change there. That
  // drift is exactly what made half-term breaks (computed relative to this
  // term start) land on the wrong week despite School Settings being right.
  let termStartStr = schoolTermDates[0]?.startDate || plannerData?.autumnStart || '2026-09-01';
  if (normalizedTermId.includes('spring') || normalizedTermId.includes('term-2')) {
    termStartStr = schoolTermDates[1]?.startDate || plannerData?.springStart || '2027-01-04';
  } else if (normalizedTermId.includes('summer') || normalizedTermId.includes('term-3')) {
    termStartStr = schoolTermDates[2]?.startDate || plannerData?.summerStart || '2027-04-19';
  } else {
    termStartStr = schoolTermDates[0]?.startDate || plannerData?.autumnStart || '2026-09-01';
  }

  const parseDate = (dStr: string) => {
    if (!dStr) return null;
    const parts = dStr.split('-').map(Number);
    if (parts.length === 3) return new Date(parts[0], parts[1] - 1, parts[2]);
    return new Date(dStr);
  };

  const termStartDate = parseDate(termStartStr);
  if (!termStartDate) return null;

  // Adjust baseDate to Monday
  const dayOfWeek = termStartDate.getDay();
  if (dayOfWeek !== 1) {
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    termStartDate.setDate(termStartDate.getDate() + diffToMonday);
  }
  const termStartMs = termStartDate.getTime();
  const termEndLimitMs = termStartMs + (18 * 7 * 86400000); // Search within ~18 weeks

  // Find every half-term-type entry that falls within this term's date range,
  // earliest first. Previously this used Array.find(), which returns whichever
  // entry happens to come FIRST IN THE LIST — not the earliest by date — and
  // only ever looked at that one entry's own start/end. A half-term entered as
  // a single multi-week block (e.g. one entry spanning Mon–Fri the following
  // week) worked fine, but the same break entered as two separate back-to-back
  // entries (e.g. "Half Term Wk 1" + "Half Term Wk 2") would silently use only
  // whichever of the two the school happened to add first in the list, and
  // treat the break as one week long instead of two — shifting every week's
  // date, and everything matched against it (like an Exeat the following
  // Monday), one calendar week later than it should be.
  // Matching is lenient on TYPE (contains 'half') rather than requiring the
  // exact string 'half-term' — date types are editable per school (School
  // Settings > Calendar Dates), so a school that renamed/recreated theirs
  // (different casing, a regenerated id like 'half-term-break', etc.) would
  // otherwise silently fail this check entirely, and getHalfTermBreakInfo
  // would fall back to a hardcoded "assume the break lands right after week
  // 5" guess for every caller.
  //
  // The title-text fallback ("half term" appears anywhere in the title) is
  // ONLY used for an entry with no `type` set at all — it used to apply
  // regardless of type, which meant an Exeat weekend or INSET day titled
  // e.g. "Staff INSET (day before Half Term)" got swept in as if it WERE
  // the half-term break itself, since its title mentions "half term" even
  // though its type is 'exeat'/'inset'. That pulled the break's reported
  // start date onto that unrelated entry's date (often not even a Monday),
  // and the merge logic below then chained the real half-term entry onto
  // it as a "continuation", extending a single Friday INSET day into a
  // break that appeared to start days before it actually did.
  const isHalfTermType = (ht: SchoolCalendarHalfTerm) => {
    const type = (ht.type || '').toLowerCase().trim();
    if (type) return type.includes('half');
    return (ht.title || '').toLowerCase().includes('half term');
  };

  const candidates = schoolHalfTerms
    .filter(ht => {
      if (!isHalfTermType(ht)) return false;
      const htMs = parseDate(ht.startDate)?.getTime();
      if (!htMs) return false;
      return htMs > termStartMs && htMs < termEndLimitMs;
    })
    .sort((a, b) => (parseDate(a.startDate)?.getTime() || 0) - (parseDate(b.startDate)?.getTime() || 0));

  if (candidates.length === 0) return null;

  const firstHt = candidates[0];
  const htStart = parseDate(firstHt.startDate);
  if (!htStart) return null;

  // Adjust htStart to Monday
  const htDayOfWeek = htStart.getDay();
  if (htDayOfWeek !== 1) {
    const diffToMonday = htDayOfWeek === 0 ? -6 : 1 - htDayOfWeek;
    htStart.setDate(htStart.getDate() + diffToMonday);
  }

  // Merge in any LATER half-term-typed entries that continue the same break
  // (their start falls within a few days of where the break-so-far ends),
  // so a half-term split across multiple entries — e.g. "Half Term Wk1" +
  // "Half Term Wk2" — is still treated as one continuous break.
  //
  // This previously scanned ALL of schoolHalfTerms for ANY holiday/inset/
  // half-typed entry within the gap window, not just other isHalfTermType
  // entries — meant to catch a break recorded as separate Half Term +
  // Holiday entries. In practice a real single half-term entry already
  // carries its own full start/end span (e.g. one "Half Term" record dated
  // 26 Oct - 6 Nov), so that broader scan had nothing legitimate left to
  // do — except sweep in genuinely unrelated nearby events, like a Short
  // Exeat weekend just before half term or an INSET day just after, and
  // silently stretch the reported break to include them (e.g. reporting
  // "23 Oct - 8 Nov" for a break that's really "26 Oct - 6 Nov"). Back to
  // requiring isHalfTermType for a continuation too — only another entry
  // a school explicitly categorised the same way can extend the break.
  let htEnd = parseDate(firstHt.endDate || firstHt.startDate) || htStart;
  const continuations = candidates
    .slice(1)
    .map(ht => ({ start: parseDate(ht.startDate), end: parseDate(ht.endDate || ht.startDate) }))
    .filter((c): c is { start: Date; end: Date } => !!c.start && !!c.end)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  for (const c of continuations) {
    const gapDays = (c.start.getTime() - htEnd.getTime()) / 86400000;
    if (gapDays < 0 || gapDays > 4) continue; // not a continuation of this break
    if (c.end.getTime() > htEnd.getTime()) htEnd = c.end;
  }

  const diffWeeks = Math.floor((htStart.getTime() - termStartMs) / (7 * 86400000));
  const durationDays = (htEnd.getTime() - htStart.getTime()) / 86400000;
  const durationWeeks = Math.max(1, Math.ceil((durationDays + 1) / 7));

  const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return {
    diffWeeks: Math.max(1, diffWeeks),
    durationWeeks,
    // The break's real dates, straight from School Settings — firstHt.startDate
    // is used as-is (not the Monday-snapped htStart above) so this always
    // matches exactly what's configured in School Settings > School Calendar.
    startDate: firstHt.startDate,
    endDate: toIso(htEnd),
  };
}

/**
 * Shared date math behind getWeekCommencingDate/getWeekCommencingDateShort —
 * split out so both can format the same computed date differently instead
 * of duplicating this whole calculation.
 */
export function getWeekCommencingDateObj(
  termId: string,
  weekIndex: number,
  plannerData?: any,
  sections?: SectionConfig[]
): Date {
  const { schoolTermDates } = getSchoolCalendarData(sections);
  const normalizedTermId = (termId || '').toLowerCase();

  let targetTerm = schoolTermDates[0];
  if (normalizedTermId.includes('spring') || normalizedTermId.includes('term-2')) {
    targetTerm = schoolTermDates.find(t => t.id === 'term-2' || t.title.toLowerCase().includes('spring')) || schoolTermDates[1] || schoolTermDates[0];
  } else if (normalizedTermId.includes('summer') || normalizedTermId.includes('term-3')) {
    targetTerm = schoolTermDates.find(t => t.id === 'term-3' || t.title.toLowerCase().includes('summer')) || schoolTermDates[2] || schoolTermDates[0];
  } else {
    targetTerm = schoolTermDates.find(t => t.id === 'term-1' || t.title.toLowerCase().includes('autumn')) || schoolTermDates[0];
  }

  // School Settings' own term start date wins whenever targetTerm has one —
  // plannerData's autumnStart/springStart/summerStart is only a fallback for
  // a term School Settings hasn't configured at all (see getHalfTermBreakInfo
  // above for why this precedence matters).
  let startDateStr = targetTerm?.startDate;
  if (!startDateStr) {
    if (normalizedTermId.includes('spring') || normalizedTermId.includes('term-2')) {
      startDateStr = plannerData?.springStart;
    } else if (normalizedTermId.includes('summer') || normalizedTermId.includes('term-3')) {
      startDateStr = plannerData?.summerStart;
    } else {
      startDateStr = plannerData?.autumnStart;
    }
  }
  startDateStr = startDateStr || '2026-09-01';

  const parts = startDateStr.split('-').map(Number);
  let baseDate = new Date();
  if (parts.length === 3) {
    baseDate = new Date(parts[0], parts[1] - 1, parts[2]);
  } else {
    baseDate = new Date(startDateStr);
  }

  // Adjust baseDate to Monday of that week if starting mid-week
  const dayOfWeek = baseDate.getDay();
  if (dayOfWeek !== 1) { // 1 = Monday
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    baseDate.setDate(baseDate.getDate() + diffToMonday);
  }

  // Calculate week offset including half-term breaks configured in dashboard
  let weeksOffset = weekIndex;
  const htInfo = getHalfTermBreakInfo(termId, plannerData, sections);
  
  if (htInfo) {
    if (weekIndex >= htInfo.diffWeeks) {
      weeksOffset += htInfo.durationWeeks;
    }
  } else if (weekIndex >= 5) {
    // Fallback if no half-term found
    weeksOffset += 1;
  }

  const d = new Date(baseDate.getTime());
  d.setDate(d.getDate() + weeksOffset * 7);
  return d;
}

/**
 * Gets the week commencing date for a specific teaching week in the term.
 */
export function getWeekCommencingDate(
  termId: string,
  weekIndex: number,
  plannerData?: any,
  sections?: SectionConfig[]
): string {
  const d = getWeekCommencingDateObj(termId, weekIndex, plannerData, sections);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Same week-commencing date as getWeekCommencingDate, but compact — day,
 * short month, 2-digit year (e.g. "21 Sept 26") instead of the full
 * "21 Sept 2026" — for sitting right next to a "Week N" label rather than
 * in its own separate date pill, where the full year reads too long to
 * sit inline.
 */
export function getWeekCommencingDateShort(
  termId: string,
  weekIndex: number,
  plannerData?: any,
  sections?: SectionConfig[]
): string {
  const d = getWeekCommencingDateObj(termId, weekIndex, plannerData, sections);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' });
}

/**
 * Calculates the total calendar weeks and instructional teaching weeks for a term from calendar dates.
 */
export function calculateTermWeeksFromCalendar(
  termId: string,
  plannerData?: any,
  sections?: SectionConfig[]
): { calendarWeeks: number; teachingWeeks: number; startDate: string; endDate: string } {
  const { schoolTermDates, schoolHalfTerms } = getSchoolCalendarData(sections);
  const normalizedTermId = (termId || '').toLowerCase();

  let targetTerm = schoolTermDates[0];
  if (normalizedTermId.includes('spring') || normalizedTermId.includes('term-2')) {
    targetTerm = schoolTermDates.find(t => t.id === 'term-2' || t.title.toLowerCase().includes('spring')) || schoolTermDates[1] || schoolTermDates[0];
  } else if (normalizedTermId.includes('summer') || normalizedTermId.includes('term-3')) {
    targetTerm = schoolTermDates.find(t => t.id === 'term-3' || t.title.toLowerCase().includes('summer')) || schoolTermDates[2] || schoolTermDates[0];
  } else {
    targetTerm = schoolTermDates.find(t => t.id === 'term-1' || t.title.toLowerCase().includes('autumn')) || schoolTermDates[0];
  }

  let startDateStr = targetTerm?.startDate;
  const endDateStr = targetTerm?.endDate || '2026-12-18';

  // Same School-Settings-first precedence as getWeekCommencingDate above.
  if (!startDateStr) {
    if (normalizedTermId.includes('spring') || normalizedTermId.includes('term-2')) {
      startDateStr = plannerData?.springStart;
    } else if (normalizedTermId.includes('summer') || normalizedTermId.includes('term-3')) {
      startDateStr = plannerData?.summerStart;
    } else {
      startDateStr = plannerData?.autumnStart;
    }
  }
  startDateStr = startDateStr || '2026-09-01';

  const parseDate = (dStr: string) => {
    const parts = dStr.split('-').map(Number);
    if (parts.length === 3) return new Date(parts[0], parts[1] - 1, parts[2]);
    return new Date(dStr);
  };

  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);
  const diffMs = Math.max(0, end.getTime() - start.getTime());
  const calendarWeeks = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 7)));

  // Calculate half-term breaks inside term range
  const breakWeeks = schoolHalfTerms.filter(ht => {
    if (ht.type !== 'half-term' && ht.type !== 'holiday') return false;
    const htStart = parseDate(ht.startDate);
    return htStart >= start && htStart <= end;
  }).length;

  const teachingWeeks = Math.max(1, calendarWeeks - breakWeeks);

  return { calendarWeeks, teachingWeeks, startDate: startDateStr, endDate: endDateStr };

}
