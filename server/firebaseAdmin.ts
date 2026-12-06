import fs from 'fs';
import { cert, getApps, initializeApp, applicationDefault, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

/**
 * Firebase Admin for ByteShaw. ByteShaw keeps its content in its OWN
 * Firestore database (FIRESTORE_DATABASE_ID, default "byteshaw"), never in
 * Compshaw's. Credentials come from FIREBASE_SERVICE_ACCOUNT_KEY (the key
 * JSON pasted as one line) or GOOGLE_APPLICATION_CREDENTIALS (path to the
 * key file). See docs/FIREBASE_SETUP.md.
 */

/** Compshaw's databases — ByteShaw must never read or write these. */
const FORBIDDEN_DATABASES = new Set(['compshaw-co-uk']);

/** Read when called (not at import time), so values from .env are seen. */
export function databaseId(): string {
  return (process.env.FIRESTORE_DATABASE_ID || 'byteshaw').trim();
}

let adminApp: App | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let problem = '';

function projectId(): string | undefined {
  return process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || undefined;
}

function credential() {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (key) return cert(JSON.parse(key));
  const file = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (file && fs.existsSync(file)) return applicationDefault();
  // On Cloud Run (K_SERVICE is set) the service's own account is used: no key file needed.
  if (process.env.K_SERVICE) return applicationDefault();
  return null;
}

export function initFirebaseAdmin() {
  const DATABASE_ID = databaseId();
  if (FORBIDDEN_DATABASES.has(DATABASE_ID)) {
    problem = `FIRESTORE_DATABASE_ID "${DATABASE_ID}" is Compshaw's database. ByteShaw needs its own database.`;
    console.error(`[Firebase Admin] ${problem}`);
    return;
  }
  if (!projectId()) {
    problem = 'FIREBASE_PROJECT_ID is not set.';
    console.warn(`[Firebase Admin] Not started: ${problem} Pages can't be loaded or saved.`);
    return;
  }
  try {
    const cred = credential();
    // Local testing against the Firebase emulators needs no key.
    const usingEmulators = Boolean(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST);
    if (!cred && !usingEmulators) {
      problem = 'No service-account key (FIREBASE_SERVICE_ACCOUNT_KEY or GOOGLE_APPLICATION_CREDENTIALS).';
      console.warn(`[Firebase Admin] Not started: ${problem}`);
      return;
    }
    const app: App = getApps()[0] ?? initializeApp(cred ? { credential: cred, projectId: projectId() } : { projectId: projectId() });
    if (usingEmulators) console.log('[Firebase Admin] Using the local Firebase emulators');
    adminApp = app;
    auth = getAuth(app);
    db = getFirestore(app, DATABASE_ID);
    db.settings({ ignoreUndefinedProperties: true });
    console.log(`[Firebase Admin] Project ${projectId()}, Firestore database "${DATABASE_ID}"`);
  } catch (err) {
    problem = `Could not start Firebase Admin: ${(err as Error).message}`;
    console.error(`[Firebase Admin] ${problem}`);
  }
}

export function getAdminApp(): App | null {
  return adminApp;
}

export function getAdminAuth(): Auth | null {
  return auth;
}

export function getDb(): Firestore | null {
  return db;
}

/** Why Firestore isn't available ('' when it is). */
export function storageProblem(): string {
  return db ? '' : problem || 'Firestore is not configured.';
}
