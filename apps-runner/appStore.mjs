// Where the runner finds each app's code: the server-apps bucket (SERVER_APPS_BUCKET) on Cloud Run, or a
// local folder (SERVER_APPS_DIR) when developing. ByteShaw's main server writes them (server/serverAppStore.ts):
//   apps/<widget id>/current.json   { version, entry, root, uploadedAt }
//   apps/<widget id>/<version>.zip  the uploaded code
import fs from 'node:fs/promises';
import path from 'node:path';
import JSZip from 'jszip';

export const APP_ID = /^[A-Za-z0-9_-]{1,80}$/;
const VERSION = /^[a-f0-9]{16,64}$/;
const MAX_FILES = 3000;
const MAX_UNZIPPED = 150 * 1024 * 1024;

let bucket = null;
const bucketName = (process.env.SERVER_APPS_BUCKET || '').trim().replace(/^gs:\/\//, '');
const localDir = process.env.SERVER_APPS_DIR || '';

async function getBucket() {
  if (!bucket) {
    const { Storage } = await import('@google-cloud/storage');
    bucket = new Storage().bucket(bucketName);
  }
  return bucket;
}

export function storeDescription() {
  return bucketName ? `bucket "${bucketName}"` : localDir ? `folder "${localDir}"` : 'nowhere (set SERVER_APPS_BUCKET or SERVER_APPS_DIR)';
}

/** The object's bytes, or null if it doesn't exist. */
async function read(name) {
  try {
    if (bucketName) {
      const [data] = await (await getBucket()).file(name).download();
      return data;
    }
    if (localDir) return await fs.readFile(path.join(localDir, ...name.split('/')));
  } catch (err) {
    if (err?.code === 404 || err?.code === 'ENOENT') return null;
    throw err;
  }
  return null;
}

/** The app's current version, or null when none has been uploaded. */
export async function currentOf(id) {
  if (!APP_ID.test(id)) return null;
  const raw = await read(`apps/${id}/current.json`);
  if (!raw) return null;
  try {
    const c = JSON.parse(raw.toString('utf8'));
    if (!VERSION.test(c.version) || typeof c.entry !== 'string') return null;
    return { version: c.version, entry: c.entry, root: typeof c.root === 'string' ? c.root : '' };
  } catch {
    return null;
  }
}

/** A safe relative path inside the app's folder (no "..", no absolute paths). */
export function safeRelative(name) {
  const clean = name.replace(/\\/g, '/');
  if (!clean || clean.startsWith('/') || /^[A-Za-z]:/.test(clean) || clean.length > 300) return null;
  const parts = clean.split('/').filter(Boolean);
  if (parts.some((p) => p === '..' || p === '.')) return null;
  return parts.join('/');
}

/** Unzips the app's version into `dir` (dropping the zip's top folder `root`). */
export async function extractTo(id, current, dir) {
  const zipBytes = await read(`apps/${id}/${current.version}.zip`);
  if (!zipBytes) throw new Error('The app’s code is missing from storage. Upload it again.');
  const zip = await JSZip.loadAsync(zipBytes);
  const files = Object.values(zip.files).filter((f) => !f.dir);
  if (files.length > MAX_FILES) throw new Error(`The app has more than ${MAX_FILES} files.`);
  let total = 0;
  for (const f of files) total += f._data?.uncompressedSize ?? 0;
  if (total > MAX_UNZIPPED) throw new Error('The app is too big once unzipped.');
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(dir, { recursive: true });
  for (const f of files) {
    let rel = safeRelative(f.name);
    if (!rel || rel.startsWith('__MACOSX/')) continue;
    if (current.root) {
      if (!rel.startsWith(`${current.root}/`)) continue;
      rel = rel.slice(current.root.length + 1);
    }
    const target = path.join(dir, ...rel.split('/'));
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, await f.async('nodebuffer'));
  }
}
