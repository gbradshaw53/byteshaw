import { Router, type Request, type Response } from 'express';
import { getDb } from '../firebaseAdmin';
import type { CurriculumBlock } from '../../src/content/types';

/**
 * Where is a widget? Links made in V7 (Scheme of Work, lesson plans, learning
 * paths) point at a widget id, and the widget may be on any page. The server
 * keeps a small id → page index, rebuilt at most every 10 minutes (or after a
 * page is saved on this instance), so these links cost few Firestore reads.
 */
export interface WidgetWhere { href: string; title: string; type: string }

const MAX_AGE_MS = 10 * 60 * 1000;
let index: Map<string, WidgetWhere> | null = null;
let builtAt = 0;
let building: Promise<Map<string, WidgetWhere>> | null = null;

/** Call after a page is saved or deleted so the next lookup rebuilds. */
export function clearWidgetIndex() {
  index = null;
}

async function buildIndex(): Promise<Map<string, WidgetWhere>> {
  const db = getDb();
  const map = new Map<string, WidgetWhere>();
  if (!db) return map;
  const snap = await db.collection('pages').select('stage', 'slug', 'blocks').get();
  for (const doc of snap.docs) {
    const { stage, slug } = doc.data();
    const href = `/learn/${stage}/${slug}`;
    for (const b of (doc.get('blocks') || []) as CurriculumBlock[]) {
      // A "widget_link" tile only points at the real widget: never list it as its home.
      if (!b?.id || b.type === 'widget_link') continue;
      if (!map.has(b.id)) map.set(b.id, { href, title: b.title || '', type: b.type });
    }
  }
  return map;
}

async function getIndex() {
  if (index && Date.now() - builtAt < MAX_AGE_MS) return index;
  building ??= buildIndex().then((m) => {
    index = m;
    builtAt = Date.now();
    return m;
  }).finally(() => { building = null; });
  return building;
}

export const widgetRouter = Router();

// GET /api/widgets/where?ids=a,b,c → { a: { href, title, type }, ... } (unknown ids left out)
widgetRouter.get('/widgets/where', async (req: Request, res: Response) => {
  try {
    const ids = String(req.query.ids || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 200);
    const map = await getIndex();
    const out: Record<string, WidgetWhere> = {};
    for (const id of ids) {
      const w = map.get(id);
      if (w) out[id] = w;
    }
    res.set('Cache-Control', 'public, max-age=300').json(out);
  } catch (err) {
    console.error('[widgets]', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  }
});

/** /w/<widget id> — a short link that opens the widget on its page. */
export const widgetShortLinkRouter = Router();
widgetShortLinkRouter.get('/w/:id', async (req: Request, res: Response) => {
  try {
    const w = (await getIndex()).get(req.params.id);
    if (!w) return res.redirect(302, '/');
    res.redirect(302, `${w.href}?open=${encodeURIComponent(req.params.id)}`);
  } catch {
    res.redirect(302, '/');
  }
});
