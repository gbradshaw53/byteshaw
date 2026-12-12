import { isDowneHouseHostname } from '../content/schoolHost';

/** True on a Downe House sub-domain (dhs-cs.<domain>), matching the server's isDowneHouseHost. */
export function isDowneHouseSite(): boolean {
  return typeof window !== 'undefined' && isDowneHouseHostname(window.location.hostname);
}
