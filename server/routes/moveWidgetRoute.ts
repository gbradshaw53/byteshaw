import { Router, type NextFunction, type Request, type Response } from 'express';
import { getDb } from '../firebaseAdmin';
import { requireAdmin } from '../auth';
import { loadBlocks, PageTooBigError, pruneParts, storeBlocks } from '../pageBlocks';
import { clearWidgetIndex } from './widgetRoutes';
import { pageCard } from '../../src/content/pageCard';

/**
 * Admins: move a widget from one page to another (any stage or section).
 * POST /api/pages/:id/move-widget { widgetId, toPageId } — the widget is taken
 * off the first page and added at the end of the other, both saved together.
 * Big widgets are stored again under the new page (server/pageBlocks.ts).
 */
export const moveWidgetRouter = Router();

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    if (err instanceof PageTooBigError) return res.status(400).json({ error: err.message });
    console.error('[move-widget]', err);
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong on the server.' });
  });

moveWidgetRouter.post('/pages/:id/move-widget', requireAdmin, wrap(async (req, res) => {
  const db = getDb();
  if (!db) return res.status(503).json({ error: 'Storage isn’t set up yet.' });
  const widgetId = String(req.body?.widgetId || '');
  const toId = String(req.body?.toPageId || '');
  if (!widgetId || !toId) return res.status(400).json({ error: 'Choose a widget and the page to move it to.' });
  if (toId === req.params.id) return res.status(400).json({ error: 'It’s already on that page.' });

  const fromRef = db.collection('pages').doc(req.params.id);
  const toRef = db.collection('pages').doc(toId);
  const [from, to] = await Promise.all([fromRef.get(), toRef.get()]);
  if (!from.exists || !to.exists) return res.status(404).json({ error: 'Page not found — it may have been deleted.' });

  const fromBlocks = await loadBlocks(db, fromRef, from.get('blocks'));
  const widget = fromBlocks.find((b) => b.id === widgetId);
  if (!widget) return res.status(404).json({ error: 'That widget isn’t on this page any more. Reload the page.' });
  const toBlocks = await loadBlocks(db, toRef, to.get('blocks'));
  if (toBlocks.some((b) => b.id === widgetId)) return res.status(400).json({ error: 'The other page already has this widget.' });

  const newFrom = fromBlocks.filter((b) => b.id !== widgetId);
  const newTo = [...toBlocks, widget];
  const [storedFrom, storedTo] = await Promise.all([storeBlocks(fromRef, newFrom), storeBlocks(toRef, newTo)]);
  const updatedAt = new Date().toISOString();
  const updatedBy = req.user!.email;
  const batch = db.batch();
  batch.update(fromRef, { blocks: storedFrom, card: pageCard(newFrom), updatedAt, updatedBy });
  batch.update(toRef, { blocks: storedTo, card: pageCard(newTo), updatedAt, updatedBy });
  await batch.commit();
  pruneParts(fromRef, storedFrom).catch((err) => console.error('[move-widget] prune', err));
  pruneParts(toRef, storedTo).catch((err) => console.error('[move-widget] prune', err));
  clearWidgetIndex();
  res.json({ ok: true, to: { id: toId, stage: to.get('stage'), slug: to.get('slug'), title: to.get('title') } });
}));
