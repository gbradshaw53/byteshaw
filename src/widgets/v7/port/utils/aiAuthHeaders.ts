import { getFreshIdToken } from './firebaseClient';

/** Headers for ByteShaw's AI routes (an admin's token when signed in; pupils need none). */
export async function aiAuthHeaders(): Promise<Record<string, string>> {
  const token = await getFreshIdToken().catch(() => null);
  return token ? { Authorization: `Bearer ${token}` } : {};
}
