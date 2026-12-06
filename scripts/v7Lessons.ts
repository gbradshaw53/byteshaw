/**
 * Turns a CompshawV7 HTML lesson into one ByteShaw can serve:
 *  - Google Fonts links become ByteShaw's own /vendor/fonts stylesheets (UK data protection);
 *  - embedded base64 pictures move to file storage, so the page stays small.
 * Used by import-v7.ts.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { VENDOR_FONTS } from '../server/routes/vendorRoutes';

export interface Picture {
  filename: string;
  bytes: Buffer;
  contentType: string;
}

/** Stylesheet links for a Google Fonts css2 URL's families and weights (unknown families are dropped). */
function fontLinks(googleUrl: string): string[] {
  const links: string[] = [];
  for (const m of googleUrl.matchAll(/family=([^&"']+)/g)) {
    const [rawName, spec = ''] = decodeURIComponent(m[1].replace(/\+/g, ' ')).split(':');
    const pkg = rawName.trim().toLowerCase().replace(/\s+/g, '-');
    if (!(VENDOR_FONTS as readonly string[]).includes(pkg)) continue;
    const weights = new Set<string>();
    for (const w of spec.replace(/^[a-z,]*@/, '').split(';')) {
      const weight = w.split(',').pop()!;
      if (/^\d{3}$/.test(weight)) weights.add(weight);
      const range = weight.match(/^(\d{3})\.\.(\d{3})$/); // variable-font range, e.g. 300..700
      if (range) for (let n = +range[1]; n <= +range[2]; n += 100) weights.add(String(n));
    }
    if (!weights.size) weights.add('400');
    for (const w of weights) {
      // Only weights the font actually comes in (ByteShaw serves @fontsource's files).
      if (existsSync(path.join(process.cwd(), 'node_modules', '@fontsource', pkg, `latin-${w}.css`))) links.push(`/vendor/fonts/${pkg}/latin-${w}.css`);
    }
  }
  return links;
}

/** Replaces Google Fonts <link>s and @imports with ByteShaw-hosted ones, and drops the preconnects. */
export function localiseFonts(html: string): string {
  return html
    .replace(/<link[^>]+href=["']https:\/\/fonts\.(?:googleapis|gstatic)\.com\/?["'][^>]*>\s*/gi, '')
    .replace(/<link[^>]+href=["'](https:\/\/fonts\.googleapis\.com\/css2?\?[^"']+)["'][^>]*>/gi, (_m, url: string) =>
      fontLinks(url.replace(/&amp;/g, '&')).map((href) => `<link rel="stylesheet" href="${href}">`).join('\n'),
    )
    .replace(/@import\s+url\(["']?(https:\/\/fonts\.googleapis\.com\/css2?\?[^"')]+)["']?\);?/gi, (_m, url: string) =>
      fontLinks(url).map((href) => `@import url("${href}");`).join('\n'),
    );
}

const MAGIC: [string, string, string][] = [
  ['iVBOR', 'png', 'image/png'],
  ['/9j/', 'jpg', 'image/jpeg'],
  ['R0lGOD', 'gif', 'image/gif'],
  ['UklGR', 'webp', 'image/webp'],
];

function picture(base64: string, ext: string, contentType: string): Picture {
  const bytes = Buffer.from(base64, 'base64');
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  return { filename: `img-${hash}.${ext}`, bytes, contentType };
}

/** Moves data: URL pictures (and V7's IMG = {key: "base64"} maps) out of the HTML. */
export function extractPictures(html: string): { html: string; pictures: Picture[] } {
  const pictures = new Map<string, Picture>();
  const keep = (p: Picture) => (pictures.set(p.filename, p), p.filename);

  let out = html.replace(/data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+/=]{800,})/g, (_m, type: string, b64: string) => {
    const ext = type === 'jpeg' ? 'jpg' : type;
    return keep(picture(b64, ext, `image/${type === 'jpg' ? 'jpeg' : type}`));
  });

  // V7 slide decks keep pictures as raw base64 in a JS map, used as `data:image/png;base64,${IMG[key]}`.
  if (/data:image\/[a-z]+;base64,\$\{/.test(out)) {
    out = out.replace(/(["'])((?:iVBOR|\/9j\/|R0lGOD|UklGR)[A-Za-z0-9+/=]{800,})\1/g, (_m, q: string, b64: string) => {
      const [, ext, type] = MAGIC.find(([magic]) => b64.startsWith(magic))!;
      return `${q}${keep(picture(b64, ext, type))}${q}`;
    });
    out = out.replace(/data:image\/[a-z]+;base64,\$\{/g, '${');
  }
  return { html: out, pictures: [...pictures.values()] };
}

/**
 * Some V7 lessons put multi-line code samples in '...' strings, which is a
 * JavaScript syntax error (the whole script then fails). Turns those into
 * `...` template strings. Only scripts that don't parse are touched, and
 * only if the repair makes them parse.
 */
function parses(code: string): boolean {
  try {
    new vm.Script(code);
    return true;
  } catch {
    return false;
  }
}

export function fixMultilineStrings(html: string): string {
  return html.replace(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi, (whole, attrs: string, code: string) => {
    if (/type=["']?module/i.test(attrs) || parses(code)) return whole;
    const fixed = code
      // "Running...<newline>"  ->  "Running...\n"  (a \n escape that became a real line break)
      .replace(/(["'])([^"'`\n\\]*)\n\1(?=\s*[;,)+])/g, (_m, q: string, body: string) => `${q}${body}\\n${q}`)
      // key: '<several lines of code>'  ->  key: `<several lines of code>`
      .replace(/(:\s*)'([^'`$\\\n]*\n[^'`$\\]*)'(?=\s*[,}\n])/g, (_m, lead: string, body: string) => `${lead}\`${body}\``);
    return fixed === code || !parses(fixed) ? whole : `<script${attrs}>${fixed}</script>`;
  });
}

/** V7 sometimes stored two copies of a lesson; use the one whose <title> matches the lesson. */
export function pickLessonHtml(title: string, ...copies: (string | undefined)[]): string {
  const words = (s: string) => new Set(s.toLowerCase().replace(/&amp;/g, '&').match(/[a-z0-9]{3,}/g) ?? []);
  const want = words(title.replace(/^lesson \d+:/i, ''));
  let best = '';
  let bestScore = -1;
  for (const html of copies) {
    if (!html || html.length < 200) continue;
    const t = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '';
    const got = words(t);
    const score = [...want].filter((w) => got.has(w)).length;
    if (score > bestScore) [best, bestScore] = [html, score];
  }
  return best;
}
