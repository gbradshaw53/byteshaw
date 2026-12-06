/**
 * Pupils' progress lives only in their browser (ByteShaw has no accounts). These
 * helpers put it in a file the pupil keeps (e.g. in their school OneDrive) and
 * load it back on another computer or after the browser has been cleared.
 * Nothing is sent to ByteShaw.
 *
 * Only progress keys are saved: course content the apps cache in the browser
 * (gcse_python_milestones_…, gcse_python_timeplan_…) is left out, so loading an
 * old file never brings back an old version of a course.
 */
const PROGRESS_KEY = new RegExp(
  '^(' +
    [
      'gcse_python_completed_', // GCSE Python: exercises done
      'gcse_python_submissions$', // GCSE Python: checked answers
      'gcse_draft_', // GCSE Python: code being written
      'gcse_python_files_', // GCSE Python: extra files in the editor
      'gcse_python_theme$',
      'pyBasicsGuest:', // Python Basics: stars, badges, code
      'pyBasicsLocked:',
      'pyBasicsIntroSeen:',
      'pyBasicsTheme$',
      'byteshaw:', // checklists, Scratch activities, completed parts
    ].join('|') +
    ')',
);

const FILE_KIND = 'ByteShaw progress';
const MAX_FILE_BYTES = 5 * 1024 * 1024;

interface ProgressFile {
  kind: typeof FILE_KIND;
  version: 1;
  savedAt: string;
  items: Record<string, string>;
}

export const isProgressKey = (key: string) => PROGRESS_KEY.test(key);

function progressItems(): Record<string, string> {
  const items: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && isProgressKey(key)) items[key] = localStorage.getItem(key) ?? '';
  }
  return items;
}

/** Downloads this browser's progress as byteshaw-progress-<date>.json. Returns how many items were saved (0: no file). */
export function downloadProgress(): number {
  const items = progressItems();
  if (!Object.keys(items).length) return 0;
  const file: ProgressFile = { kind: FILE_KIND, version: 1, savedAt: new Date().toISOString(), items };
  const blob = new Blob([JSON.stringify(file)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `byteshaw-progress-${file.savedAt.slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return Object.keys(items).length;
}

/** Reads a progress file; throws an Error with a pupil-friendly message if it isn't one. */
export async function readProgressFile(file: File): Promise<ProgressFile> {
  if (file.size > MAX_FILE_BYTES) throw new Error('That file is too big to be a ByteShaw progress file.');
  let data: Partial<ProgressFile>;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error('That isn’t a ByteShaw progress file. Choose the file you saved with “Save my progress”.');
  }
  if (data?.kind !== FILE_KIND || !data.items || typeof data.items !== 'object') {
    throw new Error('That isn’t a ByteShaw progress file. Choose the file you saved with “Save my progress”.');
  }
  const items: Record<string, string> = {};
  for (const [key, value] of Object.entries(data.items)) {
    if (isProgressKey(key) && typeof value === 'string') items[key] = value;
  }
  return { kind: FILE_KIND, version: 1, savedAt: String(data.savedAt ?? ''), items };
}

/**
 * Puts a file's progress into this browser. Items in the file replace the same
 * items here; anything else already here is kept. Returns how many were loaded.
 */
export function restoreProgress(file: ProgressFile): number {
  let n = 0;
  for (const [key, value] of Object.entries(file.items)) {
    try {
      localStorage.setItem(key, value);
      n++;
    } catch {
      throw new Error('This browser is out of space for saved work, so the progress couldn’t all be loaded.');
    }
  }
  return n;
}
