import type { Request } from 'express';
import { getDb } from './firebaseAdmin';
import { cleanSchool, subdomainOf, type School } from '../src/content/school';

/**
 * Schools (Firestore `schools/<id>` in ByteShaw's database), kept in memory for
 * a minute so every request can find its school from the address cheaply.
 */
let cache: { at: number; schools: School[] } | null = null;
const TTL = 60_000;

export const schoolsCollection = () => getDb()?.collection('schools') ?? null;

export async function listSchools(fresh = false): Promise<School[]> {
  if (!fresh && cache && Date.now() - cache.at < TTL) return cache.schools;
  const col = schoolsCollection();
  if (!col) return [];
  const snap = await col.get();
  const schools = snap.docs.map((d) => cleanSchool(d.id, d.data())).sort((a, b) => a.name.localeCompare(b.name));
  cache = { at: Date.now(), schools };
  return schools;
}

export function clearSchoolCache() {
  cache = null;
}

export function requestHost(req: Request): string {
  return String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
}

/** The school whose sub-domain this request is for (null on the main site). */
export async function schoolForRequest(req: Request): Promise<School | null> {
  const sub = subdomainOf(requestHost(req));
  if (!sub) return null;
  try {
    return (await listSchools()).find((s) => s.subdomains.includes(sub)) ?? null;
  } catch (err) {
    console.error('[schools] lookup failed', err);
    return null;
  }
}

export async function schoolById(id: string): Promise<School | null> {
  return (await listSchools()).find((s) => s.id === id) ?? null;
}
