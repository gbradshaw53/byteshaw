import crypto from 'crypto';

/**
 * Teacher passes for server apps. A signed-in admin or teacher gets a pass for one app (widget id) that
 * lasts TEACHER_PASS_HOURS; the app runner checks it with the same key (APPS_TEACHER_KEY, set on both
 * Cloud Run services; locally the dev server makes one and gives it to the runner it starts) and tells
 * the app with the header "x-byteshaw-teacher: 1". Apps never see the key.
 */
export const TEACHER_PASS_HOURS = 12;

export function teacherKey(): string {
  return (process.env.APPS_TEACHER_KEY || '').trim();
}

/** "<expires ms>.<signature>", or '' when no key is set. */
export function teacherPass(appId: string): string {
  const key = teacherKey();
  if (!key) return '';
  const expires = Date.now() + TEACHER_PASS_HOURS * 3600_000;
  const sig = crypto.createHmac('sha256', key).update(`${appId}.${expires}`).digest('base64url');
  return `${expires}.${sig}`;
}
