import { useEffect, useState } from 'react';

/**
 * State kept in this browser's localStorage under `key`, so a pupil's
 * progress survives a reload. Nothing is sent to the server: ByteShaw has
 * no pupil accounts. `fix` repairs a saved value (or returns null to ignore it).
 */
export function useSavedState<T>(key: string, initial: () => T, fix: (saved: unknown) => T | null) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return (raw && fix(JSON.parse(raw))) || initial();
    } catch {
      return initial();
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked: progress just isn't kept */
    }
  }, [key, value]);

  return [value, setValue] as const;
}

/** A boolean list of exactly `length` items, or null. */
export function boolList(value: unknown, length: number): boolean[] | null {
  return Array.isArray(value) && value.length === length ? value.map(Boolean) : null;
}

/** Whole numbers from a saved list, kept below `max`. */
export function indexList(value: unknown, max: number): number[] {
  return Array.isArray(value) ? value.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < max) : [];
}
