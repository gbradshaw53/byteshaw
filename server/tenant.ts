import type { Request } from 'express';
import { isDowneHouseHostname } from '../src/content/schoolHost';

/**
 * True for requests to a Downe House sub-domain (dhs-cs.<domain>, or the older
 * downehouse.<domain>), which sees everything the public site does plus pages
 * marked audience: 'downehouse'.
 * Reads the real host directly, unlike seo.ts's siteUrl() which SITE_URL can override.
 */
export function isDowneHouseHost(req: Request): boolean {
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
  return isDowneHouseHostname(host);
}
