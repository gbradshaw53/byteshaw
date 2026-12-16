import { Router, type Request, type Response } from 'express';
import { getDb } from '../firebaseAdmin';
import { audienceFilter } from '../tenant';
import type { CurriculumBlock } from '../../src/content/types';
import { loadBlocks } from '../pageBlocks';

/**
 * Where is a widget? Links made in V7 (Scheme of Work, lesson plans, learning
 * paths) point at a widget id, and the widget may be on any page. The server
 * keeps a small id → page index, rebuilt at most every 10 minutes (or after a
 * page is saved on this instance), so these links cost few Firestore reads.
 */
export interface WidgetWhere {
  href: string;
  title: string;
  type: string;
  /** The page it's on: title, stage, section (for the Teachers list). */
  page: { title: string; stage: string; section: string; order: number };
  /** School id when the widget or its page shows only on that school's sub-domain. */
  audience?: string;
  /** A lesson-card deck's lessons (card_container), for the Teachers page. */
  lessons?: Lesson[];
}

export interface Lesson { id: string; title: string; summary?: string; href: string; picture?: string; unit?: string }

const MAX_AGE_MS = 10 * 60 * 1000;
let index: Map<string, WidgetWhere> | null = null;
let builtAt = 0;
let building: Promise<Map<string, WidgetWhere>> | null = null;

/** Call after a page is saved or deleted so the next lookup rebuilds. */
export function clearWidgetIndex() {
  index = null;
  fullCache.clear();
}

/** Whole widgets of a few types (e.g. every Scheme of Work), with the page each is on; rebuilt after a save. */
const fullCache = new Map<string, Promise<{ pageId: string; audience?: string; block: CurriculumBlock }[]>>();
// Schemes of work, and year planners (a weekly planner's "Sync from Year Planner" reads the site's year planner).
const FULL_TYPES = new Set(['scheme_of_work', 'year_planner']);

async function fullBlocks(type: string) {
  const db = getDb();
  if (!db) return [];
  const out: { pageId: string; audience?: string; block: CurriculumBlock }[] = [];
  const snap = await db.collection('pages').select('blocks', 'audience').get();
  for (const doc of snap.docs) {
    const stubs = (doc.get('blocks') || []) as CurriculumBlock[];
    if (!stubs.some((b) => b?.type === type)) continue;
    const full = await loadBlocks(db, doc.ref, stubs);
    for (const b of full) if (b.type === type) out.push({ pageId: doc.id, block: b, ...((doc.get('audience') || b.audience) ? { audience: doc.get('audience') || b.audience } : {}) });
  }
  return out;
}

/** The lessons in a lesson-card deck, with their unit's name. */
function deckLessons(b: CurriculumBlock): Lesson[] {
  const d = b.cardContainerData;
  if (!d?.cards?.length) return [];
  const units = new Map((d.units ?? []).map((u) => [u.id, u.name]));
  return d.cards.filter((c) => c?.href && c.title).map((c) => ({
    id: c.id, title: c.title, href: c.href,
    ...(c.summary ? { summary: c.summary } : {}),
    ...(c.picture ? { picture: c.picture } : {}),
    ...(c.unitId && units.get(c.unitId) ? { unit: units.get(c.unitId) } : {}),
  }));
}

async function buildIndex(): Promise<Map<string, WidgetWhere>> {
  const db = getDb();
  const map = new Map<string, WidgetWhere>();
  if (!db) return map;
  const snap = await db.collection('pages').select('stage', 'slug', 'title', 'section', 'order', 'audience', 'blocks').get();
  for (const doc of snap.docs) {
    const { stage, slug, title, section, order, audience: pageAudience } = doc.data();
    const href = `/learn/${stage}/${slug}`;
    const page = { title: title || '', stage, section: section || '', order: order ?? 0 };
    for (const b of (doc.get('blocks') || []) as CurriculumBlock[]) {
      // A "widget_link" tile only points at the real widget: never list it as its home.
      if (!b?.id || b.type === 'widget_link') continue;
      const audience = pageAudience || b.audience || undefined;
      const lessons = b.type === 'card_container' ? deckLessons(b) : undefined;
      if (!map.has(b.id)) map.set(b.id, { href, title: b.title || '', type: b.type, page, ...(audience ? { audience } : {}), ...(lessons?.length ? { lessons } : {}) });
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
    const canSee = await audienceFilter(req);
    const out: Record<string, WidgetWhere> = {};
    for (const id of ids) {
      const w = map.get(id);
      if (w && canSee(w.audience)) out[id] = w;
    }
    res.set('Cache-Control', 'private, max-age=300').json(out);
  } catch (err) {
    console.error('[widgets]', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  }
});

// GET /api/widgets/by-type?types=scheme_of_work,lesson_planner → [{ id, ...where }] the visitor can see (Teachers page).
widgetRouter.get('/widgets/by-type', async (req: Request, res: Response) => {
  try {
    const types = new Set(String(req.query.types || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 20));
    const canSee = await audienceFilter(req);
    const out = [...(await getIndex()).entries()].filter(([, w]) => types.has(w.type) && canSee(w.audience)).map(([id, w]) => ({ id, ...w }));
    res.set('Cache-Control', 'private, max-age=120').json(out);
  } catch (err) {
    console.error('[widgets]', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  }
});

// GET /api/widgets/all → every widget the visitor can see: [{ id, title, type, page }] (the Scheme of Work / lesson plan link picker).
widgetRouter.get('/widgets/all', async (req: Request, res: Response) => {
  try {
    const canSee = await audienceFilter(req);
    const out = [...(await getIndex()).entries()]
      .filter(([, w]) => w.type !== 'divider' && canSee(w.audience))
      .map(([id, w]) => ({ id, title: w.title, type: w.type, page: w.page }));
    res.set('Cache-Control', 'private, max-age=120').json(out);
  } catch (err) {
    console.error('[widgets]', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  }
});

// GET /api/widgets/full?type=scheme_of_work → [{ pageId, block }]: every such widget in full (year/weekly planners and
// lesson plans look Schemes of Work up by id, as V7 did with all its pages loaded).
widgetRouter.get('/widgets/full', async (req: Request, res: Response) => {
  try {
    const type = String(req.query.type || '');
    if (!FULL_TYPES.has(type)) return res.status(400).json({ error: 'Not available for that widget type.' });
    let list = fullCache.get(type);
    if (!list) {
      list = fullBlocks(type);
      fullCache.set(type, list);
      list.catch(() => fullCache.delete(type));
    }
    const canSee = await audienceFilter(req);
    res.set('Cache-Control', 'no-cache').json((await list).filter((w) => canSee(w.audience)).map(({ pageId, block }) => ({ pageId, block })));
  } catch (err) {
    console.error('[widgets]', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  }
});

// GET /api/widgets/lessons → every lesson (from lesson-card decks) the visitor can see, with its deck and page (Teachers page).
widgetRouter.get('/widgets/lessons', async (req: Request, res: Response) => {
  try {
    const canSee = await audienceFilter(req);
    const out = [...(await getIndex()).entries()]
      .filter(([, w]) => w.lessons && canSee(w.audience))
      .flatMap(([deckId, w]) => w.lessons!.map((l) => ({ ...l, deck: { id: deckId, title: w.title, href: w.href }, page: w.page, ...(w.audience ? { audience: w.audience } : {}) })));
    res.set('Cache-Control', 'private, max-age=120').json(out);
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
    if (!w || !(await audienceFilter(req))(w.audience)) return res.redirect(302, '/');
    res.redirect(302, `${w.href}?open=${encodeURIComponent(req.params.id)}`);
  } catch {
    res.redirect(302, '/');
  }
});
