/**
 * Search engines and link previews (Teams, WhatsApp, Google…) read the HTML the
 * server sends before any JavaScript runs, so each address gets its own title,
 * description, canonical link, Open Graph tags and structured data here.
 * Also robots.txt and sitemap.xml (from the pages in Firestore).
 *
 * The site's public address comes from SITE_URL (e.g. https://byteshaw.co.uk),
 * else from the request.
 */
import { audienceAllows } from '../src/content/audience';
import { Router, type Request } from 'express';
import { getDb } from './firebaseAdmin';
import { schoolForRequest } from './schools';
import { STAGES } from '../src/data/stages';
import { isStage, type StageKey } from '../src/content/types';
import type { PageCard } from '../src/content/pageCard';

const SITE_NAME = 'ByteShaw';
const HOME_TITLE = 'ByteShaw — free KS3, GCSE & A Level Computer Science';
const HOME_DESCRIPTION =
  'Free Computer Science lessons for Years 7 to 13: interactive slide decks, Python coding labs that run in the browser, visualisers and exam practice for KS3, GCSE and A Level.';
const DEFAULT_IMAGE = '/images/hero-coding-pupils.webp';

const STAGE_NAME: Record<StageKey, string> = { ks3: 'Key Stage 3', gcse: 'GCSE', alevel: 'A Level' };

export interface Meta {
  title: string;
  description: string;
  image: string;
  noindex?: boolean;
  /** No such page: sent with status 404. */
  notFound?: boolean;
  /** schema.org data, as JSON-LD */
  jsonLd?: object[];
}

export function siteUrl(req: Request): string {
  const fromEnv = (process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (fromEnv) return fromEnv;
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol).split(',')[0];
  // Behind Firebase Hosting (your own domain), the address visitors used arrives as x-forwarded-host.
  const host = String(req.headers['x-forwarded-host'] || req.get('host')).split(',')[0].trim();
  return `${proto}://${host}`;
}

interface PageInfo { title: string; summary: string; section: string; card?: PageCard; updatedAt?: string; audience?: string }

/** Page details are looked up once a minute at most per address. */
const cache = new Map<string, { at: number; info: PageInfo | null }>();
async function pageInfo(stage: StageKey, slug: string): Promise<PageInfo | null> {
  const key = `${stage}/${slug}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.info;
  const db = getDb();
  if (!db) return null;
  const snap = await db.collection('pages').where('stage', '==', stage).where('slug', '==', slug)
    .select('title', 'summary', 'section', 'card', 'updatedAt', 'audience').limit(1).get();
  const d = snap.docs[0]?.data();
  const info = d ? { title: d.title, summary: d.summary || '', section: d.section || '', card: d.card, updatedAt: d.updatedAt, audience: typeof d.audience === 'string' && d.audience ? d.audience : undefined } : null;
  if (cache.size > 2000) cache.clear();
  cache.set(key, { at: Date.now(), info });
  return info;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function describePage(stage: StageKey, p: PageInfo): string {
  if (p.summary.trim()) return p.summary.trim();
  const parts: string[] = [];
  if (p.card?.lessons) parts.push(plural(p.card.lessons, 'lesson'));
  if (p.card?.activities) parts.push(`${p.card.activities} interactive ${p.card.activities === 1 ? 'activity' : 'activities'}`);
  const where = p.section ? ` (${p.section})` : '';
  const counts = parts.length ? `${parts.join(' and ')}. ` : '';
  return `${p.title}: ${counts}Free ${STAGE_NAME[stage]} Computer Science${where} from ${SITE_NAME}.`;
}

async function rawMetaFor(path: string, base: string, schoolId: string | null): Promise<Meta> {
  const home: Meta = {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    image: DEFAULT_IMAGE,
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: `${base}/`, inLanguage: 'en-GB' }],
  };
  if (path === '/' || path === '') return home;
  if (/^\/(admin|login)(\/|$)/.test(path)) return { ...home, title: `${SITE_NAME}`, noindex: true, jsonLd: [] };
  if (/^\/teachers\/?$/.test(path)) return { ...home, title: `Schemes of work and lesson plans for teachers — ${SITE_NAME}`, description: 'Free Computer Science schemes of work, lesson plans and year and weekly planners for KS3, GCSE and A Level.' };

  const m = /^\/learn\/([^/]+)(?:\/([^/]+))?\/?$/.exec(path);
  const notFound: Meta = { ...home, title: `Page not found — ${SITE_NAME}`, noindex: true, notFound: true, jsonLd: [] };
  if (!m || !isStage(m[1])) return notFound;
  const stage = m[1];
  const info = STAGES.find((s) => s.id === stage);
  const stageName = STAGE_NAME[stage];
  const crumbs = [
    { name: SITE_NAME, url: `${base}/` },
    { name: stageName, url: `${base}/learn/${stage}` },
  ];
  const breadcrumb = (items: { name: string; url: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
  });

  if (!m[2]) {
    return {
      title: `${stageName} Computer Science (${info?.years ?? ''}) — ${SITE_NAME}`.replace(' ()', ''),
      description: `Free ${stageName} Computer Science for ${info?.years ?? 'pupils'}. ${info?.blurb ?? ''}`.trim(),
      image: info?.image ?? DEFAULT_IMAGE,
      jsonLd: [breadcrumb(crumbs)],
    };
  }

  let page: PageInfo | null = null;
  try { page = await pageInfo(stage, decodeURIComponent(m[2])); } catch { /* storage not reachable: general tags */ }
  // Search engines aren't signed in: teachers-only pages are "not found" to them (the page still loads for teachers).
  if (!page || !audienceAllows(page.audience, schoolId, { isAdmin: false, isTeacher: false })) return notFound;
  const description = describePage(stage, page);
  return {
    title: `${page.title} — ${stageName} Computer Science | ${SITE_NAME}`,
    description,
    image: page.card?.picture || info?.image || DEFAULT_IMAGE,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: page.title,
        description,
        url: `${base}${path}`,
        inLanguage: 'en-GB',
        isAccessibleForFree: true,
        educationalLevel: stageName,
        about: 'Computer Science',
        ...(page.updatedAt ? { dateModified: page.updatedAt } : {}),
        provider: { '@type': 'Organization', name: SITE_NAME, url: `${base}/` },
      },
      breadcrumb([...crumbs, { name: page.title, url: `${base}${path}` }]),
    ],
  };
}

/** The tags for an address (path without the query). schoolId: the request is for a school's sub-domain — not search-indexed. */
export async function metaFor(path: string, base: string, schoolId: string | null): Promise<Meta> {
  const meta = await rawMetaFor(path, base, schoolId);
  return schoolId ? { ...meta, noindex: true } : meta;
}

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const absolute = (url: string, base: string) => (/^https?:\/\//.test(url) ? url : `${base}${url.startsWith('/') ? '' : '/'}${url}`);

/** Replaces the general tags in index.html with the ones for this address. */
export function injectMeta(html: string, meta: Meta, base: string, path: string): string {
  const url = `${base}${path === '/' ? '/' : path.replace(/\/+$/, '')}`;
  const tags = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${escapeAttr(url)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    '<meta property="og:locale" content="en_GB" />',
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(url)}" />`,
    `<meta property="og:image" content="${escapeAttr(absolute(meta.image, base))}" />`,
    // Lesson thumbnails are small: they suit the small preview card.
    `<meta name="twitter:card" content="${meta.image.startsWith('/thumbs/') ? 'summary' : 'summary_large_image'}" />`,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(absolute(meta.image, base))}" />`,
    ...(meta.jsonLd ?? []).map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  // index.html marks its general tags with <!-- seo --> … <!-- /seo -->.
  return html.replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/, `<!-- seo -->\n    ${tags}\n    <!-- /seo -->`);
}

export const seoRouter = Router();

seoRouter.get('/robots.txt', async (req, res) => {
  if (await schoolForRequest(req)) return res.type('text/plain').send('User-agent: *\nDisallow: /\n');
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\nDisallow: /api/\n\nSitemap: ${siteUrl(req)}/sitemap.xml\n`);
});

let sitemap: { at: number; base: string; xml: string } | null = null;
seoRouter.get('/sitemap.xml', async (req, res, next) => {
  try {
    if (await schoolForRequest(req)) return res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n');
    const base = siteUrl(req);
    if (!sitemap || sitemap.base !== base || Date.now() - sitemap.at > 10 * 60_000) {
      const urls: { loc: string; lastmod?: string }[] = [{ loc: `${base}/` }, { loc: `${base}/teachers` }, ...STAGES.map((s) => ({ loc: `${base}/learn/${s.id}` }))];
      const db = getDb();
      if (db) {
        const snap = await db.collection('pages').select('stage', 'slug', 'updatedAt', 'audience').get();
        for (const d of snap.docs) {
          const { stage, slug, updatedAt, audience } = d.data();
          if (isStage(stage) && slug && !audience) urls.push({ loc: `${base}/learn/${stage}/${encodeURIComponent(slug)}`, lastmod: typeof updatedAt === 'string' ? updatedAt.slice(0, 10) : undefined });
        }
      }
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url><loc>${escapeAttr(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
        .join('\n')}\n</urlset>\n`;
      sitemap = { at: Date.now(), base, xml };
    }
    res.type('application/xml').send(sitemap.xml);
  } catch (err) {
    next(err);
  }
});
