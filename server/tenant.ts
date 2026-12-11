import type { Request } from 'express';

/**
 * True for requests to downehouse.<domain> (the Downe House subdomain), which sees
 * everything the public site does plus pages marked audience: 'downehouse'.
 * Reads the real host directly, unlike seo.ts's siteUrl() which SITE_URL can override.
 */
export function isDowneHouseHost(req: Request): boolean {
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim().toLowerCase();
  return host === 'downehouse' || host.startsWith('downehouse.');
}
