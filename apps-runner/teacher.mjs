// Teacher passes: ByteShaw (server/serverAppTeacher.ts) signs "<expires ms>.<signature>" for one app when a
// signed-in admin or teacher opens it; the runner checks it here with the same APPS_TEACHER_KEY and tells
// the app with the header "x-byteshaw-teacher: 1". The key never reaches the apps (appProcess.mjs gives
// them a short, fixed list of settings), and the header is removed from everyone else's requests.
import crypto from 'node:crypto';

export const PASS_PARAM = 'byteshaw_teacher';
export const TEACHER_HEADER = 'x-byteshaw-teacher';
const KEY = (process.env.APPS_TEACHER_KEY || '').trim();

export function validPass(appId, pass) {
  if (!KEY || typeof pass !== 'string' || pass.length > 200) return false;
  const [expires, sig] = pass.split('.');
  if (!/^\d{10,16}$/.test(expires || '') || !sig || Number(expires) < Date.now()) return false;
  const want = crypto.createHmac('sha256', KEY).update(`${appId}.${expires}`).digest();
  let got;
  try {
    got = Buffer.from(sig, 'base64url');
  } catch {
    return false;
  }
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

/** Takes the pass out of a path ("/x?a=1&byteshaw_teacher=…" → "/x?a=1") and says whether it was valid. */
export function takePass(appId, path) {
  if (!path || !path.includes(PASS_PARAM)) return { path, teacher: false };
  const url = new URL(path, 'http://runner');
  const pass = url.searchParams.get(PASS_PARAM);
  url.searchParams.delete(PASS_PARAM);
  return { path: url.pathname + url.search, teacher: validPass(appId, pass) };
}

export const hasTeacherKey = () => Boolean(KEY);
