import { Router, type NextFunction, type Request, type Response } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import { getDb, storageProblem } from '../firebaseAdmin';
import { requireAdmin } from '../auth';
import { cleanSection } from '../pageValidation';
import { clearWidgetIndex } from './widgetRoutes';
import { isStage } from '../../src/content/types';

/**
 * Section headings on a stage page (admins). A section is a page's `section`;
 * one with no pages yet is kept in `stages/<stage>.sections`, so it shows in the
 * page manager and the "Change section" list before its first page is added.
 *   GET    /api/stages/:stage/sections          → { sections }   (saved list)
 *   POST   /api/stages/:stage/sections          { name }
 *   PUT    /api/stages/:stage/sections/rename   { from, to }     (pages and the list)
 *   DELETE /api/stages/:stage/sections?name=    (only from the list; pages keep theirs)
 */
export const sectionRouter = Router();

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

async function savedSections(ref: FirebaseFirestore.DocumentReference): Promise<string[]> {
  const list = (await ref.get()).get('sections');
  return Array.isArray(list) ? list.filter((s): s is string => typeof s === 'string' && !!s) : [];
}

sectionRouter.get('/stages/:stage/sections', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  res.set('Cache-Control', 'private, no-store').json({ sections: await savedSections(ref) });
}));

sectionRouter.post('/stages/:stage/sections', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const name = cleanSection(req.body?.name);
  if (!name) return res.status(400).json({ error: 'Give the section a name.' });
  await ref.set({ sections: FieldValue.arrayUnion(name), updatedAt: new Date().toISOString() }, { merge: true });
  res.json({ sections: await savedSections(ref) });
}));

sectionRouter.put('/stages/:stage/sections/rename', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const from = cleanSection(req.body?.from);
  const to = cleanSection(req.body?.to);
  if (!from || !to) return res.status(400).json({ error: 'Give the section’s old and new names.' });
  const db = getDb()!;
  const snap = await db.collection('pages').where('stage', '==', req.params.stage).where('section', '==', from).get();
  const saved = await savedSections(ref);
  if (snap.empty && !saved.includes(from)) return res.status(404).json({ error: 'There is no section with that name.' });
  const updatedAt = new Date().toISOString();
  const batch = db.batch();
  snap.docs.forEach((d) => batch.update(d.ref, { section: to, updatedAt, updatedBy: req.user!.email }));
  if (saved.includes(from)) batch.set(ref, { sections: [...new Set(saved.map((s) => (s === from ? to : s)))], updatedAt }, { merge: true });
  await batch.commit();
  clearWidgetIndex();
  res.json({ ok: true, pages: snap.size });
}));

sectionRouter.delete('/stages/:stage/sections', requireAdmin, wrap(async (req, res) => {
  const ref = stageDoc(req, res);
  if (!ref) return;
  const name = cleanSection(req.query.name);
  await ref.set({ sections: FieldValue.arrayRemove(name), updatedAt: new Date().toISOString() }, { merge: true });
  res.json({ sections: await savedSections(ref) });
}));
