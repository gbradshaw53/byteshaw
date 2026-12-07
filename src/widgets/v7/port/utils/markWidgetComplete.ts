import { safeLocalStorageGet, safeLocalStorageSet } from './safeStorage';

/** Remembers in this browser that a pupil finished a widget (ByteShaw has no markbook). */
export function markWidgetGenuinelyComplete(block: { id: string; title?: string; type: string }, _sectionId?: string, _userRole?: string): void {
  const key = 'byteshaw:completed-widgets';
  try {
    const done = JSON.parse(safeLocalStorageGet(key) || '{}') as Record<string, boolean>;
    done[block.id] = true;
    safeLocalStorageSet(key, JSON.stringify(done));
  } catch {
    /* storage blocked */
  }
}
