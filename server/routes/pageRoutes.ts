import { pageCard } from '../../src/content/pageCard';
import { cleanTheme } from '../../src/content/pageTheme';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { FieldValue, type CollectionReference, type DocumentData } from 'firebase-admin/firestore';
import { getDb, storageProblem } from '../firebaseAdmin';
import { readUser, requireAdmin } from '../auth';
import { uploadsProblem } from '../fileStorage';
import { clearWidgetIndex } from './widgetRoutes';
import { cleanAudience, cleanBlocks, cleanSection, cleanSummary, cleanTitle, slugify, ValidationError } from '../pageValidation';
import { audienceFilter } from '../tenant';
import { loadBlocks, PageTooBigError, pruneParts, storeBlocks, type StoredBlock } from '../pageBlocks';
import { isStage, type CurriculumBlock, type Page, type PageSummary } from '../../src/content/types';

/**
 * Pages live in the Firestore collection `pages` (ByteShaw's own database):
 * one doc per page, { stage, slug, title, summary, order, blocks, updatedAt, updatedBy }.
 * Big widgets are kept in the page's `blockParts` subcollection (server/pageBlocks.ts).
 * Anyone can read; only admins can write.
 */
export const pageRouter = Router();

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    if (err instanceof ValidationError || err instanceof PageTooBigError) return res.status(400).json({ error: err.message });
    console.error('[pages]', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  });

function pages() {
  const db = getDb();
  return db ? db.collection('pages') : null;
}

function toSummary(id: string, d: DocumentData): PageSummary {
  return { id, stage: d.stage, slug: d.slug, title: d.title, summary: d.summary || '', section: d.section || '', ...(d.unlisted === true ? { unlisted: true } : {}), ...(typeof d.audience === 'string' && d.audience ? { audience: d.audience } : {}), ...(d.card ? { card: d.card } : {}), order: d.order ?? 0, updatedAt: d.updatedAt };
}


/** Responds 503 when Firestore isn't set up; returns the collection otherwise. */
function collectionOr503(res: Response) {
  const col = pages();
  if (!col) res.status(503).json({ error: `Page storage isn't set up yet: ${storageProblem()}` });
  return col;
}

async function uniqueSlug(col: CollectionReference, stage: string, base: string, exceptId?: string) {
  const snap = await col.where('stage', '==', stage).select('slug').get();
  const taken = new Set(snap.docs.filter((d) => d.id !== exceptId).map((d) => d.get('slug')));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

// Who am I? (the browser uses this to show the Admin switch)
pageRouter.get('/me', wrap(async (req, res) => {
  const user = await readUser(req);
  res.json({ signedIn: Boolean(user), email: user?.email ?? null, isAdmin: user?.isAdmin ?? false, storageReady: !storageProblem(), uploadsReady: !uploadsProblem() });
}));

// List a stage's pages (no widgets), in order.
pageRouter.get('/pages', wrap(async (req, res) => {
  const col = collectionOr503(res);
  if (!col) return;
  const stage = req.query.stage;
  if (!isStage(stage)) return res.status(400).json({ error: 'Unknown stage.' });
  const snap = await col.where('stage', '==', stage).select('stage', 'slug', 'title', 'summary', 'section', 'unlisted', 'audience', 'card', 'order', 'updatedAt').get();
  let list = snap.docs.map((d) => toSummary(d.id, d.data())).sort((a, b) => a.order - b.order);
  const canSee = await audienceFilter(req);
  list = list.filter((p) => canSee(p.audience));
  res.json(list);
}));

// One page with its widgets.
pageRouter.get('/pages/:stage/:slug', wrap(async (req, res) => {
  const col = collectionOr503(res);
  if (!col) return;
  const { stage, slug } = req.params;
  if (!isStage(stage)) return res.status(404).json({ error: 'Page not found.' });
  const snap = await col.where('stage', '==', stage).where('slug', '==', slug).limit(1).get();
  if (snap.empty) return res.status(404).json({ error: 'Page not found.' });
  const doc = snap.docs[0];
  const page: Page = { ...toSummary(doc.id, doc.data()), blocks: await loadBlocks(doc.ref.firestore, doc.ref, doc.get('blocks')), layout: doc.get('layout') === 'full' ? 'full' : 'icons', ...(doc.get('theme') ? { theme: doc.get('theme') } : {}) };
  const canSee = await audienceFilter(req);
  page.blocks = page.blocks.filter((b) => canSee(b.audience));
  if (!canSee(page.audience)) return res.status(404).json({ error: 'Page not found.' });
  res.json(page);
}));

// Create a page at the end of a stage.
pageRouter.post('/pages', requireAdmin, wrap(async (req, res) => {
  const col = collectionOr503(res);
  if (!col) return;
  const { stage } = req.body ?? {};
  const title = cleanTitle(req.body?.title);
  if (!isStage(stage)) return res.status(400).json({ error: 'Unknown stage.' });
  if (!title) return res.status(400).json({ error: 'Give the page a title.' });
  const existing = await col.where('stage', '==', stage).select('order').get();
  const order = existing.docs.reduce((max, d) => Math.max(max, d.get('order') ?? 0), -1) + 1;
  const slug = await uniqueSlug(col, stage, slugify(title));
  const now = new Date().toISOString();
  const audience = cleanAudience(req.body?.audience);
  const data = { stage, slug, title, summary: cleanSummary(req.body?.summary), section: cleanSection(req.body?.section), ...(audience ? { audience } : {}), order, blocks: [], updatedAt: now, updatedBy: req.user!.email };
  const ref = await col.add(data);
  clearWidgetIndex();
  res.status(201).json({ ...toSummary(ref.id, data), blocks: [] } satisfies Page);
}));

// Save a page's title, summary, widgets, layout and theme.
pageRouter.put('/pages/:id', requireAdmin, wrap(async (req, res) => {
  const col = collectionOr503(res);
  if (!col) return;
  const ref = col.doc(req.params.id);
  const current = await ref.get();
  if (!current.exists) return res.status(404).json({ error: 'Page not found — it may have been deleted.' });
  const title = cleanTitle(req.body?.title);
  if (!title) return res.status(400).json({ error: 'Give the page a title.' });
  const blocks = cleanBlocks(req.body?.blocks);

  // A locked widget can't be removed until it's unlocked.
  const kept = new Set(blocks.map((b) => b.id));
  const lockedRemoved = ((current.get('blocks') || []) as CurriculumBlock[]).find((b) => b.locked && !kept.has(b.id));
  if (lockedRemoved) {
    return res.status(409).json({ error: `“${lockedRemoved.title || 'A locked widget'}” is locked. Unlock it before deleting it.` });
  }

  const layout = req.body?.layout === 'full' ? 'full' : 'icons';
  const updatedAt = new Date().toISOString();
  const card = pageCard(blocks);
  const theme = cleanTheme(req.body?.theme);
  const audience = cleanAudience(req.body?.audience);
  clearWidgetIndex();
  const stored = await storeBlocks(ref, blocks as StoredBlock[]);
  await ref.update({ title, summary: cleanSummary(req.body?.summary), blocks: stored, layout, card, theme: theme ?? FieldValue.delete(), audience: audience ?? FieldValue.delete(), updatedAt, updatedBy: req.user!.email });
  await pruneParts(ref, stored).catch((err) => console.error('[pages] tidying widget parts', err));
  res.json({ ...toSummary(ref.id, { ...current.data(), title, summary: cleanSummary(req.body?.summary), card, audience, updatedAt }), blocks, layout, ...(theme ? { theme } : {}) } satisfies Page);
}));

// Move a page to another section heading on its stage: body { section }.
pageRouter.patch('/pages/:id', requireAdmin, wrap(async (req, res) => {
  const col = collectionOr503(res);
  if (!col) return;
  const ref = col.doc(req.params.id);
  const current = await ref.get();
  if (!current.exists) return res.status(404).json({ error: 'Page not found.' });
  const section = cleanSection(req.body?.section);
  const updatedAt = new Date().toISOString();
  await ref.update({ section, updatedAt, updatedBy: req.user!.email });
  res.json(toSummary(ref.id, { ...current.data(), section, updatedAt }));
}));

// Rename a section heading on a stage: every page under it gets the new heading. Body { from, to }.
pageRouter.put('/stages/:stage/sections/rename', requireAdmin, wrap(async (req, res) => {
  const col = collectionOr503(res);
  if (!col) return;
  const { stage } = req.params;
  if (!isStage(stage)) return res.status(400).json({ error: 'Unknown stage.' });
  const from = cleanSection(req.body?.from);
  const to = cleanSection(req.body?.to);
  if (!from) return res.status(400).json({ error: 'Choose a section to rename.' });
  const snap = await col.where('stage', '==', stage).where('section', '==', from).get();
  if (snap.empty) return res.status(404).json({ error: 'No pages are in that section.' });
  const updatedAt = new Date().toISOString();
  const batch = getDb()!.batch();
  snap.docs.forEach((d) => batch.update(d.ref, { section: to, updatedAt, updatedBy: req.user!.email }));
  await batch.commit();
  clearWidgetIndex();
  res.json({ ok: true, pages: snap.size });
}));

// Delete a page (refused while it has locked widgets).
pageRouter.delete('/pages/:id', requireAdmin, wrap(async (req, res) => {
  const col = collectionOr503(res);
  if (!col) return;
  const ref = col.doc(req.params.id);
  const current = await ref.get();
  if (!current.exists) return res.status(404).json({ error: 'Page not found.' });
  if (((current.get('blocks') || []) as CurriculumBlock[]).some((b) => b.locked)) {
    return res.status(409).json({ error: 'This page has locked widgets. Unlock them before deleting the page.' });
  }
  await pruneParts(ref, []);
  await ref.delete();
  clearWidgetIndex();
  res.json({ ok: true });
}));

// Reorder a stage's pages: body { ids: [...] } in the new order.
pageRouter.put('/stages/:stage/order', requireAdmin, wrap(async (req, res) => {
  const col = collectionOr503(res);
  if (!col) return;
  const { stage } = req.params;
  const ids: unknown = req.body?.ids;
  if (!isStage(stage) || !Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) {
    return res.status(400).json({ error: 'Send the page ids in their new order.' });
  }
  const db = getDb()!;
  const batch = db.batch();
  const snaps = await Promise.all((ids as string[]).map((id) => col.doc(id).get()));
  snaps.forEach((snap, order) => {
    if (snap.exists && snap.get('stage') === stage) batch.update(snap.ref, { order });
  });
  await batch.commit();
  res.json({ ok: true });
}));
