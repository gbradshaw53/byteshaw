import { getStorage } from 'firebase-admin/storage';
import { getAdminApp } from './firebaseAdmin';

/**
 * ByteShaw's file uploads live in its OWN Cloud Storage bucket
 * (STORAGE_BUCKET, e.g. byteshaw-site-uploads), never Compshaw's. The bucket
 * is private: only this server reads and writes it, and it serves files to
 * readers at /uploads/<path>.
 */

/** Compshaw's buckets: ByteShaw must never use these. */
const FORBIDDEN_BUCKET = /gen-lang-client-0855703165|compshaw/i;

type Bucket = ReturnType<ReturnType<typeof getStorage>['bucket']>;

let bucket: Bucket | null = null;
let problem = '';

export function initFileStorage() {
  const name = (process.env.STORAGE_BUCKET || '').trim().replace(/^gs:\/\//, '');
  if (!name) {
    problem = 'STORAGE_BUCKET is not set, so uploads are switched off.';
    console.warn(`[Storage] ${problem}`);
    return;
  }
  if (FORBIDDEN_BUCKET.test(name)) {
    problem = `STORAGE_BUCKET "${name}" belongs to Compshaw. ByteShaw needs its own bucket.`;
    console.error(`[Storage] ${problem}`);
    return;
  }
  const app = getAdminApp();
  if (!app) {
    problem = 'Firebase Admin is not running, so uploads are switched off.';
    console.warn(`[Storage] ${problem}`);
    return;
  }
  bucket = getStorage(app).bucket(name);
  console.log(`[Storage] Uploads go to bucket "${name}"${process.env.FIREBASE_STORAGE_EMULATOR_HOST ? ' (emulator)' : ''}`);
}

export function getBucket(): Bucket | null {
  return bucket;
}

/** Why uploads aren't available ('' when they are). */
export function uploadsProblem(): string {
  return bucket ? '' : problem || 'File storage is not configured.';
}
