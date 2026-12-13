import { Router, type NextFunction, type Request, type Response } from 'express';
import { getDb } from '../firebaseAdmin';
import { requireAdmin } from '../auth';
import { loadBlocks, PageTooBigError, pruneParts, storeBlocks } from '../pageBlocks';
import { cleanBlocks } from '../pageValidation';
import { clearWidgetIndex } from './widgetRoutes';
import { pageCard } from '../../src/content/pageCard';

/**
 * Admins: save one widget straight from the page (no admin mode), e.g. editing
 * a Scheme of Work where it's shown. PUT /api/pages/:id/widgets/:widgetId
 * { block } — the widget replaces the one with that id; the rest of the page
 * is unchanged. Its audience and lock stay as they were.
 */
export const widgetSaveRouter = Router();

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    if (err instanceof PageTooBigError) return res.status(400).json({ error: err.message });
    console.error('[widget-save]', err);
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong on the server.' });
  });

widgetSaveRouter.put('/pages/:id/widgets/:widgetId', requireAdmin, wrap(async (req, res) => {
  const db = getDb();
  if (!db) return res.status(503).json({ error: 'Storage isn’t set up yet.' });
  const { id, widgetId } = req.params;
  const [cleaned] = cleanBlocks([req.body?.block]);
  if (!cleaned || cleaned.id !== widgetId) return res.status(400).json({ error: 'That widget couldn’t be saved.' });

  const ref = db.collection('pages').doc(id);
  const page = await ref.get();
  if (!page.exists) return res.status(404).json({ error: 'Page not found — it may have been deleted.' });
  const blocks = await loadBlocks(db, ref, page.get('blocks'));
  const at = blocks.findIndex((b) => b.id === widgetId);
  if (at < 0) return res.status(404).json({ error: 'That widget isn’t on this page any more. Reload the page.' });
  const old = blocks[at];
  if (cleaned.type !== old.type) return res.status(400).json({ error: 'That widget couldn’t be saved.' });

  const next = { ...cleaned };
  delete next.audience;
  delete next.locked;
  if (old.audience) next.audience = old.audience;
  if (old.locked) next.locked = old.locked;
  const updated = blocks.map((b, i) => (i === at ? next : b));
  const stored = await storeBlocks(ref, updated);
  await ref.update({ blocks: stored, card: pageCard(updated), updatedAt: new Date().toISOString(), updatedBy: req.user!.email });
  pruneParts(ref, stored).catch((err) => console.error('[widget-save] prune', err));
  clearWidgetIndex();
  res.json({ block: next });
}));
