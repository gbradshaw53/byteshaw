import { SCHOOL_ID } from './school';

/**
 * "Shown to" for pages, widgets and section headings (shared with the server):
 *   ''                  everyone
 *   '<school id>'       only on that school's sub-domain
 *   '<school id>:teachers'  only on that school's sub-domain, to signed-in teachers (admins or accounts
 *                       with the "teacher" role)
 * Admins see everything everywhere.
 */
export const TEACHERS_ONLY = ':teachers';

export interface Audience {
  school: string;
  teachersOnly: boolean;
}

export function parseAudience(value: string | undefined | null): Audience | null {
  if (!value) return null;
  const teachersOnly = value.endsWith(TEACHERS_ONLY);
  const school = teachersOnly ? value.slice(0, -TEACHERS_ONLY.length) : value;
  return SCHOOL_ID.test(school) ? { school, teachersOnly } : null;
}

export function isValidAudience(value: unknown): value is string {
  return typeof value === 'string' && parseAudience(value) !== null;
}

/** Whether someone on school `schoolId`'s address (undefined = main site) may see it. */
export function audienceAllows(value: string | undefined, schoolId: string | undefined, viewer: { isAdmin: boolean; isTeacher: boolean }): boolean {
  if (viewer.isAdmin || !value) return true;
  const a = parseAudience(value);
  if (!a) return false;
  return a.school === schoolId && (!a.teachersOnly || viewer.isTeacher);
}
