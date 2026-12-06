/**
 * Zip import/export for the HTML widget. Code files are kept in the page so
 * they can be edited; other files go to ByteShaw's file storage when it's set
 * up (like CompshawV7), otherwise small pictures are kept in the page as
 * data: URLs.
 */
import { MAX_CODE_FILES, isValidCodeFileName, type HtmlAsset } from '../../../content/types';
import { MAX_UPLOAD_BYTES, uploadTypeOf } from '../../../content/uploads';
import { INDEX_FILE, isDataUrl, isImageName, languageOf } from './htmlDocument';
import { LINKS_FILE, bundleSiteLinks, unbundleSiteLinks } from './zipLinks';

const MIME: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
  svg: 'image/svg+xml', ico: 'image/x-icon', bmp: 'image/bmp', avif: 'image/avif',
};
/** Pictures bigger than this are skipped: a page can hold 900 KB in all. */
export const MAX_PICTURE_BYTES = 400 * 1024;

export interface ImportResult {
  files: Record<string, string>;
  /** Files for file storage (only when `toStorage`): pictures, sound, fonts… */
  uploads: { name: string; blob: Blob }[];
  notes: string[];
}

/** Code the editor can open; everything else goes to storage when it's available. */
const isCode = (name: string) => ['markup', 'css', 'javascript', 'json'].includes(languageOf(name));

const mimeOf = (name: string) => MIME[name.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream';

/** Makes an uploaded file's name safe to use as a widget file name. */
export function safeFileName(name: string): string {
  return name
    .split('/')
    .map((part) => part.replace(/[^A-Za-z0-9 _.-]/g, '-').replace(/^[^A-Za-z0-9_]+/, ''))
    .filter(Boolean)
    .join('/');
}

export function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** Reads a zip. With `toStorage`, non-code files are returned in `uploads` instead of being kept in the page. */
export async function importZip(blob: Blob, toStorage = false): Promise<ImportResult> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(blob);
  const entries = Object.values(zip.files).filter((f) => !f.dir && !/(^|\/)(__MACOSX|\.)/.test(f.name));
  const pages = entries.filter((f) => /\.html?$/i.test(f.name)).sort((a, b) => {
    const score = (n: string) => (/(^|\/)index\.html?$/i.test(n) ? 0 : 1000) + n.split('/').length;
    return score(a.name) - score(b.name);
  });
  if (!pages.length) throw new Error('That zip has no .html file in it.');
  const base = pages[0].name.includes('/') ? pages[0].name.slice(0, pages[0].name.lastIndexOf('/') + 1) : '';

  const files: Record<string, string> = {};
  const uploads: ImportResult['uploads'] = [];
  const notes: string[] = [];
  // A zip downloaded from ByteShaw: its unchanged byteshaw-lib/ files become links again.
  const linksEntry = zip.file(base + LINKS_FILE);
  const { drop, rewrite } = linksEntry
    ? await unbundleSiteLinks(await linksEntry.async('string'), async (p) => (await zip.file(base + p)?.async('arraybuffer')) ?? null)
    : { drop: new Set<string>(), rewrite: (_n: string, t: string) => t };
  for (const entry of entries) {
    if (!entry.name.startsWith(base) || drop.has(entry.name.slice(base.length))) continue;
    const rel = entry.name === pages[0].name ? INDEX_FILE : safeFileName(entry.name.slice(base.length));
    const lang = languageOf(rel);
    if (toStorage && rel !== INDEX_FILE && !isCode(rel)) {
      if (!isValidCodeFileName(rel) || !uploadTypeOf(rel)) {
        notes.push(`Skipped ${entry.name} (that file type can't be uploaded).`);
        continue;
      }
      const data = await entry.async('blob');
      if (data.size > MAX_UPLOAD_BYTES) notes.push(`Skipped ${rel}: over ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`);
      else uploads.push({ name: rel, blob: data });
      continue;
    }
    if (rel !== INDEX_FILE && (!isValidCodeFileName(rel) || lang === 'text')) {
      notes.push(`Skipped ${entry.name} (only HTML, CSS, JavaScript, JSON and pictures are kept).`);
      continue;
    }
    if (Object.keys(files).length > MAX_CODE_FILES) {
      notes.push(`Stopped at ${MAX_CODE_FILES} files.`);
      break;
    }
    if (lang === 'image') {
      const bytes = await entry.async('uint8array');
      if (bytes.length > MAX_PICTURE_BYTES) {
        notes.push(`Skipped ${rel}: ${Math.round(bytes.length / 1024)} KB is too big (limit ${MAX_PICTURE_BYTES / 1024} KB).`);
        continue;
      }
      files[rel] = await readAsDataUrl(new Blob([bytes as BlobPart], { type: mimeOf(rel) }));
    } else {
      files[rel] = rewrite(rel, await entry.async('string'));
    }
  }
  return { files, uploads, notes };
}

export async function downloadZip(files: Record<string, string>, title: string, assets: HtmlAsset[] = []) {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const a of assets) {
    const res = await fetch(a.url);
    if (res.ok) zip.file(a.filename, await res.blob());
  }
  // Files the lesson loads from ByteShaw (shared scripts, libraries, fonts) go in too, so it works offline.
  const bundled = await bundleSiteLinks(files);
  for (const [name, text] of Object.entries(bundled.files)) {
    if (isDataUrl(text) && isImageName(name)) zip.file(name, text.slice(text.indexOf(',') + 1), { base64: true });
    else zip.file(name, text);
  }
  for (const [name, data] of Object.entries(bundled.extra)) zip.file(name, data);
  if (bundled.links) zip.file(LINKS_FILE, JSON.stringify(bundled.links, null, 2));
  const blob = await zip.generateAsync({ type: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'html-activity'}.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
