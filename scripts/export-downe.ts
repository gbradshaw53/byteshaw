/**
 * READ-ONLY export of Downe House School's curriculum from Compshaw (V7)'s
 * live database, for import-v7.ts --source=<file>. Reads only the school's
 * year groups ("section"), curriculum pages (and their split "blocks"
 * subcollections), year-group names, and the files those pages' widgets use
 * (lesson HTML and its assets, from V7's media store): never pupils, staff,
 * marks or any other collection, never the files of widgets that hold
 * personal data (photo galleries etc.), and never writes to Compshaw.
 *
 *   npx tsx scripts/export-downe.ts [path-to-CompshawV7] [--out=file]
 *
 * Uses the service-account key named in CompshawV7's .env
 * (GOOGLE_APPLICATION_CREDENTIALS), only for this one-off read; ByteShaw's
 * own server never connects to Compshaw.
 */
import dotenv from 'dotenv';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { createHash } from 'node:crypto';

const args = process.argv.slice(2);
const V7 = args.find((a) => !a.startsWith('--')) ?? 'E:/CompshawV7-main';
const OUT = args.find((a) => a.startsWith('--out='))?.slice(6) ?? path.join(process.cwd(), '.v7-export', 'downe-house-school.json');
const SCHOOL = 'downe-house-school';

const env = dotenv.parse(readFileSync(path.join(V7, '.env')));
const keyFile = env.GOOGLE_APPLICATION_CREDENTIALS;
if (!keyFile) throw new Error('CompshawV7/.env has no GOOGLE_APPLICATION_CREDENTIALS');

const app = initializeApp({ credential: cert(JSON.parse(readFileSync(keyFile, 'utf8'))), projectId: env.FIREBASE_PROJECT_ID }, 'compshaw-read-only');
const db = getFirestore(app, env.FIREBASE_FIRESTORE_DATABASE_ID || 'compshaw-co-uk');
const school = db.collection('schools').doc(SCHOOL);
const bucket = getStorage(app).bucket(env.FIREBASE_STORAGE_BUCKET || `${env.FIREBASE_PROJECT_ID}.firebasestorage.app`);
const FILES_DIR = path.join(path.dirname(OUT), 'files');

/** Widget types whose files are never fetched (pupils' photos, names, results). Matches import-v7's PRIVATE_TYPES. */
const PRIVATE_TYPES = new Set(['stars_of_week', 'gallery', 'staff_welcome', 'group_generator', 'name_picker', 'group_work_teams', 'assessment', 'realtime_exam', 'media', 'markbook']);

/** The places V7 looks for a media path (see CompshawV7 server/mediaRoutes.ts). */
function candidates(ref: string): string[] {
  const rel = decodeURIComponent(ref.replace(/^\/api\/media\//, '')).replace(/___/g, '/').replace(/^\/+/, '');
  const full = rel.startsWith('schools/') ? rel : `schools/${rel}`;
  const parts = full.split('/');
  const out = new Set<string>([rel]);
  for (const sid of [parts[1], SCHOOL, 'compshaw-co-uk', 'default-school']) {
    const p = [...parts];
    p[1] = sid;
    const base = p.join('/');
    out.add(base);
    out.add(base.includes('/assets/') ? base.replace(/\/assets\//g, '/') : base.replace(/\/([^/]+)$/, '/assets/$1'));
  }
  return [...out];
}

let listing: Promise<import('@google-cloud/storage').File[]> | null = null;
/** Every file under the schools whose widgets Downe House uses (listed once). */
function allFiles() {
  listing ??= Promise.all([SCHOOL, 'default-school', 'compshaw-co-uk'].map((s) => bucket.getFiles({ prefix: `schools/${s}/` }).then(([f]) => f))).then((l) => l.flat());
  return listing;
}

/** A V7 media file: Cloud Storage first, then V7's chunked media_files collection. */
async function readMedia(ref: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  for (const c of candidates(ref)) {
    const file = bucket.file(c);
    if ((await file.exists())[0]) {
      const [bytes] = await file.download();
      const [meta] = await file.getMetadata();
      return { bytes, contentType: meta.contentType || 'application/octet-stream' };
    }
  }
  // The sub-section folder may have been renamed since (e.g. "Data Rep." -> "Data_Rep_Numbers"):
  // find the same widget folder and file anywhere, preferring this school and year group, then the newest.
  const want = candidates(ref)[1].split('/');
  const tail = (n: string) => n.split('/').filter((s) => s !== 'assets').slice(-2).join('/');
  const wantTail = tail(want.join('/'));
  const rank = (n: string) => (n.split('/')[1] === SCHOOL ? 2 : 0) + (n.split('/')[2] === want[2] ? 1 : 0);
  const hits = (await allFiles()).filter((f) => tail(f.name) === wantTail).sort((a, b) => rank(b.name) - rank(a.name) || String(b.metadata.updated).localeCompare(String(a.metadata.updated)));
  if (hits[0]) {
    const [bytes] = await hits[0].download();
    return { bytes, contentType: hits[0].metadata.contentType || 'application/octet-stream' };
  }
  for (const c of candidates(ref)) {
    const doc = await db.collection('media_files').doc(c.replace(/\//g, '___')).get();
    if (!doc.exists) continue;
    const meta = doc.data()!;
    const chunks: string[] = [];
    for (let i = 0; i < (meta.totalChunks || 1); i++) chunks.push((await doc.ref.collection('chunks').doc(`chunk_${i}`).get()).get('data') ?? '');
    return { bytes: Buffer.from(chunks.join(''), 'base64'), contentType: meta.contentType || 'application/octet-stream' };
  }
  return null;
}

/** Every media path a widget refers to. */
function mediaRefs(b: Block): string[] {
  const refs = new Set<string>(JSON.stringify(b).match(/\/api\/media\/[^"'\s)\\]+/g) ?? []);
  for (const img of (b.htmlImages ?? []) as { url?: string }[]) if (img.url?.startsWith('schools/')) refs.add(img.url);
  return [...refs];
}

type Block = Record<string, unknown> & { id: string; __splitOrder?: number };

async function main() {
  const sections = (await school.collection('section').get()).docs.map((d) => {
    const s = d.data();
    return { id: d.id, title: s.title ?? '', subtitle: s.subtitle ?? '', order: s.order ?? 0, subSections: (s.subSections ?? []) as string[] };
  });
  const yearGroups = (await school.collection('settings').doc('yearGroups').get()).data() ?? null;

  const pages: Record<string, Block[]> = {};
  for (const d of (await school.collection('curriculum_pages').get()).docs) {
    const data = d.data();
    let blocks = (data.blocks ?? []) as Block[];
    if (data.isSplit || blocks.length === 0) {
      const split = (await d.ref.collection('blocks').get()).docs.map((b) => b.data() as Block);
      if (split.length) blocks = split.sort((a, b) => (a.__splitOrder ?? 0) - (b.__splitOrder ?? 0));
    }
    pages[d.id] = blocks.map(({ __splitOrder: _o, ...b }) => b as Block);
  }

  // The files the (non-private) widgets use.
  mkdirSync(FILES_DIR, { recursive: true });
  const files: Record<string, { file: string; contentType: string } | null> = {};
  const refs = [...new Set(Object.values(pages).flat().filter((b) => !PRIVATE_TYPES.has(String(b.type))).flatMap(mediaRefs))];
  let done = 0;
  for (const ref of refs) {
    const got = await readMedia(ref).catch(() => null);
    if (got) {
      const name = createHash('sha1').update(ref).digest('hex');
      writeFileSync(path.join(FILES_DIR, name), got.bytes);
      files[ref] = { file: name, contentType: got.contentType };
    } else files[ref] = null;
    if (++done % 50 === 0) console.log(`  files: ${done}/${refs.length}`);
  }
  const missing = refs.filter((r) => !files[r]);

  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify({ school: SCHOOL, exportedAt: new Date().toISOString(), yearGroups, sections, pages, files }));
  console.log(`Files: ${refs.length - missing.length} of ${refs.length} found${missing.length ? `; missing:\n  ${missing.join('\n  ')}` : ''}`);
  for (const s of sections.sort((a, b) => a.order - b.order)) console.log(`${s.id}: ${s.title} — ${pages[s.id]?.length ?? 0} widgets`);
  console.log(`\nSaved ${OUT}`);
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
