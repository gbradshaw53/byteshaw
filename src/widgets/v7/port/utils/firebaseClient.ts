/**
 * ByteShaw stand-in for V7's Firebase client. ByteShaw has no pupil accounts
 * and widgets never talk to Firestore directly: the only sign-in is an admin's,
 * whose token is passed to ByteShaw's own API.
 */
import { getFirebaseAuth } from '../../../../lib/firebase';

/* eslint-disable @typescript-eslint/no-explicit-any */
/** No direct Firestore access from widgets on ByteShaw. */
export function getClientDb(): any {
  return null;
}
export function getClientStorage(): any {
  return null;
}
export function getAuthInstance(): any {
  return getFirebaseAuth();
}
export async function getFreshIdToken(): Promise<string | null> {
  const user = getFirebaseAuth()?.currentUser;
  return user ? user.getIdToken() : null;
}
export function waitForAuthReady(): Promise<void> {
  return Promise.resolve();
}
export async function recoverSessionFromFirebaseAuth(): Promise<null> {
  return null;
}
export function clearCacheAndTokens(): void {}
