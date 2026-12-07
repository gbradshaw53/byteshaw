/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Extracts a phase's planned duration in seconds from its free-text "timing"
// field (e.g. "5-10 mins" -> 10 min, "5 mins" -> 5 min). Falls back to 5 minutes
// when no number can be found so a malformed/blank timing never stalls the run.
export function parseTimingToSeconds(timing: string | undefined): number {
  const numbers = (timing || '').match(/\d+/g)?.map(Number) || [];
  if (numbers.length === 0) return 5 * 60;
  const minutes = numbers.length > 1 ? numbers[numbers.length - 1] : numbers[0];
  return Math.max(minutes, 1) * 60;
}

export function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(totalSeconds, 0);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Formats a duration for a human-readable summary, e.g. "50 mins" or "1h 10m".
export function formatDurationSummary(totalSeconds: number): string {
  const totalMinutes = Math.max(Math.round(totalSeconds / 60), 0);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min${minutes === 1 ? '' : 's'}`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}
