/**
 * Stores scripts that are repeated across HTML widgets once, in the uploads
 * bucket, and points the widgets at them (see scripts/sharedScripts.ts).
 * Run after an import:
 *   npx tsx scripts/share-scripts.ts --dry-run   (only report)
 *   npx tsx scripts/share-scripts.ts
 * Pages it changes are first backed up to .v7-export/backups/.
 */
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { initFirebaseAdmin, getDb } from '../server/firebaseAdmin';
import { initFileStorage, getBucket } from '../server/fileStorage';
import type { CurriculumBlock } from '../src/content/types';
import { sharedPath, shareScripts } from './sharedScripts';

dotenv.config();
const dryRun = process.argv.includes('--dry-run');

async function main() {
  initFirebaseAdmin();
  initFileStorage();
  const db = getDb();
  const bucket = getBucket();
  if (!db || !bucket) throw new Error('Firestore and the uploads bucket must be set up (see docs/FIREBASE_SETUP.md).');

  const docs = (await db.collection('pages').get()).docs;
  const original = new Map(docs.map((d) => [d.id, d.get('blocks') as CurriculumBlock[] ?? []]));
  const pages = new Map([...original].map(([id, blocks]) => [id, structuredClone(blocks)]));
  const plan = shareScripts(pages);
  const changedPages = new Set([...plan.changed].map((k) => k.split('/')[0]));

  console.log(`${plan.scripts.size} shared scripts (${Math.round([...plan.scripts.values()].reduce((n, s) => n + s.length, 0) / 1024)} KB, downloaded once each);`);
  console.log(`${plan.changed.size} widgets on ${changedPages.size} pages use them; pages get ${Math.round(plan.saved / 1024)} KB smaller.`);
  if (dryRun || !changedPages.size) return;

  const dir = path.join('.v7-export', 'backups');
  fs.mkdirSync(dir, { recursive: true });
  const backup = path.join(dir, `share-scripts-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(backup, JSON.stringify(Object.fromEntries([...changedPages].map((id) => [id, original.get(id)]))));
  console.log(`Backed up the ${changedPages.size} pages to ${backup}`);

  for (const [hash, text] of plan.scripts) {
    const file = bucket.file(sharedPath(hash));
    const [exists] = await file.exists();
    if (!exists) {
      await file.save(text, {
        contentType: 'text/javascript; charset=utf-8',
        metadata: { cacheControl: 'public, max-age=31536000, immutable' },
      });
    }
  }
  for (const id of changedPages) await db.collection('pages').doc(id).update({ blocks: pages.get(id) });
  console.log('Done.');
}

main().then(() => process.exit(0), (err) => { console.error(err); process.exit(1); });
