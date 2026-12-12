import { Router, type NextFunction, type Request, type Response } from 'express';
import { requireAdmin } from '../auth';
import { clearSchoolCache, listSchools, schoolById, schoolForRequest, schoolsCollection } from '../schools';
import { cleanCalendar, cleanSchool, cleanSchoolTheme, cleanSkillsLibrary, SCHOOL_ID, type School } from '../../src/content/school';

/**
 * Schools (like CompshawV7's, without staff, pupils or classes): each has
 * sub-domains, branding, a calendar, a school theme and a skills library.
 * Anyone can read the school for the address they're on; only admins list or
 * change schools. The /school-theme, /school-skills-library and /sections
 * (calendarOnly) routes answer V7's dashboard tabs and planners as V7's did,
 * for the school named in x-school-id.
 */
export const schoolRouter = Router();

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    console.error('[schools]', err);
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong on the server.' });
  });

/** A school's settings with nothing an admin-only screen needs. */
const publicSchool = (s: School) => ({ id: s.id, name: s.name, subdomains: s.subdomains, branding: s.branding, calendar: s.calendar, theme: s.theme, skillsLibrary: s.skillsLibrary, yearGroups: s.yearGroups });

/** Saves fields of a school and returns it fresh. */
async function saveSchool(id: string, fields: Partial<School>, email: string): Promise<School> {
  const col = schoolsCollection();
  if (!col) throw new Error('Storage isn’t set up yet.');
  // mergeFields: each field given is replaced whole (a colour taken out of branding really goes), others are kept.
  const data = { ...fields, updatedAt: new Date().toISOString(), updatedBy: email };
  await col.doc(id).set(data, { mergeFields: Object.keys(data) });
  clearSchoolCache();
  return (await schoolById(id))!;
}

/** Another school already using one of these sub-domains (a message), or ''. */
async function subdomainClash(id: string, subdomains: string[]): Promise<string> {
  for (const other of await listSchools(true)) {
    if (other.id === id) continue;
    const taken = subdomains.find((s) => other.subdomains.includes(s));
    if (taken) return `${taken} is already used by ${other.name}.`;
  }
  return '';
}

// The school for the address this request came to (null on the main site).
schoolRouter.get('/school', wrap(async (req, res) => {
  const school = await schoolForRequest(req);
  res.set('Cache-Control', 'no-cache').json({ school: school ? publicSchool(school) : null });
}));

schoolRouter.get('/schools', requireAdmin, wrap(async (_req, res) => {
  res.json(await listSchools(true));
}));

schoolRouter.post('/schools', requireAdmin, wrap(async (req, res) => {
  const id = String(req.body?.id || '').trim().toLowerCase();
  if (!SCHOOL_ID.test(id)) return res.status(400).json({ error: 'Give the school a short id: lower-case letters, numbers and dashes.' });
  if (await schoolById(id)) return res.status(400).json({ error: 'There is already a school with that id.' });
  const school = cleanSchool(id, req.body);
  if (!school.subdomains.length) return res.status(400).json({ error: 'Give the school a sub-domain, e.g. dhs-cs.' });
  const clash = await subdomainClash(id, school.subdomains);
  if (clash) return res.status(400).json({ error: clash });
  res.json(await saveSchool(id, { name: school.name, subdomains: school.subdomains, branding: school.branding }, req.user!.email));
}));

// Name, sub-domains, branding and year names (the calendar, theme and skills have their own routes below).
schoolRouter.put('/schools/:id', requireAdmin, wrap(async (req, res) => {
  const { id } = req.params;
  if (!(await schoolById(id))) return res.status(404).json({ error: 'School not found.' });
  const school = cleanSchool(id, req.body);
  if (!school.subdomains.length) return res.status(400).json({ error: 'A school needs at least one sub-domain.' });
  const clash = await subdomainClash(id, school.subdomains);
  if (clash) return res.status(400).json({ error: clash });
  res.json(await saveSchool(id, { name: school.name, subdomains: school.subdomains, branding: school.branding, yearGroups: school.yearGroups ?? [] }, req.user!.email));
}));

schoolRouter.delete('/schools/:id', requireAdmin, wrap(async (req, res) => {
  const col = schoolsCollection();
  if (!col) return res.status(503).json({ error: 'Storage isn’t set up yet.' });
  await col.doc(req.params.id).delete();
  clearSchoolCache();
  res.json({ ok: true });
}));

/** The school V7's tabs mean: x-school-id, else the address's school. */
async function v7School(req: Request): Promise<School | null> {
  const id = String(req.headers['x-school-id'] || '');
  return (id && (await schoolById(id))) || (await schoolForRequest(req));
}

schoolRouter.get('/school-theme', wrap(async (req, res) => {
  const school = await v7School(req);
  res.json(school?.theme ?? { name: '', points: [], descriptions: {} });
}));

schoolRouter.post('/school-theme', requireAdmin, wrap(async (req, res) => {
  const school = await v7School(req);
  if (!school) return res.status(404).json({ error: 'Choose a school first.' });
  const saved = await saveSchool(school.id, { theme: cleanSchoolTheme(req.body) }, req.user!.email);
  res.json(saved.theme);
}));

schoolRouter.get('/school-skills-library', wrap(async (req, res) => {
  const school = await v7School(req);
  res.json({ skillsByYearGroup: school?.skillsLibrary ?? {} });
}));

schoolRouter.post('/school-skills-library', requireAdmin, wrap(async (req, res) => {
  const school = await v7School(req);
  if (!school) return res.status(404).json({ error: 'Choose a school first.' });
  const saved = await saveSchool(school.id, { skillsLibrary: cleanSkillsLibrary(req.body?.skillsByYearGroup) }, req.user!.email);
  res.json({ skillsByYearGroup: saved.skillsLibrary ?? {} });
}));

// V7's calendar save (School Calendar tab): only { calendarOnly: true, termDates, halfTerms, dateTypes }.
schoolRouter.post('/sections', requireAdmin, wrap(async (req, res) => {
  if (req.body?.calendarOnly !== true) return res.status(501).json({ error: 'This feature isn’t available on ByteShaw.' });
  const school = await v7School(req);
  if (!school) return res.status(404).json({ error: 'Choose a school first.' });
  const saved = await saveSchool(school.id, { calendar: cleanCalendar(req.body) }, req.user!.email);
  res.json({ ok: true, calendar: saved.calendar });
}));
