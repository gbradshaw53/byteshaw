/**
 * UK data protection: an imported lesson must not make visitors' browsers
 * fetch anything from other sites. This finds the scripts, stylesheets and
 * pictures a lesson loads from the web, points them at copies in ByteShaw's
 * own bucket (widgets/vendor/...), and lists what the import must download.
 * Embedded third-party pages (iframes) become plain links instead.
 * YouTube is left alone: ByteShaw's YouTube widget embeds it the same way.
 */
import { createHash } from 'node:crypto';
import { UPLOAD_TYPES, uploadUrl } from '../src/content/uploads';

export interface RemoteFile {
  url: string;
  path: string; // bucket path
}

const KEEP_HOSTS = /(^|\.)(youtube\.com|youtube-nocookie\.com|ytimg\.com|w3\.org)$/i;

function bucketPath(url: string, fallbackExt: string): string | null {
  let u: URL;
  try {
    u = new URL(url.replace(/&amp;/g, '&'));
  } catch {
    return null;
  }
  if (KEEP_HOSTS.test(u.hostname)) return null;
  const last = decodeURIComponent(u.pathname.split('/').pop() ?? '').replace(/[^A-Za-z0-9._-]/g, '_').slice(-60);
  let [name, ext] = last.includes('.') ? [last.slice(0, last.lastIndexOf('.')), last.split('.').pop()!.toLowerCase()] : [last || u.hostname, ''];
  if (!UPLOAD_TYPES[ext]) [name, ext] = [last || u.hostname.replace(/\./g, '_'), fallbackExt];
  const hash = createHash('sha256').update(url).digest('hex').slice(0, 10);
  return `widgets/vendor/${hash}-${name.replace(/^[._-]+/, '') || 'file'}.${ext}`;
}

/** Applies fn to the HTML outside <script> elements only (markup inside JavaScript strings is left alone). */
function outsideScripts(html: string, fn: (part: string) => string): string {
  const parts = html.split(/(<script[^>]*>[\s\S]*?<\/script>)/gi);
  return parts.map((part, i) => (i % 2 ? part : fn(part))).join('');
}

/** A YouTube frame as a "Play video" button that swaps the frame in when pressed. */
function youtubeOnClick(iframe: string): string {
  const frame = iframe.replace(/youtube\.com\/embed/i, 'youtube-nocookie.com/embed');
  const encoded = Buffer.from(frame, 'utf8').toString('base64');
  return (
    `<button type="button" data-yt="${encoded}" onclick="var d=document.createElement('div');d.innerHTML=decodeURIComponent(escape(atob(this.dataset.yt)));this.replaceWith(d.firstChild)" ` +
    `style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;width:100%;max-width:640px;aspect-ratio:16/9;border:0;border-radius:14px;background:#0f2342;color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer">` +
    `<span style="font-size:40px;line-height:1">&#9654;</span>Play video<small style="font-weight:400;opacity:.75">Loads from YouTube when you press play</small></button>`
  );
}

/** Points a lesson's web scripts, stylesheets and pictures at ByteShaw copies. */
export function localiseRemoteFiles(html: string): { html: string; files: RemoteFile[] } {
  const files = new Map<string, RemoteFile>();
  const swap = (url: string, ext: string) => {
    if (url.includes('${')) return url; // built in JavaScript at run time
    const path = bucketPath(url, ext);
    if (!path) return url;
    files.set(path, { url: url.replace(/&amp;/g, '&'), path });
    return uploadUrl(path);
  };

  const out = outsideScripts(html, (part) => part
    // Third-party pages embedded in the lesson become links.
    .replace(/<iframe\b[^>]*\bsrc=["'](https?:\/\/[^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi, (whole, url: string) => {
      const host = new URL(url.replace(/&amp;/g, '&')).hostname;
      // YouTube: loads only when the visitor presses play (like ByteShaw's YouTube widget).
      if (/(^|\.)youtube(-nocookie)?\.com$/i.test(host)) return youtubeOnClick(whole);
      if (KEEP_HOSTS.test(host)) return whole;
      return `<p><a href="${url}" target="_blank" rel="noopener noreferrer">Open ${host.replace(/^www\./, '')} in a new tab</a></p>`;
    }))
    // Pictures a lesson's JavaScript builds from web addresses.
    .replace(/(["'`])(https:\/\/(?:images\.unsplash\.com|images\.pexels\.com|upload\.wikimedia\.org|thumb\.wikimedia\.org|commons\.wikimedia\.org\/w\/index\.php\?title=Special:(?:Redirect\/file|FilePath)|commons\.wikimedia\.org\/wiki\/Special:FilePath)\/?[^"'`\s<>]*)\1/g, (_m, q: string, url: string) => q + swap(url, 'jpg') + q)
    .replace(/(<script\b[^>]*\bsrc=["'])(https?:\/\/[^"']+)(["'])/gi, (_m, a: string, url: string, b: string) => a + swap(url, 'js') + b)
    .replace(/(<link\b[^>]*\bhref=["'])(https?:\/\/[^"']+)(["'][^>]*>)/gi, (whole, a: string, url: string, b: string) =>
      /rel=["']?(stylesheet|icon|preload)/i.test(whole) ? a + swap(url, 'css') + b : whole,
    )
    .replace(/(<(?:img|source)\b[^>]*\bsrc=["'])(https?:\/\/[^"']+)(["'])/gi, (_m, a: string, url: string, b: string) => a + swap(url, 'jpg') + b)
    .replace(/(url\(["']?)(https?:\/\/[^"')]+)/gi, (_m, a: string, url: string) => a + swap(url, 'png'));
  return { html: youtubeThumbnails(unsplashTemplates(out, files), files), files: [...files.values()] };
}

/** Lessons that show YouTube thumbnails (`https://i.ytimg.com/vi/${id}/hqdefault.jpg`): copies for the video ids they list. */
function youtubeThumbnails(html: string, files: Map<string, RemoteFile>): string {
  return html.replace(/https:\/\/i\.ytimg\.com\/vi\/\$\{(\w+)\}\/(\w+)\.jpg/g, (whole, variable: string, size: string) => {
    const ids = [...new Set([...html.matchAll(/\w+\s*:\s*["']([\w-]{11})["']/g)].map((m) => m[1]).filter((id) => /\d|[A-Z]/.test(id) && /[a-z]/.test(id)))];
    if (!ids.length) return whole;
    for (const id of ids) files.set(`widgets/vendor/yt-${id}-${size}.jpg`, { url: `https://i.ytimg.com/vi/${id}/${size}.jpg`, path: `widgets/vendor/yt-${id}-${size}.jpg` });
    return `/uploads/widgets/vendor/yt-\${${variable}}-${size}.jpg`;
  });
}

/**
 * Lessons that build Unsplash addresses in JavaScript (`https://images.unsplash.com/photo-${id}?...`):
 * copy every photo id the lesson mentions and point the template at the copies.
 */
function unsplashTemplates(html: string, files: Map<string, RemoteFile>): string {
  return html.replace(/https:\/\/images\.unsplash\.com\/photo-\$\{(\w+)\}(\?[^`"'\s]*)?/g, (whole, variable: string, query = '') => {
    const ids = [...new Set([...html.matchAll(/["'](\d{10,13}-[0-9a-f]{10,14})["']/g)].map((m) => m[1]))];
    if (!ids.length) return whole;
    for (const id of ids) {
      const path = `widgets/vendor/unsplash-${id}.jpg`;
      files.set(path, { url: `https://images.unsplash.com/photo-${id}${query.replace(/&amp;/g, '&')}`, path });
    }
    return `/uploads/widgets/vendor/unsplash-\${${variable}}.jpg`;
  });
}

/** Email addresses don't belong on a public site: imported content loses them. */
export function removeEmails(text: string): string {
  return text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:net|com|org|uk|ac\.uk|sch\.uk|co\.uk|edu|internal)\b/g, '');
}
