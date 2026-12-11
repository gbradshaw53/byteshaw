import { createHash } from 'node:crypto';
import type { DocumentReference, Firestore } from 'firebase-admin/firestore';
import type { CurriculumBlock } from '../src/content/types';

/**
 * Big pages, stored in Firestore like CompshawV7's split pages. A Firestore
 * document holds at most 1 MiB, so a widget bigger than BIG_BYTES (as JSON) is
 * kept in the page's `blockParts` subcollection, cut into pieces of at most
 * PART_BYTES (one document each). The page document's `blocks` list keeps the
 * widget's place with a small stand-in: its id, type, title and other small
 * fields, plus `stored: { key, parts }`. The pages API puts the full widgets
 * back before sending a page out, so the browser never sees the difference.
 *
 * Part documents are named after the widget's content (`<widget id>-<hash>-<n>`),
 * so saving a page again only writes the widgets that changed; parts no longer
 * used are deleted after each save.
 */

const BIG_BYTES = 40 * 1024;
const PART_BYTES = 700 * 1024;
/** Small fields kept in the stand-in (title, type, picture…) so lists and the widget index still work. */
const STUB_FIELD_MAX = 2000;
/** The page document's own limit, leaving room for its other fields. */
const MAX_DOC_BYTES = 900 * 1024;

export interface StoredRef { key: string; parts: number }
export type StoredBlock = CurriculumBlock & { stored?: StoredRef };

const STORED_KEY = /^[A-Za-z0-9_-]{1,120}$/;
export function isStoredRef(v: unknown): v is StoredRef {
  const r = v as StoredRef;
  return !!r && typeof r === 'object' && typeof r.key === 'string' && STORED_KEY.test(r.key) && Number.isInteger(r.parts) && r.parts > 0 && r.parts < 100;
}

const bytes = (v: unknown) => Buffer.byteLength(JSON.stringify(v) ?? '', 'utf8');
const safe = (s: string) => s.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80);
const partsOf = (page: DocumentReference) => page.collection('blockParts');

/** Full widgets already read, by key (keys name their content, so they never change). */
const cache = new Map<string, CurriculumBlock>();
let cachedBytes = 0;
const CACHE_MAX_BYTES = 64 * 1024 * 1024;
function remember(key: string, block: CurriculumBlock, size: number) {
  if (cache.has(key)) return;
  cache.set(key, block);
  cachedBytes += size;
  while (cachedBytes > CACHE_MAX_BYTES && cache.size > 1) {
    const oldest = cache.keys().next().value as string;
    cachedBytes -= bytes(cache.get(oldest));
    cache.delete(oldest);
  }
}

export class PageTooBigError extends Error {}

/** Splits a string into pieces of at most `max` UTF-8 bytes (never inside a character). */
function cut(text: string, max: number): string[] {
  const out: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(text.length, start + max);
    while (Buffer.byteLength(text.slice(start, end), 'utf8') > max) end = start + Math.floor((end - start) * 0.9);
    if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1])) end--; // keep surrogate pairs together
    out.push(text.slice(start, end));
    start = end;
  }
  return out;
}

/**
 * Writes the big widgets' parts and returns what the page document's `blocks` should hold.
 * Call before updating the page document; call pruneParts after it.
 */
export async function storeBlocks(page: DocumentReference, blocks: StoredBlock[]): Promise<StoredBlock[]> {
  const out: StoredBlock[] = [];
  for (const block of blocks) {
    // Already a stand-in (scripts that read and re-save the stored document): keep it.
    if (isStoredRef(block.stored)) {
      out.push(block);
      continue;
    }
    const { stored: _drop, ...full } = block;
    const json = JSON.stringify(full);
    if (Buffer.byteLength(json, 'utf8') < BIG_BYTES) {
      out.push(full as StoredBlock);
      continue;
    }
    const key = `${safe(full.id)}-${createHash('sha256').update(json).digest('hex').slice(0, 16)}`;
    const pieces = cut(json, PART_BYTES);
    const first = partsOf(page).doc(`${key}-0`);
    if (!(await first.get()).exists) {
      // Last part first, so a reader never finds part 0 without the rest.
      for (let i = pieces.length - 1; i >= 0; i--) {
        await partsOf(page).doc(`${key}-${i}`).set({ blockId: full.id, key, index: i, parts: pieces.length, data: pieces[i] });
      }
    }
    remember(key, full as CurriculumBlock, json.length);
    const stub: Record<string, unknown> = { id: full.id, type: full.type, title: full.title ?? '', content: '', stored: { key, parts: pieces.length } };
    for (const [k, value] of Object.entries(full)) {
      if (!(k in stub) && value !== undefined && bytes(value) <= STUB_FIELD_MAX) stub[k] = value;
    }
    out.push(stub as unknown as StoredBlock);
  }
  const size = bytes(out);
  if (size > MAX_DOC_BYTES) {
    throw new PageTooBigError(`This page has too many widgets to save (${Math.round(size / 1024)} KB of widget details, limit 900 KB). Split it into two pages.`);
  }

  return out;
}

/** Puts the full widgets back in place of their stand-ins. */
export async function loadBlocks(db: Firestore, page: DocumentReference, stored: StoredBlock[] | undefined): Promise<CurriculumBlock[]> {
  const list = stored ?? [];
  const missing = list.filter((b) => isStoredRef(b.stored) && !cache.has(b.stored.key));
  if (missing.length) {
    const refs = missing.flatMap((b) => Array.from({ length: b.stored!.parts }, (_, i) => partsOf(page).doc(`${b.stored!.key}-${i}`)));
    const snaps = await db.getAll(...refs);
    const byId = new Map(snaps.map((s) => [s.id, s]));
    for (const b of missing) {
      const { key, parts } = b.stored!;
      const pieces = Array.from({ length: parts }, (_, i) => byId.get(`${key}-${i}`)?.get('data'));
      if (pieces.some((p) => typeof p !== 'string')) {
        console.error(`[pages] missing parts for widget ${b.id} (${key}) on page ${page.id}`);
        continue;
      }
      const json = pieces.join('');
      remember(key, JSON.parse(json) as CurriculumBlock, json.length);
    }
  }
  return list.map((b) => {
    const { stored, ...stub } = b;
    if (!isStoredRef(stored)) return stub as CurriculumBlock;
    const full = cache.get(stored.key);
    // The stand-in may have been changed since (e.g. locked), so its small fields win.
    return full ? ({ ...full, ...stub, content: full.content } as CurriculumBlock) : (stub as CurriculumBlock);
  });
}

/** Deletes parts the page no longer uses (after a save), or all of them (keep = []). */
export async function pruneParts(page: DocumentReference, keep: StoredBlock[]): Promise<void> {
  const used = new Set(keep.map((b) => (isStoredRef(b.stored) ? b.stored.key : '')).filter(Boolean));
  const snap = await partsOf(page).select('key').get();
  await Promise.all(snap.docs.filter((d) => !used.has(d.get('key'))).map((d) => d.ref.delete()));
}
