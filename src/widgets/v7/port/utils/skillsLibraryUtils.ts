/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiFetch } from './api';
import { getFreshIdToken } from './firebaseClient';
import { SectionConfig } from '../types';

// A school-wide "generic skills list" per standard year group ('7'..'13'),
// managed once in School Settings > Skills Library and then offered as
// autocomplete suggestions everywhere a Scheme of Work unit/lesson gets
// tagged with skills — free text entry is always still allowed alongside
// it, this is a suggestion source, not a restriction. Storage/fetch/save
// pattern mirrors yearGroupUtils.ts's custom year-group names exactly
// (localStorage cache, best-effort backend sync, same schoolId fallback).
export type SkillsLibrary = Record<string, string[]>;

function storageKey(schoolId: string): string {
  return `cs_skills_library_${schoolId}`;
}

function activeSchoolId(schoolId: string | null): string {
  return schoolId || localStorage.getItem('cs_school_id') || 'default-school';
}

export function getSchoolSkillsLibrary(schoolId: string | null = null): SkillsLibrary {
  try {
    const saved = localStorage.getItem(storageKey(activeSchoolId(schoolId)));
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (err) {
    console.warn('[SkillsLibrary] Failed to read cached skills library:', err);
  }
  return {};
}

export async function fetchSchoolSkillsLibrary(schoolId: string | null = null): Promise<SkillsLibrary> {
  const id = activeSchoolId(schoolId);
  try {
    const token = await getFreshIdToken();
    const response = await apiFetch('/api/school-skills-library', {
      headers: {
        'Authorization': `Bearer ${token || ''}`,
        'x-school-id': id,
      },
    });
    const res: { skillsByYearGroup?: SkillsLibrary } = await response.json();
    if (res?.skillsByYearGroup && typeof res.skillsByYearGroup === 'object') {
      localStorage.setItem(storageKey(id), JSON.stringify(res.skillsByYearGroup));
      return res.skillsByYearGroup;
    }
  } catch (err) {
    console.warn('[SkillsLibrary] Failed to fetch backend skills library:', err);
  }
  return getSchoolSkillsLibrary(id);
}

export async function saveSchoolSkillsLibrary(library: SkillsLibrary, schoolId: string | null = null): Promise<void> {
  const id = activeSchoolId(schoolId);
  try {
    localStorage.setItem(storageKey(id), JSON.stringify(library));
  } catch (err) {
    console.warn('[SkillsLibrary] Failed to save skills library to localStorage:', err);
  }

  try {
    const token = await getFreshIdToken();
    await apiFetch('/api/school-skills-library', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token || ''}`,
        'x-school-id': id,
      },
      body: JSON.stringify({ skillsByYearGroup: library }),
    });
  } catch (err) {
    console.warn('[SkillsLibrary] Failed to save skills library to backend:', err);
  }
}

/** Every digit-run in a SectionConfig's id and standardYear combined
 * ('year10_11' + '10-11' -> ['10','11']) — same lenient key-matching rule
 * used by the What Now? tree (whatNowUtils.ts) so a combined GCSE/A-Level
 * page pulls suggestions from every standard year it actually covers. */
function yearGroupKeyTokens(yg: SectionConfig): string[] {
  const idParts = yg.id.split(/[^0-9]+/).filter(Boolean);
  const stdParts = (yg.standardYear || '').split(/[^0-9]+/).filter(Boolean);
  return Array.from(new Set([...idParts, ...stdParts]));
}

/**
 * Resolves the skill suggestions a Scheme of Work's tag picker should
 * offer: every standard year key the SOW's tied year group covers (a
 * combined GCSE/A-Level page covers more than one), unioned and
 * deduplicated. Returns everything in the library when the SOW has no
 * tied year group, so a school-wide SOW still gets useful suggestions.
 */
export function getSkillSuggestionsForYearGroup(
  yearGroupId?: string | any,
  sections: SectionConfig[] = [],
  library?: SkillsLibrary
): string[] {
  let realYearGroupId = typeof yearGroupId === 'string' ? yearGroupId : undefined;
  let realSections = Array.isArray(sections) ? sections : [];
  let realLibrary = library && typeof library === 'object' ? library : getSchoolSkillsLibrary();

  // If first arg was passed as a SkillsLibrary object directly
  if (yearGroupId && typeof yearGroupId === 'object' && !Array.isArray(yearGroupId)) {
    realLibrary = yearGroupId as SkillsLibrary;
    realYearGroupId = undefined;
  }

  const yearGroup = realYearGroupId && realSections.length > 0
    ? realSections.find((yg) => yg?.id === realYearGroupId)
    : undefined;

  const keys = yearGroup ? yearGroupKeyTokens(yearGroup) : Object.keys(realLibrary);
  const merged = new Set<string>();
  keys.forEach((key) => (realLibrary[key] || []).forEach((skill) => merged.add(skill)));
  return Array.from(merged).sort((a, b) => a.localeCompare(b));
}
