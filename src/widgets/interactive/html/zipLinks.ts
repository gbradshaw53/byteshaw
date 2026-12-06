/**
 * Files an HTML widget loads from ByteShaw itself (shared scripts, copied
 * libraries, fonts: /uploads/... and /vendor/...) instead of from its own files.
 *
 * Download: they're put in the zip under byteshaw-lib/ and the links made
 * relative, so the zip works offline. byteshaw-lib/links.json lists them.
 * Upload: files listed there that are unchanged go back to being links, so
 * a lesson can go out and back in without collecting copies.
 */
import { resolveFile } from './htmlDocument';

export const LIB_FOLDER = 'byteshaw-lib';
export const LINKS_FILE = `${LIB_FOLDER}/links.json`;

/** "/uploads/..." or "/vendor/..." in src="", href="" or url(); not templates or other sites. */
const SITE_LINK = /(\b(?:src|href)\s*=\s*["']|url\(\s*["']?)(\/(?:uploads|vendor)\/[^"')\s?#${}]+)/gi;
const RELATIVE_URL = /url\(\s*["']?(?!data:|https?:|\/|#)([^"')\s?#]+)/gi;

export interface LinkEntry { url: string; sha256: string }
export type Links = Record<string, LinkEntry>;
/** links.json: the files added, and tags changed for offline use as [changed, original]. */
interface LinksFile { files: Links; tags: [string, string][] }

const TAG = /<(?:script|link)\b[^>]*>/gi;
const REF_ATTR = /\b(src|href)\s*=\s*(["'])([^"']+)\2/i;
const CORS_ATTR = /\s(?:crossorigin|integrity)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*))?(?=[\s>/])/gi;

/**
 * Tags that work on ByteShaw but not from a folder on disk: crossorigin/integrity
 * on ByteShaw's files (a page opened from disk can't make those requests), and
 * names the site finds by file name only (src="assets/app.js" for app.js).
 */
function fixTagsForOffline(name: string, html: string, files: Record<string, string>, tags: [string, string][]): string {
  return html.replace(TAG, (tag) => {
    const ref = REF_ATTR.exec(tag);
    if (!ref) return tag;
    let fixed = tag;
    if (/^\/(uploads|vendor)\//.test(ref[3])) fixed = fixed.replace(CORS_ATTR, '');
    else {
      const found = resolveFile(files, ref[3]);
      if (found && found !== ref[3] && !/^\.\.?\//.test(ref[3])) fixed = fixed.replace(ref[0], `${ref[1]}=${ref[2]}${upFrom(name)}${found}${ref[2]}`);
    }
    if (fixed !== tag && !tags.some(([a]) => a === fixed)) tags.push([fixed, tag]);
    return fixed;
  });
}

async function sha256(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const libPathOf = (url: string) => `${LIB_FOLDER}${url}`;

/** "../" for each folder `fromFile` is in. */
const upFrom = (fromFile: string) => '../'.repeat(fromFile.split('/').length - 1);

const isText = (name: string) => /\.(html?|css|js|mjs|json|svg)$/i.test(name);

/**
 * Fetches everything the files link to on ByteShaw (and what fetched CSS links to,
 * e.g. font files), and returns the files with relative links plus the fetched files.
 */
export async function bundleSiteLinks(files: Record<string, string>): Promise<{ files: Record<string, string>; extra: Record<string, ArrayBuffer>; links: LinksFile | null }> {
  const extra: Record<string, ArrayBuffer> = {};
  const links: Links = {};
  const tags: [string, string][] = [];
  const queue: string[] = [];
  const out: Record<string, string> = {};

  for (const [name, text] of Object.entries(files)) {
    if (!isText(name)) { out[name] = text; continue; }
    const fixed = /\.html?$/i.test(name) ? fixTagsForOffline(name, text, files, tags) : text;
    out[name] = fixed.replace(SITE_LINK, (_m, lead: string, url: string) => {
      queue.push(url);
      return `${lead}${upFrom(name)}${libPathOf(url)}`;
    });
  }
  const seen = new Set<string>();
  while (queue.length) {
    const url = queue.shift()!;
    if (seen.has(url)) continue;
    seen.add(url);
    const res = await fetch(url).catch(() => null);
    if (!res?.ok) continue;
    const data = await res.arrayBuffer();
    const path = libPathOf(url);
    extra[path] = data;
    links[path] = { url, sha256: await sha256(data) };
    if (/\.css$/i.test(url)) {
      // A font stylesheet's url(./files/x.woff2) is relative to it: fetch those too.
      const css = new TextDecoder().decode(data);
      for (const m of css.matchAll(RELATIVE_URL)) queue.push(new URL(m[1], location.origin + url).pathname);
    }
  }
  return { files: out, extra, links: Object.keys(links).length || tags.length ? { files: links, tags } : null };
}

/**
 * For a zip that came from bundleSiteLinks: unchanged byteshaw-lib files become
 * links to ByteShaw again. Returns the paths to leave out of the import and the
 * link rewrites to apply to the remaining text files.
 */
export async function unbundleSiteLinks(linksJson: string, read: (path: string) => Promise<ArrayBuffer | null>): Promise<{ drop: Set<string>; rewrite: (name: string, text: string) => string }> {
  let parsed: Partial<LinksFile> = {};
  try { parsed = JSON.parse(linksJson) as LinksFile; } catch { /* not ours */ }
  const links: Links = parsed.files && typeof parsed.files === 'object' ? parsed.files : {};
  const tags = Array.isArray(parsed.tags) ? parsed.tags.filter((t) => Array.isArray(t) && typeof t[0] === 'string' && typeof t[1] === 'string') : [];
  const back = new Map<string, string>();
  const drop = new Set<string>([LINKS_FILE]);
  for (const [path, entry] of Object.entries(links)) {
    if (!path.startsWith(`${LIB_FOLDER}/`) || typeof entry?.url !== 'string' || !/^\/(uploads|vendor)\//.test(entry.url)) continue;
    const data = await read(path);
    if (data && (await sha256(data)) === entry.sha256) {
      back.set(path, entry.url);
      drop.add(path);
    }
  }
  const rewrite = (name: string, text: string) => {
    if (!isText(name)) return text;
    let t = back.size
      ? text.replace(new RegExp(`((?:\\.\\./)*|\\./)?(${LIB_FOLDER}/[^"')\\s?#]+)`, 'g'), (m, _up, path: string) => back.get(path) ?? m)
      : text;
    // Put back the tags changed for offline use, where they're still exactly as downloaded.
    if (/\.html?$/i.test(name)) for (const [changed, original] of tags) t = t.split(changed).join(original);
    return t;
  };
  return { drop, rewrite };
}
