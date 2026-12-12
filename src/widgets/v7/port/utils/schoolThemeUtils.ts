/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiFetch } from './api';
import { getFreshIdToken } from './firebaseClient';

// A single school-wide "theme" — e.g. a named 7-point teaching & learning
// charter, a set of "learning powers", cross-curricular priorities, or
// similar — managed once in School Settings > School Theme and then offered
// as autocomplete/tag suggestions everywhere a Scheme of Work unit/lesson or
// a Lesson Plan gets tagged with it. Deliberately one shared list for the
// whole school (not per year group like SkillsLibrary — see
// skillsLibraryUtils.ts) since a school's own charter is meant to be the
// same set of points everywhere. Storage/fetch/save pattern mirrors
// skillsLibraryUtils.ts exactly (localStorage cache, best-effort backend
// sync, same schoolId fallback).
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

function storageKey(schoolId: string): string {
  return `cs_school_theme_${schoolId}`;
}

function activeSchoolId(schoolId: string | null): string {
  return schoolId || localStorage.getItem('cs_school_id') || 'default-school';
}

export function getSchoolTheme(schoolId: string | null = null): SchoolTheme {
  try {
    const saved = localStorage.getItem(storageKey(activeSchoolId(schoolId)));
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.points)) return parsed;
    }
  } catch (err) {
    console.warn('[SchoolTheme] Failed to read cached school theme:', err);
  }
  return EMPTY_THEME;
}

export async function fetchSchoolTheme(schoolId: string | null = null): Promise<SchoolTheme> {
  const id = activeSchoolId(schoolId);
  try {
    const token = await getFreshIdToken();
    const response = await apiFetch('/api/school-theme', {
      headers: {
        'Authorization': `Bearer ${token || ''}`,
        'x-school-id': id,
      },
    });
    const res: Partial<SchoolTheme> = await response.json();
    if (res && Array.isArray(res.points)) {
      const theme: SchoolTheme = { name: res.name || '', points: res.points, descriptions: res.descriptions || {} };
      localStorage.setItem(storageKey(id), JSON.stringify(theme));
      return theme;
    }
  } catch (err) {
    console.warn('[SchoolTheme] Failed to fetch backend school theme:', err);
  }
  return getSchoolTheme(id);
}

export async function saveSchoolTheme(theme: SchoolTheme, schoolId: string | null = null): Promise<void> {
  const id = activeSchoolId(schoolId);
  try {
    localStorage.setItem(storageKey(id), JSON.stringify(theme));
  } catch (err) {
    console.warn('[SchoolTheme] Failed to save school theme to localStorage:', err);
  }

  try {
    const token = await getFreshIdToken();
    await apiFetch('/api/school-theme', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token || ''}`,
        'x-school-id': id,
      },
      body: JSON.stringify(theme),
    });
  } catch (err) {
    console.warn('[SchoolTheme] Failed to save school theme to backend:', err);
  }
}
