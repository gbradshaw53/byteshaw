/**
 * Works out every page's stage card (picture and counts, see src/content/pageCard.ts)
 * from its widgets. The server does this on each save; run this after a bulk change.
 *   npx tsx scripts/page-cards.ts
 */
import dotenv from 'dotenv';
import { initFirebaseAdmin, getDb } from '../server/firebaseAdmin';
import { pageCard } from '../src/content/pageCard';

dotenv.config();

async function main() {
  initFirebaseAdmin();
  const db = getDb();
  if (!db) throw new Error('Firestore is not set up (see docs/FIREBASE_SETUP.md).');
  const docs = (await db.collection('pages').get()).docs;
  let pictures = 0;
  for (const d of docs) {
    const card = pageCard(d.get('blocks') ?? []);
    if (card.picture) pictures++;
    await d.ref.update({ card });
  }
  console.log(`Updated ${docs.length} pages (${pictures} with a picture).`);
}

main().then(() => process.exit(0), (err) => { console.error(err); process.exit(1); });
