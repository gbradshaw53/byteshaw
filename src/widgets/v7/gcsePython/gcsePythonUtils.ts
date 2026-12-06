/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared small helpers for the GCSE Python module — split out so
 * getSchoolId isn't duplicated between ClassesPanel.tsx and
 * useCurriculum.ts. Falls back to 'default-school', matching every other
 * cs_school_id read in the app (src/utils/api.ts, curriculumExport.ts,
 * widgetFileUpload.ts, etc.) — the previous two copies here each fell
 * back to just 'default', a different tenant id than the rest of the app
 * uses, so a signed-in user with no schoolId set yet would have their
 * GCSE Python data silently written to a different "school" than
 * everything else they do.
 */
export function getSchoolId(): string {
  return localStorage.getItem('cs_school_id') || 'default-school';
}

/**
 * Safely writes to localStorage without throwing QuotaExceededError or breaking
 * caller execution if localStorage is full or disabled.
 */
export function safeLocalStorageSet(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err: any) {
    console.warn(`[GCSE Python Storage] localStorage.setItem('${key}') failed:`, err);
    if (err?.name === 'QuotaExceededError' || err?.code === 22) {
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('gcse_python_milestones_') || k.startsWith('gcse_python_timeplan_')) && k !== key) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach(k => localStorage.removeItem(k));
        localStorage.setItem(key, value);
        return true;
      } catch (inner) {
        console.warn(`[GCSE Python Storage] Retry setItem failed for key '${key}':`, inner);
      }
    }
    return false;
  }
}
