/** Checking a GCSE Python task's output in the browser (ByteShaw has no AI marking for these yet). */

export interface GradingResult {
  score: number;
  max: number;
  feedback: string;
  suggestions: string;
  // Set when the AI examiner API couldn't actually be reached — score/
  // feedback are meaningless placeholders in that case (previously a
  // fabricated near-full mark with generic praise, regardless of what the
  // student actually wrote) and must NOT be shown as a real grade.
  isError?: boolean;
}

/** A rough stand-in for the real AI judgement, used only when the AI check
 *  itself couldn't be reached at all — not a replacement for it. Tries the
 *  task's sample output and hints as regex/substring patterns against what
 *  the program actually printed, then falls back to the lenient "did it
 *  print something real, with no error" heuristic — good enough to not
 *  leave a student whose device can't reach the checker right now looking
 *  completely stuck. See pyBasicsApi.ts's regexFallbackCheck for the same
 *  shape used in the Python Basics widget. */
export function regexFallbackCheck(sampleOutput: string | undefined, hints: string[] | undefined, output: string): boolean {
  const trimmed = (output || '').trim();
  if (!trimmed) return false;
  if (/error|traceback/i.test(trimmed)) return false;
  for (const pattern of [sampleOutput, ...(hints || [])]) {
    if (!pattern) continue;
    try {
      if (new RegExp(pattern.trim(), 'i').test(trimmed)) return true;
    } catch { /* not a valid pattern — expected, these are prose hints */ }
  }
  return true;
}
