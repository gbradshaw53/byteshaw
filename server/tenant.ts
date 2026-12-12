import type { Request } from 'express';
import { readUser } from './auth';
import { schoolForRequest } from './schools';

/**
 * Which pages a request may see. Pages marked audience: <school id> show only on
 * that school's sub-domain (e.g. dhs-cs.byteshaw.com), and to admins anywhere.
 */
export async function audienceFilter(req: Request): Promise<(audience?: string) => boolean> {
  const school = await schoolForRequest(req);
  let admin: boolean | null = null;
  const isAdmin = async () => (admin ??= (await readUser(req))?.isAdmin ?? false);
  // Admins see everything; work it out once so the filter itself stays synchronous.
  if (await isAdmin()) return () => true;
  return (audience) => !audience || audience === school?.id;
}
