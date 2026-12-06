/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PyBasicsProgress } from './pyBasicsApi';
import { looksLikeGenuineAttempt } from './pyBasicsContent';

/** Python Basics for guests (public site, nobody signed in): progress is
 *  kept in this browser only — nothing is sent to the server — and answers
 *  are checked by a simple rule here instead of the AI (which needs a
 *  sign-in). Cleared with the browser's own site data. */

/** 'guest': nobody signed in. 'locked': a signed-in pupil while their
 *  school's personal data is locked — kept on the device and merged into
 *  their real progress once it's unlocked (see pyBasicsApi.ts). */
type Kind = 'guest' | 'locked';
const keyFor = (instanceId: string, kind: Kind = 'guest') => {
  const school = (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school';
  const who = kind === 'locked' ? `:${localStorage.getItem('cs_logged_in_user') || 'pupil'}` : '';
  return `${kind === 'locked' ? 'pyBasicsLocked' : 'pyBasicsGuest'}:${school}${who}:${instanceId}`;
};

export function clearLockedProgress(instanceId: string) {
  try { localStorage.removeItem(keyFor(instanceId, 'locked')); } catch { /* ignore */ }
}

/** Server progress + what was done on this device while locked: everything
 *  passed in either counts, best stars win, the device's code drafts win
 *  (they're newer). */
export function mergeProgress(server: PyBasicsProgress | null, local: PyBasicsProgress): PyBasicsProgress {
  const s = server || ({} as PyBasicsProgress);
  const stars = { ...(s.starsByItem || {}) };
  for (const [k, v] of Object.entries(local.starsByItem || {})) stars[k] = Math.max(stars[k] || 0, v);
  return {
    ...s, ...local,
    completedItemIds: [...new Set([...(s.completedItemIds || []), ...(local.completedItemIds || [])])],
    unlockedBadges: [...new Set([...(s.unlockedBadges || []), ...(local.unlockedBadges || [])])],
    starsByItem: stars,
    codeDrafts: { ...(s.codeDrafts || {}), ...(local.codeDrafts || {}) },
    completedAt: { ...(local.completedAt || {}), ...(s.completedAt || {}) },
    studentName: s.studentName || local.studentName,
  };
}

export function loadGuestProgress(instanceId: string, kind: Kind = 'guest'): PyBasicsProgress | null {
  try {
    const raw = localStorage.getItem(keyFor(instanceId, kind));
    return raw ? (JSON.parse(raw) as PyBasicsProgress) : null;
  } catch {
    return null;
  }
}

/** Same merge the server does: newly passed items get a "first passed" time. */
export function saveGuestProgress(instanceId: string, patch: Partial<Omit<PyBasicsProgress, 'studentUid' | 'updatedAt'>>, kind: Kind = 'guest') {
  try {
    const prev = loadGuestProgress(instanceId, kind);
    const completedAt = { ...(prev?.completedAt || {}) };
    const now = new Date().toISOString();
    for (const id of patch.completedItemIds || []) if (!completedAt[id]) completedAt[id] = now;
    const next: PyBasicsProgress = {
      studentUid: 'guest',
      studentName: patch.studentName || prev?.studentName || 'Guest',
      completedItemIds: patch.completedItemIds ?? prev?.completedItemIds ?? [],
      starsByItem: patch.starsByItem ?? prev?.starsByItem ?? {},
      unlockedBadges: patch.unlockedBadges ?? prev?.unlockedBadges ?? [],
      codeDrafts: patch.codeDrafts ?? prev?.codeDrafts ?? {},
      completedAt,
      updatedAt: now,
    };
    localStorage.setItem(keyFor(instanceId, kind), JSON.stringify(next));
  } catch { /* private mode / storage full: the guest just isn't saved */ }
}

/** Techniques a task's description names, and what the code must (or, for
 *  "not max()", must not) contain. Descriptions are written for the AI, so
 *  this only catches the clear-cut ones. */
const TECHNIQUES: { when: RegExp; code: RegExp; must: boolean; name: string }[] = [
  { when: /modulo/i, code: /%/, must: true, name: 'the modulo operator (%)' },
  { when: /power operator/i, code: /\*\*/, must: true, name: 'the power operator (**)' },
  { when: /math\.sqrt|square root/i, code: /sqrt\s*\(/, must: true, name: 'math.sqrt()' },
  { when: /not max\(\)/i, code: /\bmax\s*\(/, must: false, name: 'max()' },
  { when: /not \.count\(\)/i, code: /\.count\s*\(/, must: false, name: '.count()' },
  { when: /while loop|\bwhile\b/i, code: /\bwhile\b/, must: true, name: 'a while loop' },
  { when: /for loop|\bloop through\b/i, code: /\bfor\b/, must: true, name: 'a for loop' },
  { when: /\bfunction\b|\bdef\b/i, code: /\bdef\s+\w+/, must: true, name: 'your own function (def)' },
  { when: /\binput\b/i, code: /\binput\s*\(/, must: true, name: 'input()' },
];

/** The offline check for guests: changed the starting code, uses any
 *  technique the task names, ran without an error and printed something. */
export function guestCheck(p: { output: string; studentCode: string; startingCode?: string; expectedHints?: string[] }): { passed: boolean; feedback: string } {
  const out = (p.output || '').trim();
  if (!looksLikeGenuineAttempt(p.studentCode, p.startingCode)) return { passed: false, feedback: 'Change the starting code to do what the task asks, then run it again.' };
  if (!out || /no printed output/i.test(out)) return { passed: false, feedback: "Your code didn't print anything yet — add a print() and run it again." };
  if (/python error/i.test(out)) return { passed: false, feedback: "There's an error in your code — read the message above and try again." };
  const task = (p.expectedHints || []).join(' ');
  for (const t of TECHNIQUES) {
    if (!t.when.test(task)) continue;
    const has = t.code.test(p.studentCode || '');
    if (t.must && !has) return { passed: false, feedback: `Nearly — this task needs ${t.name}. Try using it.` };
    if (!t.must && has) return { passed: false, feedback: `This task asks you to do it without ${t.name}.` };
  }
  return { passed: true, feedback: 'Nice — your code works! (Guest check: sign in to have your answers checked properly.)' };
}
