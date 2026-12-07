/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * A caught value's real type is `unknown` (see tsconfig's
 * useUnknownInCatchVariables) — most code that reaches into a caught error
 * only ever wants its message string, so this is the one place that does
 * the narrowing instead of every catch block repeating
 * `err instanceof Error ? err.message : String(err)` (or, before this,
 * skipping the check entirely via `catch (err)`).
 */
export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

/** Same idea for the rarer case of reading a Node/Firebase-style `.code` off a caught error. */
export function getErrorCode(err: unknown): string | undefined {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}
