/**
 * A V7 HTML widget as a ByteShaw one. V7 keeps a widget's page in its media
 * store (content = "/api/media/..."), its code files (style.css, game.js…) in
 * codeFiles, and pictures etc. as assets (htmlImages). ByteShaw keeps the page
 * in htmlAppData.html, small code files in codeFiles, and everything else in
 * its bucket under widgets/<id>/ (see src/widgets/interactive/html).
 * Fonts, web scripts/pictures and email addresses are dealt with on the way.
 */
import { createHash } from 'node:crypto';
import type { CurriculumBlock, HtmlAsset } from '../src/content/types';
import { isValidCodeFileName } from '../src/content/types';
import { uploadTypeOf, uploadUrl } from '../src/content/uploads';
import { localiseRemoteFiles, removeEmails, type RemoteFile } from './v7Assets';
import { extractPictures, fixMultilineStrings, localiseFonts, pickLessonHtml, type Picture } from './v7Lessons';

export interface MediaFile {
  bytes: Buffer;
  contentType: string;
}
/** Finds a V7 media file ("/api/media/..." or "schools/...") in the export; set by the school source. */
let media: (ref: string) => MediaFile | null = () => null;
export function setMediaLookup(fn: typeof media) {
  media = fn;
}

const TEXT_FILE = /\.(css|js|mjs|json|txt|csv|svg|html?)$/i;
const MAX_INLINE_CODE = 120_000; // bigger code files go to the bucket, so the page stays under its size limit

function cleanText(text: string): { text: string; remote: RemoteFile[] } {
  const r = localiseRemoteFiles(removeEmails(localiseFonts(text)));
  return { text: r.html, remote: r.files };
}

export interface HtmlResult {
  block: CurriculumBlock;
  pictures: Picture[];
  remote: RemoteFile[];
  folder: string;
  missing: string[];
}

export function convertHtml(b: Record<string, unknown> & { id: string; title?: string; content?: string }): HtmlResult {
  const folder = `widgets/${b.id.replace(/[^A-Za-z0-9_-]/g, '_')}`;
  const v7Files = (b.codeFiles ?? {}) as Record<string, string>;
  const fromMedia = typeof b.content === 'string' && b.content.startsWith('/api/media/') ? media(b.content) : null;
  let stored = (b.htmlAppData as { html?: string } | undefined)?.html;
  if (stored?.startsWith('/api/media/')) stored = media(stored)?.bytes.toString('utf8') ?? '';
  const source = fromMedia?.bytes.toString('utf8') ?? v7Files['index.html'] ?? pickLessonHtml(b.title ?? '', stored, b.content);

  const remote: RemoteFile[] = [];
  const pictures: Picture[] = [];
  const missing: string[] = [];
  const codeFiles: Record<string, string> = {};
  const assets: HtmlAsset[] = [];
  const addAsset = (filename: string, bytes: Buffer, contentType: string) => {
    if (assets.some((a) => a.filename === filename)) return;
    pictures.push({ filename, bytes, contentType });
    assets.push({ filename, url: uploadUrl(`${folder}/${filename}`), size: bytes.length, contentType });
  };

  // The page itself: links to V7's media store become the widget's own copies.
  let page = cleanText(fixMultilineStrings(source));
  remote.push(...page.remote);
  // (Also used for its code files and text assets below: scripts load models, pictures and sounds too.)
  const relink = (text: string) =>
    text.replace(/\/api\/media\/[^"'\s)\\]+/g, (ref) => {
      const file = media(ref);
      const name = decodeURIComponent(ref).split(/___|\//).pop()!.replace(/[^A-Za-z0-9 _.-]/g, '_');
      if (!file && name in v7Files) return name; // one of the code files below
      if (!file || !uploadTypeOf(name)) return (missing.push(ref), ref);
      addAsset(name, file.bytes, uploadTypeOf(name)!);
      return name;
    });
  let html = relink(page.text);
  const moved = extractPictures(html);
  html = moved.html;
  for (const p of moved.pictures) addAsset(p.filename, p.bytes, p.contentType);
  // Very big inline scripts (bundled libraries, firmware) become files in the bucket.
  html = html.replace(/<script\b(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi, (whole, attrs: string, code: string) => {
    if (code.length <= MAX_INLINE_CODE || /type=["']?(?!text\/javascript|module)[a-z]/i.test(attrs)) return whole;
    const name = `inline-${createHash('sha256').update(code).digest('hex').slice(0, 12)}.js`;
    addAsset(name, Buffer.from(code), uploadTypeOf(name)!);
    return `<script${attrs} src="${name}"></script>`;
  });

  // Code files.
  for (const [name, text] of Object.entries(v7Files)) {
    if (name === 'index.html' || !isValidCodeFileName(name) || typeof text !== 'string') continue;
    // V7 keeps a big file as an asset and leaves its own name here as a placeholder: use the asset.
    if (text.trim() === name && ((b.htmlImages ?? []) as { filename?: string }[]).some((a) => a.filename?.replace(/^\/+/, '') === name)) continue;
    page = cleanText(text);
    remote.push(...page.remote);
    page.text = relink(page.text);
    if (page.text.length <= MAX_INLINE_CODE) codeFiles[name] = page.text;
    else if (uploadTypeOf(name)) addAsset(name, Buffer.from(page.text), uploadTypeOf(name)!);
  }

  // Assets (pictures, and code files V7 kept as assets).
  for (const a of (b.htmlImages ?? []) as { filename?: string; url?: string }[]) {
    const name = a.filename?.replace(/^\/+/, '');
    if (!name || !a.url || name in codeFiles || name === 'index.html') continue;
    const file = a.url.startsWith('data:') ? null : media(a.url);
    if (!file) {
      if (!v7Files[name]) missing.push(a.url);
      continue;
    }
    if (!isValidCodeFileName(name) || !uploadTypeOf(name)) continue;
    if (TEXT_FILE.test(name) && !/\.svg$/i.test(name)) {
      page = cleanText(file.bytes.toString('utf8'));
      remote.push(...page.remote);
      page.text = relink(page.text);
      if (page.text.length <= MAX_INLINE_CODE && !/\.html?$/i.test(name)) codeFiles[name] = page.text;
      else addAsset(name, Buffer.from(page.text), uploadTypeOf(name)!);
    } else addAsset(name, file.bytes, uploadTypeOf(name)!);
  }

  const block: CurriculumBlock = {
    id: b.id,
    type: 'html',
    title: b.title ?? '',
    content: '',
    htmlAppData: { html, height: 680, ...(assets.length ? { assetFolder: folder } : {}) },
    ...(Object.keys(codeFiles).length ? { codeFiles } : {}),
    ...(assets.length ? { htmlImages: assets } : {}),
  };
  return { block, pictures, remote, folder, missing };
}

/**
 * A V7 tabbed HTML lesson: each tab is converted like an HTML widget, with
 * its files in a folder of its own (widgets/<widget id>-<tab id>/).
 */
export function convertTabs(b: Record<string, unknown> & { id: string; title?: string }): { block: CurriculumBlock; folders: Map<string, Picture[]>; remote: RemoteFile[]; missing: string[] } {
  const folders = new Map<string, Picture[]>();
  const remote: RemoteFile[] = [];
  const missing: string[] = [];
  const tabs = ((b.tabbedHtmlTabs ?? []) as (Record<string, unknown> & { id?: string; label?: string })[]).map((tab, n) => {
    const tabId = String(tab.id || `tab-${n + 1}`);
    const r = convertHtml({ ...tab, id: `${b.id}-${tabId}`, title: tab.label ?? '' });
    if (r.pictures.length) folders.set(r.folder, r.pictures);
    remote.push(...r.remote);
    missing.push(...r.missing);
    return {
      id: tabId,
      label: removeEmails(tab.label ?? `Tab ${n + 1}`),
      htmlAppData: { ...r.block.htmlAppData, assetFolder: r.folder },
      ...(r.block.codeFiles ? { codeFiles: r.block.codeFiles } : {}),
      ...(r.block.htmlImages ? { htmlImages: r.block.htmlImages } : {}),
    };
  });
  const block: CurriculumBlock = { id: b.id, type: 'tabbed_html', title: removeEmails(b.title ?? ''), content: '', tabbedHtmlTabs: tabs };
  return { block, folders, remote, missing };
}

/**
 * Data of other ported V7 widgets: files in V7's media store and big embedded
 * pictures go to the bucket (widgets/<id>/), so nothing points back at V7.
 */
export function rehostData(b: CurriculumBlock): { block: CurriculumBlock; pictures: Picture[]; folder: string; missing: string[] } {
  const folder = `widgets/${b.id.replace(/[^A-Za-z0-9_-]/g, '_')}`;
  const pictures: Picture[] = [];
  const missing: string[] = [];
  const add = (name: string, bytes: Buffer, contentType: string) => {
    if (!pictures.some((p) => p.filename === name)) pictures.push({ filename: name, bytes, contentType });
    return uploadUrl(`${folder}/${name}`);
  };
  let json = JSON.stringify(b).replace(/\/api\/media\/[^"'\s)\\]+/g, (ref) => {
    const file = media(ref);
    const name = decodeURIComponent(ref).split(/___|\//).pop()!.replace(/[^A-Za-z0-9 _.-]/g, '_');
    if (!file || !uploadTypeOf(name)) return (missing.push(ref.slice(0, 120)), '');
    return add(name, file.bytes, uploadTypeOf(name)!);
  });
  json = json.replace(/data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+/=]{800,})/g, (_m, type: string, b64: string) => {
    const bytes = Buffer.from(b64, 'base64');
    const ext = type === 'jpeg' ? 'jpg' : type;
    return add(`pic-${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}.${ext}`, bytes, `image/${ext === 'jpg' ? 'jpeg' : ext}`);
  });
  return { block: JSON.parse(json) as CurriculumBlock, pictures, folder, missing };
}
