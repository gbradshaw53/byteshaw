/**
 * Stand-ins for the CompshawV7 helpers that ported widgets import. ByteShaw
 * is public with no pupil accounts, so nothing here talks to a server:
 * "XP" just remembers, in this browser, which parts a pupil has finished.
 */
import type { CurriculumBlock } from '../../content/types';

export type { CurriculumBlock };

export function safeLocalStorageGet(key: string, fallback: string | null = null): string | null {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function safeLocalStorageSet(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeLocalStorageRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* blocked */
  }
}

/** V7 scoped keys per school portal; ByteShaw has one site. */
export const portalScopedKey = (key: string) => `byteshaw:${key}`;

const DONE_KEY = 'byteshaw:completed-parts';

function readDone(): Record<string, boolean> {
  try {
    return JSON.parse(safeLocalStorageGet(DONE_KEY) || '{}') as Record<string, boolean>;
  } catch {
    return {};
  }
}

/** Marks a part of a widget finished (once). Returns true the first time. Points are not recorded. */
export function awardXpOnce(blockId: string | undefined, featureKey: string, points: number, onScore?: (points: number) => void): boolean {
  if (!blockId) return false;
  const done = readDone();
  const key = `${blockId}_${featureKey}`;
  if (done[key]) return false;
  done[key] = true;
  safeLocalStorageSet(DONE_KEY, JSON.stringify(done));
  onScore?.(points);
  return true;
}

export function hasAwardedXp(blockId: string | undefined, featureKey: string): boolean {
  return Boolean(blockId && readDone()[`${blockId}_${featureKey}`]);
}

// Message boxes in the site's own theme (not the browser's pop-ups).
export { appAlert, appConfirm, appPrompt, appError } from '../../components/ui/siteDialog';
