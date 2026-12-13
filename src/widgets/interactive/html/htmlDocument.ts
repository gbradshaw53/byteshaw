/**
 * Turns an HTML widget's files into the single page its frame shows, like
 * CompshawV7's prepareHtmlWithRelativeImages: <link href="style.css"> and
 * <script src="script.js"> are replaced by the files' text, and src/href/url()
 * references to uploaded pictures become their data: URLs.
 */
import type { CurriculumBlock, HtmlAsset } from '../../../content/types';
import { frameAlertScript } from './frameAlertScript';

export const INDEX_FILE = 'index.html';

export type FileLanguage = 'markup' | 'css' | 'javascript' | 'json' | 'image' | 'text';

export interface FileEntry {
  name: string;
  language: FileLanguage;
  /** Referenced by index.html but not created yet. */
  missing?: boolean;
}

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|ico|bmp|avif)$/i;

export function languageOf(name: string): FileLanguage {
  const lower = name.toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'markup';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.js') || lower.endsWith('.mjs')) return 'javascript';
  if (lower.endsWith('.json')) return 'json';
  if (IMAGE_EXT.test(lower)) return 'image';
  return 'text';
}

export function isImageName(name: string): boolean {
  return IMAGE_EXT.test(name);
}

export function isDataUrl(value: string | undefined): boolean {
  return !!value && value.startsWith('data:');
}

/** Every file of a widget, index.html included. */
export function filesOfBlock(block: CurriculumBlock): Record<string, string> {
  return { [INDEX_FILE]: block.htmlAppData?.html ?? '', ...(block.codeFiles ?? {}) };
}

function isExternal(ref: string): boolean {
  return /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref);
}

/** "./css/style.css?v=2" → "css/style.css" */
function normaliseRef(ref: string): string {
  return ref.trim().split(/[?#]/)[0].replace(/^(?:\.\/)+/, '').replace(/^\/+/, '');
}

/** Finds the widget file a page reference points at (exact path, else a unique file name match). */
export function resolveFile(files: Record<string, string>, ref: string): string | null {
  if (isExternal(ref)) return null;
  const want = normaliseRef(ref);
  if (!want) return null;
  if (want in files) return want;
  const base = want.split('/').pop()!.toLowerCase();
  const hits = Object.keys(files).filter((n) => n.split('/').pop()!.toLowerCase() === base);
  return hits.length === 1 ? hits[0] : null;
}

const LINK_TAG = /<link\b[^>]*?\bhref\s*=\s*(["'])([^"']+)\1[^>]*>/gi;
const SCRIPT_TAG = /<script\b([^>]*?)\bsrc\s*=\s*(["'])([^"']+)\2([^>]*)>\s*<\/script>/gi;
const ATTR_REF = /\b(src|href|poster|data-src)\s*=\s*(["'])([^"']+)\2/gi;
const CSS_URL = /url\(\s*(["']?)([^"')]+)\1\s*\)/gi;

/** Uploaded files of a widget, for buildHtmlDocument. */
export interface WidgetAssets {
  /** e.g. "widgets/<id>" */
  folder?: string;
  list?: HtmlAsset[];
}

const SAFE_FOLDER = /^widgets\/[A-Za-z0-9_-]+$/;

export function assetsOfBlock(block: CurriculumBlock): WidgetAssets {
  return { folder: block.htmlAppData?.assetFolder, list: block.htmlImages };
}

const origin = () => (typeof window !== 'undefined' ? window.location.origin : '');

/** name → what to put in src/href/url(): data: URLs of in-page pictures, full URLs of uploads. */
function assetMap(files: Record<string, string>, assets?: WidgetAssets): Record<string, string> {
  const map: Record<string, string> = {};
  for (const a of assets?.list ?? []) map[a.filename] = origin() + a.url;
  for (const [name, text] of Object.entries(files)) if (isDataUrl(text)) map[name] = text;
  return map;
}

// The page is in a sandboxed srcdoc frame with a <base> pointing at storage, so
// "#section" links would leave the page: scroll to the target instead.
const HASH_LINK_SCRIPT = `<script data-byteshaw-hash-links>document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;e.preventDefault();var id=decodeURIComponent(a.getAttribute('href').slice(1));var t=id&&(document.getElementById(id)||document.getElementsByName(id)[0]);if(t)t.scrollIntoView({behavior:'smooth'});else if(!id)window.scrollTo({top:0,behavior:'smooth'});});</script>`;

// The frame is sandboxed (its own origin), so pictures from ByteShaw's uploads count as cross-origin: a lesson that
// draws them into a canvas or a 3D texture is refused unless they were requested with CORS (uploads allow it).
// Pictures that were inline data: URLs in V7 became upload links on import, so this asks for CORS on every upload picture.
const corsImagesScript = () => `<script data-byteshaw-cors-images>(function(){var O=${JSON.stringify(origin())},P=HTMLImageElement.prototype,d=Object.getOwnPropertyDescriptor(P,'src'),sa=Element.prototype.setAttribute;function fix(img,v){try{var u=new URL(String(v),document.baseURI);if(!img.hasAttribute('crossorigin')&&u.origin===O&&u.pathname.indexOf('/uploads/')===0)img.crossOrigin='anonymous'}catch(e){}}Object.defineProperty(P,'src',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){fix(this,v);d.set.call(this,v)}});Element.prototype.setAttribute=function(n,v){if(this instanceof HTMLImageElement&&String(n).toLowerCase()==='src')fix(this,v);return sa.call(this,n,v)}})();</script>`;

// Tells the page around the frame how tall the activity is, so the frame grows to fit (like V7) instead of scrolling inside.
const SIZE_SCRIPT = `<script data-byteshaw-size>(function(){if(window.parent===window)return;var last=0,t=0;function send(){t=0;var d=document.documentElement,b=document.body,h=Math.max(d.scrollHeight,b?b.scrollHeight:0);if(Math.abs(h-last)<4)return;last=h;parent.postMessage({byteshawFrameHeight:h},'*')}function q(){if(!t)t=setTimeout(send,120)}addEventListener('load',q);if(window.ResizeObserver)new ResizeObserver(q).observe(document.documentElement);else setInterval(send,1000);q()})();</script>`;

/** <img> tags in the page itself that load an upload: ask for CORS too (see corsImagesScript). */
function corsUploadImgTags(html: string): string {
  return html.replace(/<img(?![^>]*crossorigin)(?=[^>]*src=["'][^"']*\/uploads\/)/gi, '<img crossorigin="anonymous"');
}

function addToHead(html: string, snippet: string): string {
  if (/<head\b[^>]*>/i.test(html)) return html.replace(/<head\b[^>]*>/i, (m) => `${m}\n${snippet}`);
  if (/<html\b[^>]*>/i.test(html)) return html.replace(/<html\b[^>]*>/i, (m) => `${m}\n<head>${snippet}</head>`);
  return `${snippet}\n${html}`;
}

function replaceAssetRefs(text: string, map: Record<string, string>, inCss: boolean): string {
  const toData = (ref: string) => {
    const name = resolveFile(map, ref);
    return name ? map[name] : null;
  };
  let out = text.replace(CSS_URL, (whole, q, ref) => {
    const data = toData(ref);
    return data ? `url(${q || '"'}${data}${q || '"'})` : whole;
  });
  if (!inCss) {
    out = out.replace(ATTR_REF, (whole, attr, q, ref) => {
      const data = toData(ref);
      return data ? `${attr}=${q}${data}${q}` : whole;
    });
  }
  return out;
}

/** Builds the page for the frame. `extraScript` (e.g. the click-to-highlight inspector) goes before </body>. */
export function buildHtmlDocument(files: Record<string, string>, extraScript = '', assets?: WidgetAssets): string {
  let html = files[INDEX_FILE] ?? '';
  const map = assetMap(files, assets);

  html = html.replace(LINK_TAG, (whole, _q, ref) => {
    const name = resolveFile(files, ref);
    if (!name || languageOf(name) !== 'css') return whole;
    const css = replaceAssetRefs(files[name], map, true).replace(/<\/style/gi, '<\\/style');
    return `<style data-file="${name}">\n${css}\n</style>`;
  });

  html = html.replace(SCRIPT_TAG, (whole, before, _q, ref, after) => {
    const name = resolveFile(files, ref);
    if (!name || !['javascript', 'json'].includes(languageOf(name))) return whole;
    const js = files[name].replace(/<\/script/gi, '<\\/script');
    return `<script${before}${after} data-file="${name}">\n${js}\n</script>`;
  });

  html = corsUploadImgTags(replaceAssetRefs(html, map, false));

  // Anything else relative (sounds a script loads, fonts, files in subfolders) resolves from the widget's storage folder.
  if (assets?.folder && SAFE_FOLDER.test(assets.folder) && assets.list?.length) {
    const base = `<base href="${origin()}/uploads/${assets.folder}/">`;
    html = addToHead(html.replace(/<base\b[^>]*>/gi, ''), `${base}\n${HASH_LINK_SCRIPT}`);
  }
  html = addToHead(html, corsImagesScript() + SIZE_SCRIPT + frameAlertScript());

  if (!extraScript) return html;
  return /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${extraScript}\n</body>`) : `${html}\n${extraScript}`;
}

/** index.html first, then every file, then local CSS/JS that index.html links to but that doesn't exist yet. */
export function listFiles(files: Record<string, string>): FileEntry[] {
  const out: FileEntry[] = [{ name: INDEX_FILE, language: 'markup' }];
  const names = Object.keys(files).filter((n) => n !== INDEX_FILE).sort((a, b) => {
    const order = (n: string) => (isImageName(n) ? 1 : 0);
    return order(a) - order(b) || a.localeCompare(b);
  });
  for (const name of names) out.push({ name, language: languageOf(name) });

  const html = files[INDEX_FILE] ?? '';
  const refs = new Set<string>();
  for (const m of html.matchAll(LINK_TAG)) if (/\.css$/i.test(normaliseRef(m[2]))) refs.add(m[2]);
  for (const m of html.matchAll(SCRIPT_TAG)) refs.add(m[3]);
  for (const ref of refs) {
    if (isExternal(ref) || resolveFile(files, ref)) continue;
    const name = normaliseRef(ref);
    if (name && !out.some((f) => f.name === name)) out.push({ name, language: languageOf(name), missing: true });
  }
  return out;
}

/** Removes <link>/<script> tags that load `name` (used when that file is deleted, like V7). */
export function removeFileReferences(html: string, files: Record<string, string>, name: string): string {
  return html
    .replace(LINK_TAG, (whole, _q, ref) => (resolveFile(files, ref) === name ? '' : whole))
    .replace(SCRIPT_TAG, (whole, _b, _q, ref) => (resolveFile(files, ref) === name ? '' : whole));
}

/** The tag to insert for an uploaded file. */
export function tagForFile(name: string): string {
  const lang = languageOf(name);
  if (lang === 'css') return `<link rel="stylesheet" href="${name}">`;
  if (lang === 'javascript') return `<script src="${name}"></script>`;
  if (lang === 'image') return `<img src="${name}" alt="" style="max-width:100%">`;
  if (/\.(mp3|wav|ogg|m4a)$/i.test(name)) return `<audio controls src="${name}"></audio>`;
  if (/\.(mp4|webm)$/i.test(name)) return `<video controls src="${name}" style="max-width:100%"></video>`;
  if (/\.(woff2?|ttf|otf)$/i.test(name)) return `<style>@font-face { font-family: "MyFont"; src: url("${name}"); }</style>`;
  if (/\.pdf$/i.test(name)) return `<a href="${name}" target="_blank">Open ${name.split('/').pop()}</a>`;
  return name;
}

/** How much this widget's code adds to the saved page. */
export function filesBytes(files: Record<string, string>): number {
  return new TextEncoder().encode(JSON.stringify(files)).length;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
}
