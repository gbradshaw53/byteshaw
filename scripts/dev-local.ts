/**
 * `npm run dev:local` — ByteShaw with admin mode, no cloud needed.
 *
 * Starts Firebase's local emulators (Firestore, sign-in, storage), makes a ready-made
 * admin account, then runs the ByteShaw dev server pointed at them. Pages are
 * kept in local-data/emulator between runs. Press Ctrl+C once to stop (it
 * saves the data first). Needs Java and the Firebase CLI (`npm i -g firebase-tools`).
 */
import { spawn, type ChildProcess } from 'child_process';
import fs from 'fs';
import path from 'path';

const PROJECT = 'demo-byteshaw'; // "demo-" projects never touch the real Firebase.
const AUTH_HOST = '127.0.0.1:9199';
const FIRESTORE_HOST = '127.0.0.1:8181';
const STORAGE_HOST = '127.0.0.1:9299';
export const LOCAL_ADMIN = { email: 'admin@byteshaw.local', password: 'byteshaw-admin' };
const DATA_DIR = path.join(process.cwd(), 'local-data', 'emulator');

const children: ChildProcess[] = [];

function run(cmd: string, args: string[], env: NodeJS.ProcessEnv = process.env, label = cmd) {
  const child = spawn(cmd, args, { env, stdio: 'inherit', shell: process.platform === 'win32' });
  child.on('error', (err) => {
    console.error(`[dev:local] Couldn't start ${label}: ${err.message}`);
    process.exit(1);
  });
  children.push(child);
  return child;
}

async function waitFor(url: string, name: string, seconds = 90) {
  for (let i = 0; i < seconds * 2; i++) {
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error(`${name} didn't start within ${seconds} seconds.`);
}

/** Creates the local admin account (verified email) if it isn't there yet. */
async function ensureAdmin() {
  const base = `http://${AUTH_HOST}/identitytoolkit.googleapis.com/v1`;
  const signIn = await fetch(`${base}/accounts:signInWithPassword?key=local`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...LOCAL_ADMIN, returnSecureToken: true }),
  });
  if (signIn.ok) return;
  const res = await fetch(`http://${AUTH_HOST}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
    body: JSON.stringify({ ...LOCAL_ADMIN, emailVerified: true, displayName: 'Local admin' }),
  });
  if (!res.ok) throw new Error(`Couldn't create the local admin account: ${await res.text()}`);
}

async function main() {
  fs.mkdirSync(path.dirname(DATA_DIR), { recursive: true });
  const importArgs = fs.existsSync(path.join(DATA_DIR, 'firebase-export-metadata.json')) ? ['--import', DATA_DIR] : [];
  console.log('[dev:local] Starting the Firebase emulators (Firestore, sign-in and file storage)…');
  const emulators = run('firebase', ['emulators:start', '--only', 'firestore,auth,storage', '--project', PROJECT, ...importArgs, '--export-on-exit', DATA_DIR], process.env, 'the Firebase emulators (is firebase-tools installed?)');
  emulators.on('exit', (code) => {
    children.forEach((c) => c !== emulators && c.kill());
    process.exit(code ?? 0);
  });

  await waitFor(`http://${AUTH_HOST}/`, 'The sign-in emulator');
  await waitFor(`http://${FIRESTORE_HOST}/`, 'The Firestore emulator');
  await ensureAdmin();

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    FIREBASE_PROJECT_ID: PROJECT,
    FIRESTORE_DATABASE_ID: 'byteshaw',
    FIRESTORE_EMULATOR_HOST: FIRESTORE_HOST,
    FIREBASE_AUTH_EMULATOR_HOST: AUTH_HOST,
    FIREBASE_STORAGE_EMULATOR_HOST: STORAGE_HOST,
    STORAGE_BUCKET: `${PROJECT}.appspot.com`,
    ADMIN_EMAILS: [process.env.ADMIN_EMAILS, LOCAL_ADMIN.email].filter(Boolean).join(','),
    // The browser signs in against the emulator; these values are placeholders.
    VITE_FIREBASE_API_KEY: 'local-emulator',
    VITE_FIREBASE_AUTH_DOMAIN: `${PROJECT}.firebaseapp.com`,
    VITE_FIREBASE_PROJECT_ID: PROJECT,
    VITE_FIREBASE_APP_ID: '1:000000000000:web:local',
    VITE_FIREBASE_AUTH_EMULATOR_HOST: AUTH_HOST,
  };
  console.log(`\n[dev:local] Local admin login: ${LOCAL_ADMIN.email} / ${LOCAL_ADMIN.password}\n`);
  run('npx', ['tsx', 'server.ts'], env, 'the ByteShaw server');
}

// Ctrl+C reaches the emulators too; they save the data, exit, and we follow.
process.on('SIGINT', () => console.log('\n[dev:local] Stopping — saving local pages…'));

main().catch((err) => {
  console.error(`[dev:local] ${err.message}`);
  children.forEach((c) => c.kill());
  process.exit(1);
});
