import { isStoredRef } from './pageBlocks';
import { SCHOOL_ID } from '../src/content/school';
import { BLOCK_FIELDS, BLOCK_TYPES, MAX_CODE_FILES, isValidCodeFileName, type CurriculumBlock } from '../src/content/types';

const MAX_BLOCKS = 200;
/** A whole page; big widgets are stored in parts (server/pageBlocks.ts), so this can exceed Firestore's 1 MiB per document. */
const MAX_PAGE_BYTES = 24 * 1024 * 1024;

export class ValidationError extends Error {}

function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

export function cleanTitle(value: unknown): string {
  return cleanText(value, 160).trim();
}

export function cleanSummary(value: unknown): string {
  return cleanText(value, 400).trim();
}

export function cleanSection(value: unknown): string {
  return cleanText(value, 100).trim();
}

/** A school id (pages shown only on that school's sub-domain), or undefined for everyone. */
export function cleanAudience(value: unknown): string | undefined {
  return typeof value === 'string' && SCHOOL_ID.test(value) ? value : undefined;
}

/** HTML widget files: a plain { name: text } map with safe names. */
function cleanCodeFiles(value: unknown, widget: number): Record<string, string> | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'object' || Array.isArray(value)) throw new ValidationError(`Widget ${widget} has invalid files.`);
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length > MAX_CODE_FILES) throw new ValidationError(`Widget ${widget} has more than ${MAX_CODE_FILES} files.`);
  const out: Record<string, string> = {};
  for (const [name, text] of entries) {
    if (!isValidCodeFileName(name) || typeof text !== 'string') {
      throw new ValidationError(`Widget ${widget} has a file with an invalid name ("${name.slice(0, 60)}").`);
    }
    out[name] = text;
  }
  return entries.length ? out : undefined;
}

/** HTML widget uploads: { filename, url, size, contentType } pointing into /uploads/widgets/. */
function cleanAssets(value: unknown, widget: number): CurriculumBlock['htmlImages'] {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value) || value.length > 1000) throw new ValidationError(`Widget ${widget} has an invalid file list.`);
  const out = value.map((raw) => {
    const a = (raw ?? {}) as Record<string, unknown>;
    const filename = typeof a.filename === 'string' ? a.filename : '';
    const url = typeof a.url === 'string' ? a.url : '';
    if (!isValidCodeFileName(filename) || !/^\/uploads\/widgets\/[^?#]+$/.test(url) || url.includes('..')) {
      throw new ValidationError(`Widget ${widget} has an invalid uploaded file ("${filename.slice(0, 60)}").`);
    }
    return {
      filename,
      url,
      ...(typeof a.size === 'number' ? { size: a.size } : {}),
      ...(typeof a.contentType === 'string' ? { contentType: a.contentType.slice(0, 100) } : {}),
    };
  });
  return out.length ? out : undefined;
}

/** Tabbed HTML lesson tabs: each an HTML activity, checked like an HTML widget. */
function cleanTabs(value: unknown, widget: number): CurriculumBlock['tabbedHtmlTabs'] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > 30) throw new ValidationError(`Widget ${widget} has an invalid list of tabs.`);
  return value.map((raw, n) => {
    const t = (raw ?? {}) as Record<string, unknown>;
    const data = t.htmlAppData && typeof t.htmlAppData === 'object' ? (t.htmlAppData as Record<string, unknown>) : {};
    const tab: NonNullable<CurriculumBlock['tabbedHtmlTabs']>[number] = {
      id: cleanText(t.id, 80) || `tab-${n + 1}`,
      label: cleanText(t.label, 120),
      htmlAppData: {
        html: cleanText(data.html, 10_000_000),
        ...(typeof data.height === 'number' ? { height: data.height } : {}),
        ...(data.defaultFullWindow === true ? { defaultFullWindow: true } : {}),
        ...(typeof data.assetFolder === 'string' && /^widgets\/[A-Za-z0-9_-]+$/.test(data.assetFolder) ? { assetFolder: data.assetFolder } : {}),
      },
    };
    const files = cleanCodeFiles(t.codeFiles, widget);
    if (files) tab.codeFiles = files;
    const assets = cleanAssets(t.htmlImages, widget);
    if (assets) tab.htmlImages = assets;
    return tab;
  });
}

/** Keeps only known widget types and fields; throws if the page is too big. */
export function cleanBlocks(input: unknown): CurriculumBlock[] {
  if (!Array.isArray(input)) throw new ValidationError('blocks must be a list.');
  if (input.length > MAX_BLOCKS) throw new ValidationError(`A page can have at most ${MAX_BLOCKS} widgets.`);
  const seen = new Set<string>();
  const blocks = input.map((raw, i) => {
    if (!raw || typeof raw !== 'object') throw new ValidationError(`Widget ${i + 1} is not valid.`);
    const b = raw as Record<string, unknown>;
    if (typeof b.type !== 'string' || !(BLOCK_TYPES as readonly string[]).includes(b.type)) {
      throw new ValidationError(`Widget ${i + 1} has an unknown type.`);
    }
    const id = cleanText(b.id, 80);
    if (!id || seen.has(id)) throw new ValidationError(`Widget ${i + 1} has a missing or repeated id.`);
    seen.add(id);
    const out: Record<string, unknown> = {};
    for (const key of BLOCK_FIELDS) if (b[key] !== undefined) out[key] = b[key];
    const audience = cleanAudience(b.audience);
    if (audience) out.audience = audience;
    else delete out.audience;
    out.id = id;
    out.title = cleanText(b.title, 200);
    out.content = cleanText(b.content, 5_000_000);
    out.locked = b.locked === true;
    const codeFiles = cleanCodeFiles(b.codeFiles, i + 1);
    if (codeFiles) out.codeFiles = codeFiles;
    else delete out.codeFiles;
    const assets = cleanAssets(b.htmlImages, i + 1);
    if (assets) out.htmlImages = assets;
    else delete out.htmlImages;
    if (b.type === 'tabbed_html') out.tabbedHtmlTabs = cleanTabs(b.tabbedHtmlTabs, i + 1);
    delete out.serverAppData;
    if (b.type === 'server_app') out.serverAppData = cleanServerApp(b.serverAppData);
    // The tile's own icon / picture (admins choose them; empty = automatic).
    if (typeof b.tileIcon === 'string' && /^[a-z0-9-]{1,40}$/.test(b.tileIcon)) out.tileIcon = b.tileIcon;
    else delete out.tileIcon;
    if (typeof b.tilePicture === 'string' && /^\/uploads\/[\w\-./%]{1,300}\.(png|jpe?g|webp|gif)$/i.test(b.tilePicture) && !b.tilePicture.includes('..')) out.tilePicture = b.tilePicture;
    else delete out.tilePicture;
    const description = cleanText(b.cardDescription, 300);
    if (description) out.cardDescription = description;
    else delete out.cardDescription;
    delete out.linkTarget;
    if (b.type === 'widget_link') out.linkTarget = cleanLinkTarget(b.linkTarget);
    // A stand-in for a big widget stored in parts (scripts re-saving the stored page): keep its pointer.
    if (isStoredRef(b.stored)) out.stored = { key: b.stored.key, parts: b.stored.parts };
    return out as unknown as CurriculumBlock;
  });
  const size = Buffer.byteLength(JSON.stringify(blocks), 'utf8');
  if (size > MAX_PAGE_BYTES) {
    throw new ValidationError(`This page is too large to save (${(size / 1024 / 1024).toFixed(1)} MB, limit 24 MB). Split it into two pages.`);
  }
  return blocks;
}

/** Server app: what the upload reported, and how the frame is shown. */
function cleanServerApp(value: unknown): CurriculumBlock['serverAppData'] {
  const v = (value ?? {}) as Record<string, unknown>;
  const num = (x: unknown, max: number) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.min(Math.round(x), max) : undefined);
  const out: NonNullable<CurriculumBlock['serverAppData']> = {};
  if (typeof v.version === 'string' && /^[a-f0-9]{16,64}$/.test(v.version)) out.version = v.version;
  if (typeof v.entry === 'string' && /^[\w./ -]{1,200}$/.test(v.entry) && !v.entry.includes('..')) out.entry = v.entry;
  const fileCount = num(v.fileCount, 100_000);
  if (fileCount !== undefined) out.fileCount = fileCount;
  const size = num(v.size, 1e10);
  if (size !== undefined) out.size = size;
  if (typeof v.uploadedAt === 'string' && !Number.isNaN(Date.parse(v.uploadedAt))) out.uploadedAt = v.uploadedAt.slice(0, 40);
  const startPath = cleanText(v.startPath, 200).replace(/^\/+/, '');
  if (startPath && /^[\w./?=&%#-]+$/.test(startPath) && !startPath.includes('..')) out.startPath = startPath;
  const height = num(v.height, 4000);
  if (height) out.height = height;
  if (v.defaultFullWindow === true) out.defaultFullWindow = true;
  return out;
}

/** widget_link: a ByteShaw page address (/learn/...) and the widget's id and type on that page. */
function cleanLinkTarget(value: unknown): CurriculumBlock['linkTarget'] {
  const v = (value ?? {}) as Record<string, unknown>;
  const href = cleanText(v.href, 300);
  return {
    href: /^\/learn\/[a-z0-9-]+\/[a-z0-9-]+$/.test(href) ? href : '',
    widgetId: cleanText(v.widgetId, 80),
    widgetType: (BLOCK_TYPES as readonly string[]).includes(String(v.widgetType)) ? String(v.widgetType) : 'html',
  };
}

/** Turns a title into a URL-safe slug, e.g. "Binary & Hex!" -> "binary-hex". */
export function slugify(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || 'page';
}
