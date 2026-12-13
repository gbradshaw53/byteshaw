import { Router, type NextFunction, type Request, type Response } from 'express';
import { FieldValue, type DocumentReference } from 'firebase-admin/firestore';
import { getDb, storageProblem } from '../firebaseAdmin';
import { requireAdmin } from '../auth';
import { cleanAudience, cleanSection } from '../pageValidation';
import { clearWidgetIndex } from './widgetRoutes';
import { isStage } from '../../src/content/types';

/**
 * Section and sub-section headings on a stage page (admins). They are a page's
 * `section` / `subsection`; ones with no pages yet are kept in `stages/<stage>`
 * (`sections`, `subsections: { section, name }[]`), so they show in the page
 * manager and the "Change section" list before their first page is added.
 *   GET    /api/stages/:stage/sections                → { sections, subsections }
 *   POST   /api/stages/:stage/sections                { name }
 *   PUT    /api/stages/:stage/sections/rename         { from, to }
 *   DELETE /api/stages/:stage/sections?name=&moveTo=  (its pages move to section moveTo, '' = no section)
 *   POST   /api/stages/:stage/subsections             { section, name }
 *   PUT    /api/stages/:stage/subsections/rename      { section, from, to }
 *   DELETE /api/stages/:stage/subsections?section=&name=  (its pages stay in the section)
 *   PUT    /api/stages/:stage/sections/audience      { section, subsection?, audience? }
 * "Shown to" for a heading (`audiences: { section, subsection, audience }[]`,
 * audience '' = everyone) is applied to its pages and to pages added or moved there later.
 */
export const sectionRouter = Router();

export interface SavedSubsection {
  section: string;
  name: string;
}

export interface HeadingAudience {
  section: string;
  /** '' = the whole section. */
  subsection: string;
  /** A school id, or '' for everyone. */
  audience: string;
}

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    console.error('[sections]', err);
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong on the server.' });
  });

/** The stage's doc, or null after answering 400/503. */
function stageDoc(req: Request, res: Response) {
  const db = getDb();
  if (!db) {
    res.status(503).json({ error: `Page storage isn't set up yet: ${storageProblem()}` });
    return null;
  }
  if (!isStage(req.params.stage)) {
    res.status(400).json({ error: 'Unknown stage.' });
    return null;
  }
  return db.collection('stages').doc(req.params.stage);
}

async function saved(ref: DocumentReference): Promise<{ sections: string[]; subsections: SavedSubsection[]; audiences: HeadingAudience[] }> {
  const snap = await ref.get();
  const sections = snap.get('sections');
  const subsections = snap.get('subsections');
  const audiences = snap.get('audiences');
  return {
    audiences: Array.isArray(audiences)
      ? audiences.filter((a): a is HeadingAudience => !!a && typeof a.section === 'string' && typeof a.subsection === 'string' && typeof a.audience === 'string')
      : [],
    sections: Array.isArray(sections) ? sections.filter((s): s is string => typeof s === 'string' && !!s) : [],
    subsections: Array.isArray(subsections)
      ? subsections.filter((s): s is SavedSubsection => !!s && typeof s.section === 'string' && typeof s.name === 'string' && !!s.section && !!s.name)
      : [],
  };
}

const stamp = () => new Date().toISOString();

/**
 * Who a heading's pages are shown to, as set on the stage page: the sub-section's
 * own choice, else its section's; undefined when nothing was chosen.
 * Returns '' for "everyone" (so a public sub-section can override its section).
 */
export async function headingAudience(stage: string, section: string, subsection: string): Promise<string | undefined> {
  const db = getDb();
  if (!db || !section) return undefined;
  const list = (await saved(db.collection('stages').doc(stage))).audiences;
  return (subsection ? list.find((a) => a.section === section && a.subsection === subsection) : undefined)?.audience
    ?? list.find((a) => a.section === section && !a.subsection)?.audience;
}

sectionRouter.put('/stages/:stage/sections/audience', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const section = cleanSection(req.body?.section);
  const subsection = cleanSection(req.body?.subsection);
  const audience = cleanAudience(req.body?.audience) ?? '';
  if (!section) return res.status(400).json({ error: 'Choose a section.' });
  const db = getDb()!;
  let query = db.collection('pages').where('stage', '==', req.params.stage).where('section', '==', section);
  if (subsection) query = query.where('subsection', '==', subsection);
  const snap = await query.get();
  const list = await saved(ref);
  // A whole section's choice replaces its sub-sections' own choices.
  const audiences = [
    ...list.audiences.filter((a) => a.section !== section || (subsection ? a.subsection !== subsection : false)),
    { section, subsection, audience },
  ];
  const updatedAt = stamp();
  const batch = db.batch();
  snap.docs.forEach((d) => batch.update(d.ref, { audience: audience || FieldValue.delete(), updatedAt, updatedBy: req.user!.email }));
  batch.set(ref, { audiences, updatedAt }, { merge: true });
  await batch.commit();
  clearWidgetIndex();
  res.json({ ...(await saved(ref)), pages: snap.size });
}));

sectionRouter.get('/stages/:stage/sections', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  res.set('Cache-Control', 'private, no-store').json(await saved(ref));
}));

sectionRouter.post('/stages/:stage/sections', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const name = cleanSection(req.body?.name);
  if (!name) return res.status(400).json({ error: 'Give the section a name.' });
  await ref.set({ sections: FieldValue.arrayUnion(name), updatedAt: stamp() }, { merge: true });
  res.json(await saved(ref));
}));

sectionRouter.put('/stages/:stage/sections/rename', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const from = cleanSection(req.body?.from);
  const to = cleanSection(req.body?.to);
  if (!from || !to) return res.status(400).json({ error: 'Give the section’s old and new names.' });
  const db = getDb()!;
  const snap = await db.collection('pages').where('stage', '==', req.params.stage).where('section', '==', from).get();
  const list = await saved(ref);
  const hasSaved = list.sections.includes(from) || list.subsections.some((s) => s.section === from) || list.audiences.some((a) => a.section === from);
  if (snap.empty && !hasSaved) return res.status(404).json({ error: 'There is no section with that name.' });
  const updatedAt = stamp();
  const batch = db.batch();
  snap.docs.forEach((d) => batch.update(d.ref, { section: to, updatedAt, updatedBy: req.user!.email }));
  if (hasSaved) {
    batch.set(ref, {
      sections: [...new Set(list.sections.map((s) => (s === from ? to : s)))],
      subsections: list.subsections.map((s) => (s.section === from ? { ...s, section: to } : s)),
      audiences: list.audiences.map((a) => (a.section === from ? { ...a, section: to } : a)),
      updatedAt,
    }, { merge: true });
  }
  await batch.commit();
  clearWidgetIndex();
  res.json({ ok: true, pages: snap.size });
}));

sectionRouter.delete('/stages/:stage/sections', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const name = cleanSection(req.query.name);
  const moveTo = cleanSection(req.query.moveTo);
  if (!name) return res.status(400).json({ error: 'Choose a section to remove.' });
  if (moveTo === name) return res.status(400).json({ error: 'Choose another place for its pages.' });
  const db = getDb()!;
  const pages = await db.collection('pages').where('stage', '==', req.params.stage).where('section', '==', name).get();
  const list = await saved(ref);
  const updatedAt = stamp();
  const batch = db.batch();
  // Its pages keep their sub-sections when they join another section; with no section they have none.
  pages.docs.forEach((d) => batch.update(d.ref, { section: moveTo, ...(moveTo ? {} : { subsection: '' }), updatedAt, updatedBy: req.user!.email }));
  batch.set(ref, {
    sections: list.sections.filter((s) => s !== name),
    subsections: list.subsections.filter((s) => s.section !== name),
    audiences: list.audiences.filter((a) => a.section !== name),
    updatedAt,
  }, { merge: true });
  await batch.commit();
  if (!pages.empty) clearWidgetIndex();
  res.json({ ...(await saved(ref)), pages: pages.size });
}));

sectionRouter.post('/stages/:stage/subsections', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const section = cleanSection(req.body?.section);
  const name = cleanSection(req.body?.name);
  if (!section || !name) return res.status(400).json({ error: 'Give the sub-section a name and a section.' });
  const list = await saved(ref);
  if (!list.subsections.some((s) => s.section === section && s.name === name)) {
    await ref.set({ subsections: [...list.subsections, { section, name }], updatedAt: stamp() }, { merge: true });
  }
  res.json(await saved(ref));
}));

sectionRouter.put('/stages/:stage/subsections/rename', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const section = cleanSection(req.body?.section);
  const from = cleanSection(req.body?.from);
  const to = cleanSection(req.body?.to);
  if (!section || !from || !to) return res.status(400).json({ error: 'Give the section and the sub-section’s old and new names.' });
  const db = getDb()!;
  const snap = await db.collection('pages').where('stage', '==', req.params.stage).where('section', '==', section).where('subsection', '==', from).get();
  const list = await saved(ref);
  const hasSaved = list.subsections.some((s) => s.section === section && s.name === from) || list.audiences.some((a) => a.section === section && a.subsection === from);
  if (snap.empty && !hasSaved) return res.status(404).json({ error: 'There is no sub-section with that name.' });
  const updatedAt = stamp();
  const batch = db.batch();
  snap.docs.forEach((d) => batch.update(d.ref, { subsection: to, updatedAt, updatedBy: req.user!.email }));
  if (hasSaved) {
    batch.set(ref, {
      subsections: list.subsections.map((s) => (s.section === section && s.name === from ? { section, name: to } : s)),
      audiences: list.audiences.map((a) => (a.section === section && a.subsection === from ? { ...a, subsection: to } : a)),
      updatedAt,
    }, { merge: true });
  }
  await batch.commit();
  clearWidgetIndex();
  res.json({ ok: true, pages: snap.size });
}));

sectionRouter.delete('/stages/:stage/subsections', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const section = cleanSection(req.query.section);
  const name = cleanSection(req.query.name);
  if (!section || !name) return res.status(400).json({ error: 'Choose a sub-section to remove.' });
  const db = getDb()!;
  const pages = await db.collection('pages').where('stage', '==', req.params.stage).where('section', '==', section).where('subsection', '==', name).get();
  const list = await saved(ref);
  const updatedAt = stamp();
  const batch = db.batch();
  pages.docs.forEach((d) => batch.update(d.ref, { subsection: '', updatedAt, updatedBy: req.user!.email }));
  batch.set(ref, {
    subsections: list.subsections.filter((s) => !(s.section === section && s.name === name)),
    audiences: list.audiences.filter((a) => !(a.section === section && a.subsection === name)),
    updatedAt,
  }, { merge: true });
  await batch.commit();
  if (!pages.empty) clearWidgetIndex();
  res.json({ ...(await saved(ref)), pages: pages.size });
}));
