/** School skills libraries (V7 school settings) aren't on ByteShaw: always empty. */
import type { SectionConfig } from '../types';

export type SkillsLibrary = Record<string, string[]>;

export function getSchoolSkillsLibrary(_schoolId: string | null = null): SkillsLibrary {
  return {};
}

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

