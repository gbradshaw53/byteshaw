import type { Request } from 'express';
import { readUser } from './auth';
import { schoolForRequest } from './schools';
import { audienceAllows } from '../src/content/audience';

/**
 * Which pages and widgets a request may see (see src/content/audience.ts): audience <school id> shows only
 * on that school's sub-domain (e.g. dhs-cs.byteshaw.com), <school id>:teachers only there to signed-in
 * teachers; admins see everything anywhere.
 */
export async function audienceFilter(req: Request): Promise<(audience?: string) => boolean> {
  const school = await schoolForRequest(req);
  const user = await readUser(req);
  const viewer = { isAdmin: user?.isAdmin ?? false, isTeacher: user?.isTeacher ?? false };
  // Worked out once, so the filter itself stays synchronous.
  if (viewer.isAdmin) return () => true;
  return (audience) => audienceAllows(audience, school?.id, viewer);
}
