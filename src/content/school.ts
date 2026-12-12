import { cleanAppearance, type SiteAppearance } from './siteAppearance';

/**
 * A school on ByteShaw (like CompshawV7's schools, without staff, pupils or
 * classes): reached at its own sub-domain (e.g. dhs-cs.byteshaw.com), with its
 * own branding, calendar, school theme and skills library. Kept in Firestore
 * `schools/<id>` in ByteShaw's database; shared with the server, which cleans
 * it with cleanSchool. Pages marked audience: <school id> show only there.
 */
export interface CalendarTerm {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
}
export interface CalendarDate extends CalendarTerm {
  /** A DateType id (half-term, holiday, exam…). */
  type?: string;
  /** Year group names it applies to ('all' or none = everyone). */
  yearGroups?: string[];
}
export interface DateType {
  id: string;
  name: string;
  color: string;
  description?: string;
}
/** V7's School Calendar: terms, holidays/key dates and their categories. */
export interface SchoolCalendar {
  termDates: CalendarTerm[];
  halfTerms: CalendarDate[];
  dateTypes: DateType[];
}
/** V7's School Theme (e.g. "Downe House DNA"): points lessons can be tagged with. */
export interface SchoolTheme {
  name: string;
  points: string[];
  descriptions?: Record<string, string>;
}
/** V7's Skills Library: suggested skills per standard year ('7'…'13'). */
export type SkillsLibrary = Record<string, string[]>;

/** A school's own name for a year group (V7's Year Group Preferred Names): key 7…13. */
export interface YearGroupName {
  key: number;
  customName?: string;
  shortName?: string;
}

export interface SchoolBranding extends SiteAppearance {
  /** A line under the school's name (shown in the dashboard). */
  tagline?: string;
}

export interface School {
  /** Also the page audience value (e.g. 'downehouse'). */
  id: string;
  name: string;
  /** First part of the address: ['dhs-cs'] → dhs-cs.byteshaw.com. */
  subdomains: string[];
  branding: SchoolBranding;
  calendar?: SchoolCalendar;
  theme?: SchoolTheme;
  skillsLibrary?: SkillsLibrary;
  /** Its names for Years 7–13 (e.g. Remove, Lower 4th); standard names when unset. */
  yearGroups?: YearGroupName[];
  updatedAt?: string;
}

/** Teacher planning widgets: they belong to a school's sub-domain (see the Teachers page). */
export const TEACHER_PLANNING_TYPES = new Set<string>(['scheme_of_work', 'lesson_planner', 'year_planner', 'weekly_planner', 'curriculum_map', 'programme_map']);

export const SCHOOL_ID = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
export const SUBDOMAIN = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
/** Names that can't be a school's sub-domain. */
export const RESERVED_SUBDOMAINS = ['www', 'api', 'admin', 'app', 'mail', 'static', 'cdn', 'byteshaw', 'localhost'];

/** The first part of a host name ('dhs-cs' for dhs-cs.byteshaw.com or dhs-cs.localhost:3001); '' for a bare domain. */
export function subdomainOf(host: string): string {
  const name = host.toLowerCase().replace(/:\d+$/, '').trim();
  if (!name || /^[\d.]+$/.test(name)) return '';
  const parts = name.split('.');
  if (parts.length < 2) return '';
  return parts[0];
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const date = (v: unknown) => (typeof v === 'string' && DATE.test(v) ? v : '');
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);
const obj = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});

export function cleanSubdomains(v: unknown): string[] {
  const out = new Set<string>();
  for (const s of list(v, 10)) {
    const name = text(s, 40).toLowerCase();
    if (SUBDOMAIN.test(name) && !RESERVED_SUBDOMAINS.includes(name)) out.add(name);
  }
  return [...out];
}

export function cleanCalendar(input: unknown): SchoolCalendar {
  const c = obj(input);
  const term = (t: unknown): CalendarTerm => {
    const o = obj(t);
    return { id: text(o.id, 80) || `t-${Math.random().toString(36).slice(2, 9)}`, title: text(o.title, 200), startDate: date(o.startDate), endDate: date(o.endDate) };
  };
  return {
    termDates: list(c.termDates, 20).map(term),
    halfTerms: list(c.halfTerms, 1000).map((h) => {
      const o = obj(h);
      const groups = list(o.yearGroups, 30).map((g) => text(g, 60)).filter(Boolean);
      return { ...term(h), ...(text(o.type, 60) ? { type: text(o.type, 60) } : {}), ...(groups.length ? { yearGroups: groups } : {}) };
    }),
    dateTypes: list(c.dateTypes, 60).map((t) => {
      const o = obj(t);
      return { id: text(o.id, 60), name: text(o.name, 120), color: text(o.color, 40), ...(text(o.description, 400) ? { description: text(o.description, 400) } : {}) };
    }).filter((t) => t.id),
  };
}

export function cleanSchoolTheme(input: unknown): SchoolTheme {
  const t = obj(input);
  const points = list(t.points, 60).map((p) => text(p, 120)).filter(Boolean);
  const descriptions: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj(t.descriptions)).slice(0, 100)) if (text(v, 4000)) descriptions[k.slice(0, 120)] = text(v, 4000);
  return { name: text(t.name, 120), points, descriptions };
}

export function cleanSkillsLibrary(input: unknown): SkillsLibrary {
  const out: SkillsLibrary = {};
  for (const [k, v] of Object.entries(obj(input)).slice(0, 30)) {
    const skills = list(v, 300).map((s) => text(s, 200)).filter(Boolean);
    if (skills.length) out[k.slice(0, 20)] = skills;
  }
  return out;
}

export function cleanYearGroups(input: unknown): YearGroupName[] {
  const out: YearGroupName[] = [];
  for (const y of list(input, 7)) {
    const o = obj(y);
    const key = Number(o.key);
    if (!Number.isInteger(key) || key < 7 || key > 13 || out.some((g) => g.key === key)) continue;
    const customName = text(o.customName, 40);
    const shortName = text(o.shortName, 10);
    if (customName || shortName) out.push({ key, ...(customName ? { customName } : {}), ...(shortName ? { shortName } : {}) });
  }
  return out.sort((a, b) => a.key - b.key);
}

/** Keeps only valid settings (the id comes from the address, not the body). */
export function cleanSchool(id: string, input: unknown): School {
  const s = obj(input);
  const b = obj(s.branding);
  const branding: SchoolBranding = { ...cleanAppearance(b), ...(text(b.tagline, 200) ? { tagline: text(b.tagline, 200) } : {}) };
  return {
    id,
    name: text(s.name, 120) || id,
    subdomains: cleanSubdomains(s.subdomains),
    branding,
    ...(s.calendar ? { calendar: cleanCalendar(s.calendar) } : {}),
    ...(s.theme ? { theme: cleanSchoolTheme(s.theme) } : {}),
    ...(s.skillsLibrary ? { skillsLibrary: cleanSkillsLibrary(s.skillsLibrary) } : {}),
    ...(s.yearGroups ? { yearGroups: cleanYearGroups(s.yearGroups) } : {}),
    ...(typeof s.updatedAt === 'string' ? { updatedAt: s.updatedAt } : {}),
  };
}
