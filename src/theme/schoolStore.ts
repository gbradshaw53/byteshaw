import { useSyncExternalStore } from 'react';
import type { School } from '../content/school';
import { setSchoolLook } from './siteAppearanceStore';

/**
 * The school for the address the visitor is on (dhs-cs.byteshaw.com → Downe
 * House), or null on the main site. Shown at once from this browser's copy,
 * then refreshed from the server. It also fills the browser storage V7's
 * helpers read (school id, theme, skills library, calendar), so the Scheme of
 * Work, lesson and year planners use this school's settings.
 */
const CACHE_KEY = 'byteshawSchool';
let school: School | null = null;
const listeners = new Set<() => void>();

/** V7's helpers read these (see port/utils/schoolThemeUtils.ts, skillsLibraryUtils.ts, yearPlannerDateUtils.ts). */
export function primeV7Storage(s: School | null) {
  try {
    const id = s?.id ?? 'byteshaw';
    localStorage.setItem('cs_school_id', id);
    const put = (key: string, value: unknown) => (value === undefined ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)));
    put(`cs_school_theme_${id}`, s?.theme);
    put(`cs_skills_library_${id}`, s?.skillsLibrary);
    put(`cs_year_group_names_${id}`, s?.yearGroups?.length ? s.yearGroups : undefined);
    put(`cs_school_calendar_terms_${id}`, s?.calendar?.termDates);
    put(`cs_school_calendar_halfterms_${id}`, s?.calendar?.halfTerms);
    // V7 also reads these unscoped copies first; keep them in step (or gone) so another school's dates never show.
    put('cs_school_calendar_terms', s?.calendar?.termDates);
    put('cs_school_calendar_halfterms', s?.calendar?.halfTerms);
  } catch {
    /* private browsing */
  }
}

function set(s: School | null) {
  school = s;
  primeV7Storage(s);
  setSchoolLook(s?.branding ?? {});
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(s));
  } catch {
    /* private browsing */
  }
  listeners.forEach((l) => l());
}

export const getSchool = () => school;

export function useSchool(): School | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => school,
  );
}

/** V7's `sections` prop for widgets: one year group carrying the school's calendar (V7 kept it on each year group). */
export function schoolSections(): { id: string; title: string; termDates?: unknown; halfTerms?: unknown; dateTypes?: unknown }[] {
  const c = school?.calendar;
  return c ? [{ id: 'school-calendar', title: school!.name, termDates: c.termDates, halfTerms: c.halfTerms, dateTypes: c.dateTypes }] : [];
}

/** Called once at start-up. */
export function initSchool() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) set(JSON.parse(cached) as School | null);
  } catch {
    /* ignore a bad copy */
  }
  fetch('/api/school')
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { school: School | null } | null) => d && set(d.school))
    .catch(() => {});
}

/** Re-reads the school after an admin changes it in the dashboard. */
export function refreshSchool() {
  return fetch('/api/school', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { school: School | null } | null) => d && set(d.school));
}
