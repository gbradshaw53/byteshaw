/**
 * Imports CompshawV7 curriculum into ByteShaw's pages, in ByteShaw's own
 * London database and bucket:
 *  - V7's built-in curriculum (year groups, sub-sections, widgets), and
 *  - with --school=<file>, a school's own curriculum exported by
 *    export-downe.ts (Downe House), merged into the same year groups.
 * Safe to run again: pages are matched by their source key (v7Key) and
 * widgets by V7 id or identical content, so a re-run only adds what's
 * missing (e.g. widget types ported since) and never overwrites edits.
 *
 *   npx tsx scripts/import-v7.ts [path-to-CompshawV7]      (default E:/CompshawV7-main)
 *     --school=.v7-export/downe-house-school.json   also import that school's pages
 *     --retitle            update titles of imported pages nobody has edited since
 *     --dry-run            only print what would happen
 *     --refresh=id1,id2    replace those imported widgets with a fresh import (or @file: ids in a file)
 */
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import type { CollectionReference, DocumentData } from 'firebase-admin/firestore';
import { initFirebaseAdmin, getDb } from '../server/firebaseAdmin';
import { initFileStorage, getBucket } from '../server/fileStorage';
import { cleanBlocks, slugify } from '../server/pageValidation';
import type { CurriculumBlock } from '../src/content/types';
import { uploadTypeOf } from '../src/content/uploads';
import { widgetPicture } from '../src/widgets/shared/widgetPicture';
import { pageCard } from '../src/content/pageCard';
import { decks, fingerprint, sameWidget, leftOut, lessonPages, missingFiles, plans, skipped } from './v7Plans';
import { addSchoolExport, addV7Default, sortPlans, splitLargePages } from './v7Sources';

dotenv.config();
const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const V7 = args.find((a) => !a.startsWith('--')) ?? 'E:/CompshawV7-main';
const RETITLE = args.includes('--retitle');
const SCHOOL = args.find((a) => a.startsWith('--school='))?.slice(9);
const refreshArg = args.find((a) => a.startsWith('--refresh='))?.slice(10) ?? '';
/** --only-types=assessment,quiz: add only widgets of these types (no new pages without them, nothing else changed). */
const ONLY = new Set((args.find((a) => a.startsWith('--only-types='))?.slice(13) ?? '').split(',').filter(Boolean));
const REFRESH = new Set((refreshArg.startsWith('@') ? readFileSync(refreshArg.slice(1), 'utf8') : refreshArg).split(/[,\s]+/).filter(Boolean));

/** Existing ByteShaw pages that stand in for a V7 sub-section. */
const EXISTING: Record<string, { stage: string; slug: string }> = {
  'year7/Year 7: Digital Citizens/scratch coding': { stage: 'ks3', slug: 'introduction-to-scratch' },
};

async function uniqueSlug(col: CollectionReference, stage: string, base: string) {
  const taken = new Set((await col.where('stage', '==', stage).select('slug').get()).docs.map((d) => d.get('slug')));
  let slug = base || 'page';
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

async function download(url: string, tries = 3): Promise<Buffer> {
  // Wikimedia asks automated clients for a descriptive User-Agent, and rate-limits without one.
  const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'ByteShawLessonImport/1.0 (one-off copy of lesson pictures)' } });
  if (res.status === 429 && tries > 1) {
    await new Promise((r) => setTimeout(r, 5000));
    return download(url, tries - 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/** Adds widgets in their V7 place: each goes before the first kept widget that follows it in the plan (else at the end). */
function inPlanOrder(kept: CurriculumBlock[], add: CurriculumBlock[], plan: CurriculumBlock[]): CurriculumBlock[] {
  const out = [...kept];
  const rank = new Map(plan.map((b, i) => [b.id, i]));
  for (const b of add) {
    const r = rank.get(b.id) ?? Infinity;
    const at = out.findIndex((k) => (rank.get(k.id) ?? -1) > r);
    out.splice(at < 0 ? out.length : at, 0, b);
  }
  return out;
}

async function main() {
  addV7Default(V7);
  const unplaced = SCHOOL ? addSchoolExport(SCHOOL) : [];
  splitLargePages();
  sortPlans();

  initFirebaseAdmin();
  initFileStorage();
  const db = getDb();
  const bucket = getBucket();
  if (!db || !bucket) throw new Error('Firestore or the uploads bucket is not set up (see docs/FIREBASE_SETUP.md).');
  const col = db.collection('pages');
  const now = new Date().toISOString();
  const pageIds = new Map<string, { id: string; slug: string }>();
  let uploaded = 0;
  const failed: string[] = [];

  // Pass 1: make sure every page exists, so lesson cards can link to them.
  // A page with nothing ported yet waits for a later run (no empty pages for visitors).
  const empty = plans.filter((p) => !p.blocks.length && !EXISTING[p.key]);
  for (const p of empty) console.log(`- waiting: ${p.key} (no ported widgets yet)`);
  plans.splice(0, plans.length, ...plans.filter((p) => !empty.includes(p)));

  for (const p of plans) {
    if (ONLY.size && !p.blocks.some((b) => ONLY.has(b.type))) continue;
    let doc = (await col.where('v7Key', '==', p.key).limit(1).get()).docs[0];
    const stand = EXISTING[p.key];
    if (!doc && stand) doc = (await col.where('stage', '==', stand.stage).where('slug', '==', stand.slug).limit(1).get()).docs[0];
    if (doc) {
      pageIds.set(p.key, { id: doc.id, slug: doc.get('slug') });
      continue;
    }
    const slug = await uniqueSlug(col, p.stage, slugify(p.title));
    console.log(`+ page ${p.stage}/${slug}  (${p.section})`);
    if (DRY) {
      pageIds.set(p.key, { id: `dry-${p.key}`, slug });
      continue;
    }
    const ref = await col.add({ stage: p.stage, slug, title: p.title, summary: '', section: p.section, order: 9999, blocks: [], v7Key: p.key, updatedAt: now, updatedBy: 'import-v7' });
    pageIds.set(p.key, { id: ref.id, slug });
  }

  // Card decks: each card opens the page its widget was given.
  for (const p of plans) {
    for (const b of p.blocks) {
      if (b.type === 'widget_link' && b.linkTarget) {
        const key = lessonPages.get(b.linkTarget.widgetId);
        const page = key && pageIds.get(key);
        const lesson = plans.find((x) => x.key === key);
        if (page && lesson) b.linkTarget = { ...b.linkTarget, href: `/learn/${lesson.stage}/${page.slug}` };
        continue;
      }
      if (b.type !== 'card_container') continue;
      const raw = decks.get(b.id) ?? {};
      b.cardContainerData = {
        units: raw.units ?? [],
        cards: (raw.containedBlockIds ?? []).flatMap((id) => {
          const key = lessonPages.get(id);
          const page = key && pageIds.get(key);
          const lesson = plans.find((x) => x.key === key);
          const picture = lesson && lesson.blocks.map(widgetPicture).find(Boolean);
          return page && lesson ? [{ id, title: lesson.title, href: `/learn/${lesson.stage}/${page.slug}`, unitId: raw.unitAllocations?.[id], ...(picture ? { picture } : {}) }] : [];
        }),
      };
    }
  }

  const linked = new Set(plans.flatMap((p) => p.blocks.flatMap((b) => (b.type === 'card_container' ? (decks.get(b.id)?.containedBlockIds ?? []) : b.type === 'widget_link' && b.linkTarget ? [b.linkTarget.widgetId] : []))).map((id) => lessonPages.get(id)).filter((k): k is string => !!k && pageIds.has(k)));

  // Pass 2: files to storage (pictures, and copies of web scripts/pictures), then any missing widgets.
  const saveOnce = async (path: string, contentType: string, bytes: () => Promise<Buffer>) => {
    const file = bucket.file(path);
    if (DRY || (await file.exists())[0]) return;
    await file.save(await bytes(), { contentType, resumable: false, metadata: { cacheControl: 'public, max-age=300' } });
    uploaded++;
  };
  for (const p of plans) {
    if (!pageIds.has(p.key)) continue;
    const { id } = pageIds.get(p.key)!;
    for (const [folder, pics] of p.pictures) {
      for (const pic of pics) await saveOnce(`${folder}/${pic.filename}`, pic.contentType, async () => pic.bytes);
    }
    for (const r of p.remote) {
      await saveOnce(r.path, uploadTypeOf(r.path)!, () => download(r.url)).catch((e) => failed.push(`${r.url} (${(e as Error).message})`));
    }
    if (DRY && !ONLY.size) {
      console.log(`  ${p.key}: ${p.blocks.length} widgets`);
      continue;
    }
    const ref = col.doc(id);
    const current = (id.startsWith('dry-') ? { blocks: [] } : (await ref.get()).data()) as DocumentData;
    const kept = ((current.blocks ?? []) as CurriculumBlock[]).filter((b) => !REFRESH.has(b.id));
    const haveIds = new Set(kept.map((b) => b.id));
    const havePrints = new Set(kept.map(fingerprint));
    const add = p.blocks.filter((b) => (!ONLY.size || ONLY.has(b.type)) && !haveIds.has(b.id) && !havePrints.has(fingerprint(b)) && !kept.some((k) => sameWidget(k, b)));
    // Pages a lesson card links to are reached from the cards, not listed on the stage page.
    if (ONLY.size && !add.length) continue;
    if (DRY) {
      console.log(`  ${p.key}: would add ${add.map((b) => `${b.type} “${b.title}”`).join(', ')}`);
      continue;
    }
    const patch: Record<string, unknown> = ONLY.size ? {} : { v7Key: p.key, section: RETITLE || !current.section ? p.section : current.section, unlisted: linked.has(p.key) };
    if (RETITLE && !EXISTING[p.key] && current.updatedBy === 'import-v7' && current.title !== p.title) {
      patch.title = p.title;
      console.log(`  ${p.key}: title “${current.title}” -> “${p.title}”`);
    }
    const dropped = (current.blocks ?? []).length - kept.length;
    if (add.length || dropped) {
      try {
        patch.blocks = cleanBlocks(inPlanOrder(kept, add, p.blocks));
      } catch (e) {
        console.error(`! ${p.key}: ${(e as Error).message}`);
        continue;
      }
      patch.updatedAt = now;
      patch.updatedBy = 'import-v7';
      console.log(`  ${p.key}: +${add.length} widgets (${add.map((b) => b.type).join(', ')})${dropped ? `, -${dropped} refreshed` : ''}`);
    }
    patch.card = pageCard((patch.blocks as CurriculumBlock[] | undefined) ?? current.blocks ?? []);
    await ref.update(patch);
  }

  // Order: each stage's other pages first, then the imported pages in section order.
  if (!DRY && !ONLY.size) {
    for (const stage of new Set(plans.map((p) => p.stage))) {
      const docs = (await col.where('stage', '==', stage).get()).docs;
      const imported = plans.filter((p) => p.stage === stage).map((p) => pageIds.get(p.key)!.id);
      const others = docs.filter((d) => !imported.includes(d.id)).sort((a, b) => (a.get('order') ?? 0) - (b.get('order') ?? 0)).map((d) => d.id);
      const batch = db.batch();
      [...others, ...imported].forEach((pid, i) => batch.update(col.doc(pid), { order: i }));
      await batch.commit();
    }
  }

  console.log(`\nPages planned: ${plans.length}. Files uploaded: ${uploaded}.`);
  if (skipped.size) console.log(`Not yet ported, so skipped (a re-run adds them once ported):\n  ${[...skipped].sort().join(', ')}`);
  if (leftOut.size) console.log(`Left out (personal or class data): ${[...leftOut].sort().join(', ')}`);
  if (unplaced.length) console.log(`Year groups not placed: ${unplaced.join(', ')}`);
  if (missingFiles.length) console.log(`Files V7 itself doesn't have (they won't load):\n  ${missingFiles.join('\n  ')}`);
  if (failed.length) console.log(`Couldn't copy (these will not load):\n  ${failed.join('\n  ')}`);
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
