/**
 * Shared scripts for HTML widgets: an inline <script> that is exactly the same
 * in two or more HTML widgets (e.g. the slide-deck engine copied into each
 * lesson deck) is stored once in the uploads bucket as
 * widgets/shared/<content hash>.js and each copy becomes
 * <script src="/uploads/widgets/shared/<hash>.js"></script>.
 *
 * Named by content, so a shared file never changes under a lesson: a lesson
 * whose script is edited simply stops matching and keeps its own copy.
 * Only exact copies are shared, so lessons behave exactly as before.
 */
import { createHash } from 'node:crypto';
import type { CurriculumBlock } from '../src/content/types';

/** Shorter scripts aren't worth a separate download. */
const MIN_LENGTH = 400;
const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;

export const sharedPath = (hash: string) => `widgets/shared/${hash}.js`;
export const sharedUrl = (hash: string) => `/uploads/${sharedPath(hash)}`;
export const hashOf = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16);

/** Plain JavaScript that runs in place: no src, no defer/async (they'd change when it runs), no other script type. */
function shareable(attrs: string, body: string): boolean {
  if (body.length < MIN_LENGTH) return false;
  if (/\b(src|defer|async|nomodule)\b/i.test(attrs)) return false;
  const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1]?.toLowerCase();
  return !type || type === 'text/javascript' || type === 'application/javascript' || type === 'module';
}

/** The HTML texts of an HTML widget: index.html plus any other .html files. */
function htmlTexts(block: CurriculumBlock): { get: () => string; set: (v: string) => void }[] {
  if (block.type !== 'html') return [];
  const out: { get: () => string; set: (v: string) => void }[] = [];
  const app = block.htmlAppData as { html?: string } | undefined;
  if (app && typeof app.html === 'string') out.push({ get: () => app.html!, set: (v) => (app.html = v) });
  for (const name of Object.keys(block.codeFiles ?? {})) {
    if (/\.html?$/i.test(name)) out.push({ get: () => block.codeFiles![name], set: (v) => (block.codeFiles![name] = v) });
  }
  return out;
}

export interface SharePlan {
  /** hash -> script text, for every script to store */
  scripts: Map<string, string>;
  /** widgets changed, as "pageId/blockId" */
  changed: Set<string>;
  /** bytes no longer kept in pages */
  saved: number;
}

/**
 * Finds scripts repeated across widgets and rewrites the blocks in place.
 * `pages` maps a page id to its blocks.
 */
export function shareScripts(pages: Map<string, CurriculumBlock[]>): SharePlan {
  const widgetsUsing = new Map<string, Set<string>>();
  for (const [pageId, blocks] of pages) {
    for (const b of blocks) {
      for (const t of htmlTexts(b)) {
        for (const m of t.get().matchAll(INLINE_SCRIPT)) {
          if (!shareable(m[1], m[2])) continue;
          const h = hashOf(m[2]);
          if (!widgetsUsing.has(h)) widgetsUsing.set(h, new Set());
          widgetsUsing.get(h)!.add(`${pageId}/${b.id}`);
        }
      }
    }
  }
  const shared = new Set([...widgetsUsing].filter(([, w]) => w.size > 1).map(([h]) => h));
  const plan: SharePlan = { scripts: new Map(), changed: new Set(), saved: 0 };
  for (const [pageId, blocks] of pages) {
    for (const b of blocks) {
      for (const t of htmlTexts(b)) {
        const before = t.get();
        const after = before.replace(INLINE_SCRIPT, (tag, attrs: string, body: string) => {
          if (!shareable(attrs, body)) return tag;
          const h = hashOf(body);
          if (!shared.has(h)) return tag;
          plan.scripts.set(h, body);
          const replacement = `<script${attrs} src="${sharedUrl(h)}"></script>`;
          plan.saved += tag.length - replacement.length;
          return replacement;
        });
        if (after !== before) {
          t.set(after);
          plan.changed.add(`${pageId}/${b.id}`);
        }
      }
    }
  }
  return plan;
}
