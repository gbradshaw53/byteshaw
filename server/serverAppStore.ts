import fs from 'fs/promises';
import path from 'path';
import { getStorage } from 'firebase-admin/storage';
import { getAdminApp } from './firebaseAdmin';

/**
 * Server-app code (zips admins upload to "Server app" widgets) lives in its own private bucket,
 * SERVER_APPS_BUCKET (byteshaw-server-apps, London), which the app runner (apps-runner/, its own Cloud Run
 * service) can read but not ByteShaw's other data. When developing without it, a local folder is used.
 *   apps/<widget id>/current.json   { version, entry, root, uploadedAt }
 *   apps/<widget id>/<version>.zip
 */

const FORBIDDEN_BUCKET = /gen-lang-client-0855703165|compshaw/i;
export const LOCAL_APPS_DIR = path.join(process.cwd(), '.server-apps');

export interface CurrentApp {
  version: string;
  entry: string;
  root: string;
  uploadedAt: string;
}

function bucketName(): string {
  return (process.env.SERVER_APPS_BUCKET || '').trim().replace(/^gs:\/\//, '');
}

const isProduction = () => process.env.NODE_ENV === 'production';

/** Why server apps can't be stored ('' when they can). */
export function serverAppsProblem(): string {
  const name = bucketName();
  if (name && FORBIDDEN_BUCKET.test(name)) return `SERVER_APPS_BUCKET "${name}" belongs to Compshaw.`;
  if (name && !getAdminApp()) return 'Firebase Admin is not running.';
  if (!name && isProduction()) return 'SERVER_APPS_BUCKET is not set.';
  return '';
}

function bucket() {
  return getStorage(getAdminApp()!).bucket(bucketName());
}

async function write(name: string, data: Buffer | string, contentType: string) {
  if (bucketName()) {
    await bucket().file(name).save(data, { resumable: false, contentType, metadata: { cacheControl: 'no-store' } });
    return;
  }
  const target = path.join(LOCAL_APPS_DIR, ...name.split('/'));
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, data);
}

/** Stores a new version and makes it the app's current one; older versions are removed. */
export async function saveApp(id: string, zip: Buffer, current: CurrentApp) {
  await write(`apps/${id}/${current.version}.zip`, zip, 'application/zip');
  await write(`apps/${id}/current.json`, JSON.stringify(current), 'application/json');
  await removeOldVersions(id, current.version);
}

async function removeOldVersions(id: string, keep: string) {
  const prefix = `apps/${id}/`;
  if (bucketName()) {
    const [files] = await bucket().getFiles({ prefix });
    await Promise.all(files.filter((f) => f.name.endsWith('.zip') && f.name !== `${prefix}${keep}.zip`).map((f) => f.delete().catch(() => {})));
    return;
  }
  const dir = path.join(LOCAL_APPS_DIR, 'apps', id);
  for (const name of await fs.readdir(dir).catch(() => [] as string[])) {
    if (name.endsWith('.zip') && name !== `${keep}.zip`) await fs.rm(path.join(dir, name), { force: true });
  }
}

/** Takes the app offline (its code is removed). */
export async function removeApp(id: string) {
  const prefix = `apps/${id}/`;
  if (bucketName()) {
    const [files] = await bucket().getFiles({ prefix });
    await Promise.all(files.map((f) => f.delete().catch(() => {})));
    return;
  }
  await fs.rm(path.join(LOCAL_APPS_DIR, 'apps', id), { recursive: true, force: true });
}
