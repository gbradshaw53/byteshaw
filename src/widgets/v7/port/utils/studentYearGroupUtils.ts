/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getYearGroupDisplayName, YearGroupDefinition } from './yearGroupUtils';

export interface CanonicalStudentYearGroup {
  /** One representative raw student-year-group doc id — fine to use as a
   * React key, but never to filter students by alone (see aliasIds). */
  id: string;
  /** Display label — School Settings' current custom name when this
   * resolves to a real year number ("Remove" for Year 7), otherwise the
   * raw title as-is ("Reception", "Sixth Form"). */
  title: string;
  /** Every raw student-year-group doc id that represents this same year —
   * a school's roster commonly has more than one (a CSV import using the
   * school's own short code like "R"/"LVI" alongside a properly-numbered
   * "Year 7" doc, or plain duplicate imports), and a student is filed
   * under whichever one of these their own record happens to reference.
   * Always filter/match against this whole list, never just `id`. */
  aliasIds: string[];
  sortNum: number | null;
}

/**
 * Collapses a school's raw /api/student-year-groups list — which can
 * contain several docs that all mean the same year (a numeric "Year 7", a
 * short-code "R", a stray plain "7" from an older import, etc.) — into one
 * entry per real year, the same dedup rule ManageClassesAndStudents'
 * Roster tab already applies to its own Year Group filter dropdown
 * (useClassesAndStudentsData.ts's canonicalYearGroups). Pulled out as a
 * shared, standalone utility (rather than reusing that hook, which carries
 * a lot of unrelated CRUD/CSV-import state) for anything else — like the
 * Stars of the Week widget's own Year Group picker — that just needs this
 * one dedup+label step without the rest of the roster page.
 */
export function canonicalizeStudentYearGroups(
  studentYearGroups: Array<{ id: string; title: string }>,
  yearGroupConfigs?: YearGroupDefinition[]
): CanonicalStudentYearGroup[] {
  const safeConfigs = Array.isArray(yearGroupConfigs) ? yearGroupConfigs : [];
  const resolveYearNum = (title: string): number | null => {
    const trimmed = (title || '').trim();
    const numMatch = trimmed.match(/^(?:year\s*)?(\d+)$/i);
    if (numMatch) return parseInt(numMatch[1], 10);
    const lower = trimmed.toLowerCase();
    const configMatch = safeConfigs.find((c) =>
      c.shortName?.trim().toLowerCase() === lower || c.customName?.trim().toLowerCase() === lower
    );
    return configMatch ? configMatch.key : null;
  };
  const dedupeKey = (title: string): string => {
    const num = resolveYearNum(title);
    return num !== null ? String(num) : (title || '').trim().toLowerCase();
  };

  const byKey = new Map<string, CanonicalStudentYearGroup>();
  for (const yg of (studentYearGroups || [])) {
    const key = dedupeKey(yg.title);
    const sortNum = resolveYearNum(yg.title);
    const displayTitle = sortNum !== null ? getYearGroupDisplayName(sortNum, safeConfigs) : yg.title;
    const existing = byKey.get(key);
    if (existing) {
      existing.aliasIds.push(yg.id);
      if (!/year/i.test(existing.title) && /year/i.test(yg.title)) {
        existing.title = displayTitle;
        existing.id = yg.id;
      }
    } else {
      byKey.set(key, { id: yg.id, title: displayTitle, aliasIds: [yg.id], sortNum });
    }
  }

  return Array.from(byKey.values()).sort((a, b) => {
    if (a.sortNum !== null && b.sortNum !== null) return a.sortNum - b.sortNum;
    if (a.sortNum !== null) return -1;
    if (b.sortNum !== null) return 1;
    return a.title.localeCompare(b.title);
  });
}
