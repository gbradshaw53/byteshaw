/**
 * Year group names (V7's). On a school's sub-domain they are the school's own
 * (e.g. Downe House: Remove, Lower 4th…), set in the dashboard's Year groups tab;
 * ByteShaw's schoolStore puts them in browser storage (cs_year_group_names_<school id>).
 * Elsewhere the standard Year 7…13.
 */
export interface YearGroupDefinition {
  key: number; // Standard numerical key: 7, 8, 9, 10, 11, 12, 13
  defaultName: string; // Default system name: 'Year 7', 'Year 8', ...
  customName: string; // School custom alias: e.g. 'Remove', 'Lower Sixth', etc.
  shortName?: string; // Short code: e.g. 'Y7', 'Rem', 'L6'
}

// NOTE: `key` is a number, but every comparison against it elsewhere in the
// app (dropdown selections, URL/section-derived identifiers, standardYear
// strings, etc.) works with strings — and a school's already-saved Firestore
// config or localStorage cache may still hold the old string keys ('7',
// '10', ...) from before this field was numeric. Always compare with
// String(a.key) === String(b) rather than a.key === b so both shapes match.
export const BASE_YEAR_GROUPS: YearGroupDefinition[] = [
  { key: 7, defaultName: 'Year 7', customName: 'Year 7', shortName: 'Y7' },
  { key: 8, defaultName: 'Year 8', customName: 'Year 8', shortName: 'Y8' },
  { key: 9, defaultName: 'Year 9', customName: 'Year 9', shortName: 'Y9' },
  { key: 10, defaultName: 'Year 10', customName: 'Year 10', shortName: 'Y10' },
  { key: 11, defaultName: 'Year 11', customName: 'Year 11', shortName: 'Y11' },
  { key: 12, defaultName: 'Year 12', customName: 'Year 12', shortName: 'Y12' },
  { key: 13, defaultName: 'Year 13', customName: 'Year 13', shortName: 'Y13' },
];

export const DOWNE_HOUSE_YEAR_GROUPS: YearGroupDefinition[] = [
  { key: 7, defaultName: 'Year 7', customName: 'Remove', shortName: 'R' },
  { key: 8, defaultName: 'Year 8', customName: 'Lower 4th', shortName: 'LIV' },
  { key: 9, defaultName: 'Year 9', customName: 'Upper 4th', shortName: 'UIV' },
  { key: 10, defaultName: 'Year 10', customName: 'Lower 5th', shortName: 'LV' },
  { key: 11, defaultName: 'Year 11', customName: 'Upper 5th', shortName: 'UV' },
  { key: 12, defaultName: 'Year 12', customName: 'Lower 6th', shortName: 'LVI' },
  { key: 13, defaultName: 'Year 13', customName: 'Upper 6th', shortName: 'UVI' },
];

/** The school the visitor is on (set by ByteShaw's schoolStore), or 'byteshaw'. */
export function viewedSchoolId(): string {
  try {
    return localStorage.getItem('cs_school_id') || 'byteshaw';
  } catch {
    return 'byteshaw';
  }
}

export function getSchoolYearGroupConfigs(schoolId: string | null = null): YearGroupDefinition[] {
  try {
    const saved = localStorage.getItem(`cs_year_group_names_${schoolId || viewedSchoolId()}`);
    const parsed = saved ? JSON.parse(saved) : null;
    if (Array.isArray(parsed) && parsed.length) {
      return BASE_YEAR_GROUPS.map((base) => {
        const m = parsed.find((p: Partial<YearGroupDefinition>) => String(p?.key) === String(base.key));
        return m ? { ...base, customName: m.customName || base.customName, shortName: m.shortName || base.shortName } : base;
      });
    }
  } catch {
    /* fall back to the standard names */
  }
  return BASE_YEAR_GROUPS;
}

export async function fetchSchoolYearGroupConfigs(schoolId: string | null = null): Promise<YearGroupDefinition[]> {
  return getSchoolYearGroupConfigs(schoolId);
}

export function getYearGroupDisplayName(yearKey: string | number, configs?: YearGroupDefinition[]): string {
  const activeConfigs = configs || getSchoolYearGroupConfigs();
  const cleanKey = yearKey.toString().replace(/[^0-9]/g, '');
  const match = activeConfigs.find(c => String(c.key) === cleanKey || String(c.key) === String(yearKey));
  if (match && match.customName && match.customName.trim() !== '') {
    return match.customName;
  }
  if (match) return match.defaultName;
  return `Year ${cleanKey || yearKey}`;
}

/** The compact "Short Abbreviation" from School Settings' Year Group Preferred Names table (shortName) — falls back to the full display name (getYearGroupDisplayName) when a school hasn't set one, so this is always safe to use in place of it wherever space is tight (e.g. the Markbook's Year Group dropdown). */
export function getYearGroupShortName(yearKey: string | number, configs?: YearGroupDefinition[]): string {
  const activeConfigs = configs || getSchoolYearGroupConfigs();
  const cleanKey = yearKey.toString().replace(/[^0-9]/g, '');
  const match = activeConfigs.find(c => String(c.key) === cleanKey || String(c.key) === String(yearKey));
  if (match && match.shortName && match.shortName.trim() !== '') {
    return match.shortName;
  }
  return getYearGroupDisplayName(yearKey, activeConfigs);
}
