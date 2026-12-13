import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import type { School, YearGroupName } from '../../content/school';

/**
 * The school's year group names (dashboard → Year groups), e.g. Remove = Year 7.
 * On the main site admins get the first school that has them.
 */
export function useYearNames(school: School | null, isAdmin: boolean): YearGroupName[] {
  const [names, setNames] = useState<YearGroupName[]>(school?.yearGroups ?? []);
  useEffect(() => {
    if (school) return setNames(school.yearGroups ?? []);
    if (!isAdmin) return;
    apiFetch<School[]>('/api/schools').then((all) => setNames(all.find((s) => s.yearGroups?.length)?.yearGroups ?? [])).catch(() => {});
  }, [school, isAdmin]);
  return names;
}

/** Lower case, with "Fourth", "4h", "L4" and "U4" all written as "lower 4th" / "upper 4th". */
function norm(text: string): string {
  return ` ${text.toLowerCase()} `
    .replace(/\bfourth\b/g, '4th').replace(/\bfifth\b/g, '5th').replace(/\bsixth\b/g, '6th')
    .replace(/\b([456])h\b/g, '$1th')
    .replace(/\bl([456])\b/g, 'lower $1th').replace(/\bu([456])\b/g, 'upper $1th')
    .replace(/[^a-z0-9]+/g, ' ');
}

/** The year (7–13) a plan is for, from its title, then its page's title, then its section; null when none says. */
export function yearOf(texts: string[], names: YearGroupName[]): number | null {
  const named = names.filter((n) => n.customName).map((n) => ({ key: n.key, phrase: ` ${norm(n.customName!).trim()} ` }));
  for (const text of texts) {
    const t = norm(text);
    const year = /\b(?:year|y) ?(7|8|9|1[0-3])\b/.exec(t);
    if (year) return Number(year[1]);
    const hit = named.find((n) => t.includes(n.phrase));
    if (hit) return hit.key;
  }
  return null;
}

/** "Year 7 · Remove" (or just "Year 7"). */
export function yearLabel(key: number, names: YearGroupName[]): string {
  const name = names.find((n) => n.key === key)?.customName;
  return name ? `Year ${key} · ${name}` : `Year ${key}`;
}
