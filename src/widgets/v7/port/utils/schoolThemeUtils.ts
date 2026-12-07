/** School themes (V7 school settings) aren't on ByteShaw: always empty. */
export interface SchoolTheme {
  /** e.g. "Learning Powers", "Our 7 Habits" — shown as this field's label
   * wherever it's tagged, instead of a generic "School Theme". */
  name: string;
  points: string[];
  /** Longer elaboration per point (what it actually means / what it looks
   * like in a lesson), keyed by the point's own text — same string stored
   * in points[] and in a tagged lesson/unit's themeTags. Shown as a
   * click-for-help popup wherever that point is tagged. Optional per
   * point; a point with none just has nothing to show. Renaming a point
   * in School Settings does NOT carry its description over to the new
   * name (same as it doesn't retroactively update already-tagged
   * lessons' themeTags) — re-add it under the new key if needed. */
  descriptions?: Record<string, string>;
}

const EMPTY_THEME: SchoolTheme = { name: '', points: [], descriptions: {} };

/**
 * Splits a theme tag into the base point name and the activity match rationale
 * if formatted like "Point: Short rationale" or "Point - Short rationale".
 */
export function parseThemeTag(tag: string): { point: string; rationale?: string } {
  if (!tag) return { point: '' };
  const colonIndex = tag.indexOf(':');
  if (colonIndex !== -1) {
    return {
      point: tag.slice(0, colonIndex).trim(),
      rationale: tag.slice(colonIndex + 1).trim()
    };
  }
  const dashIndex = tag.indexOf(' - ');
  if (dashIndex !== -1) {
    return {
      point: tag.slice(0, dashIndex).trim(),
      rationale: tag.slice(dashIndex + 3).trim()
    };
  }
  return { point: tag.trim() };
}

export function getSchoolTheme(_schoolId: string | null = null): SchoolTheme {
  return EMPTY_THEME;
}
