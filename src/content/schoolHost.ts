/**
 * The Downe House sub-domains (dhs-cs.<domain>; also dhs-sc and the older downehouse).
 * Shared by the server (server/tenant.ts) and the browser (src/lib/schoolSite.ts).
 */
export const DOWNE_HOUSE_SUBDOMAINS = ['dhs-cs', 'dhs-sc', 'downehouse'];

/** True if a host name (without port) is a Downe House sub-domain. */
export function isDowneHouseHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/:\d+$/, '');
  return DOWNE_HOUSE_SUBDOMAINS.some((s) => host === s || host.startsWith(`${s}.`));
}
