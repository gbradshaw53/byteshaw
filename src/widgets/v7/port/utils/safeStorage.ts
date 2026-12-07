/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Prune volatile/temporary localStorage keys (e.g. transient downloads, link clicks, old cache entries)
 * when localStorage quota is exceeded to free up space.
 *
 * cs_curriculum_pages* (a school's whole curriculum, including embedded
 * images) was the actual multi-MB offender that filled an origin's quota
 * in practice — but it was missing from this list, so pruning only ever
 * freed a few KB of genuinely minor keys and the retry below still failed
 * for anything written after it, including small critical ones like
 * cs_user_role/cs_is_admin/cs_logged_in_user. Those are only ever
 * *guarded* against crashing on a failed write elsewhere (safeLocalStorageSet
 * callers) — a write that still fails here never persists, so on the next
 * mount App.tsx's `useState(() => localStorage.getItem('cs_user_role') ||
 * 'student')` initializer finds nothing and silently downgrades a real
 * teacher/admin session to 'student', hiding every admin-only control
 * (e.g. AdminControlsBar) with no visible error. cs_curriculum_pages* is
 * safe to evict under pressure — it's explicitly a best-effort offline
 * cache the app already reloads fresh from the server on every mount.
 */
function pruneVolatileStorage(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) {
        if (
          k.startsWith('downloads-') ||
          k.startsWith('links-') ||
          k.startsWith('video-watched-') ||
          k.startsWith('cs_page_blocks_') ||
          k.startsWith('cs_audit_logs_') ||
          k.startsWith('cs_curriculum_pages') ||
          k.includes('_temp_')
        ) {
          keysToRemove.push(k);
        }
      }
    }
    keysToRemove.forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch (_) {}
    });
  } catch (_) {}
}

// A single value bigger than this can't fit even in an entirely empty
// origin (Chrome/Edge/Firefox all cap a whole origin around 5-10MB; this
// leaves headroom for everything else already stored). Confirmed in
// production: a school's cs_curriculum_pages cache can grow past the
// origin's ENTIRE quota by itself — at that point pruneVolatileStorage has
// nothing left to usefully evict (the oversized value *is* the write being
// attempted), so retrying after pruning was guaranteed to fail every
// single time this gets called (on every curriculum save/reload), spamming
// the console with an identical warning instead of failing once and
// quietly staying failed like every other quota case here does.
const MAX_SINGLE_VALUE_LENGTH = 2_000_000; // ~4MB as UTF-16
const warnedTooLargeKeys = new Set<string>();

/**
 * Safe wrapper around localStorage.setItem that catches QuotaExceededError and other storage exceptions,
 * automatically prunes volatile storage on quota pressure, and never crashes the application.
 */
export function safeLocalStorageSet(key: string, value: string): boolean {
  if (value.length > MAX_SINGLE_VALUE_LENGTH) {
    if (!warnedTooLargeKeys.has(key)) {
      warnedTooLargeKeys.add(key);
      console.warn(`[SafeStorage] '${key}' (${(value.length / 1_000_000).toFixed(1)}MB) is too large to ever fit in localStorage — skipping without retrying. This value will never be cached locally; not an error requiring action.`);
    }
    return false;
  }
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err: any) {
    // If quota exceeded, attempt volatile cleanup and retry once
    if (err?.name === 'QuotaExceededError' || err?.code === 22 || err?.code === 1014) {
      try {
        pruneVolatileStorage();
        localStorage.setItem(key, value);
        return true;
      } catch (retryErr) {
        if (!warnedTooLargeKeys.has(key)) {
          warnedTooLargeKeys.add(key);
          console.warn(`[SafeStorage] Quota exceeded for key '${key}' even after pruning:`, retryErr);
        }
        return false;
      }
    }
    console.warn(`[SafeStorage] localStorage.setItem failed for key '${key}':`, err);
    return false;
  }
}

/**
 * Safe wrapper around localStorage.getItem.
 */
export function safeLocalStorageGet(key: string, defaultValue: string | null = null): string | null {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : defaultValue;
  } catch (err) {
    console.warn(`[SafeStorage] localStorage.getItem failed for key '${key}':`, err);
    return defaultValue;
  }
}

/**
 * Safe wrapper around localStorage.removeItem.
 */
export function safeLocalStorageRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[SafeStorage] localStorage.removeItem failed for key '${key}':`, err);
  }
}

/**
 * Safe JSON serializer for localStorage.
 */
export function safeLocalStorageSetJson<T>(key: string, value: T): boolean {
  try {
    const serialized = JSON.stringify(value);
    return safeLocalStorageSet(key, serialized);
  } catch (err) {
    console.warn(`[SafeStorage] JSON serialization failed for key '${key}':`, err);
    return false;
  }
}

/**
 * Safe JSON deserializer for localStorage.
 */
export function safeLocalStorageGetJson<T>(key: string, defaultValue: T | null = null): T | null {
  try {
    const raw = safeLocalStorageGet(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`[SafeStorage] JSON parse failed for key '${key}':`, err);
    return defaultValue;
  }
}
