/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PrepAccent, PrepCodingSettings, PrepDifficulty } from '../../../../typesPrepCoding';

/** Colour theme per accent — full class names so Tailwind keeps them. */
export const ACCENTS: Record<PrepAccent, { label: string; gradient: string; soft: string; text: string; ring: string; button: string; dot: string }> = {
  cyan: { label: 'Ocean', gradient: 'from-cyan-500 via-sky-500 to-blue-600', soft: 'bg-cyan-50 dark:bg-cyan-950/40', text: 'text-cyan-700 dark:text-cyan-300', ring: 'ring-cyan-400/40', button: 'bg-cyan-600 hover:bg-cyan-700', dot: 'bg-cyan-500' },
  violet: { label: 'Galaxy', gradient: 'from-violet-500 via-purple-500 to-fuchsia-500', soft: 'bg-violet-50 dark:bg-violet-950/40', text: 'text-violet-700 dark:text-violet-300', ring: 'ring-violet-400/40', button: 'bg-violet-600 hover:bg-violet-700', dot: 'bg-violet-500' },
  emerald: { label: 'Forest', gradient: 'from-emerald-500 via-teal-500 to-cyan-600', soft: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', ring: 'ring-emerald-400/40', button: 'bg-emerald-600 hover:bg-emerald-700', dot: 'bg-emerald-500' },
  amber: { label: 'Sunset', gradient: 'from-amber-400 via-orange-500 to-rose-500', soft: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', ring: 'ring-amber-400/40', button: 'bg-orange-500 hover:bg-orange-600', dot: 'bg-orange-500' },
  rose: { label: 'Berry', gradient: 'from-rose-500 via-pink-500 to-fuchsia-600', soft: 'bg-rose-50 dark:bg-rose-950/40', text: 'text-rose-700 dark:text-rose-300', ring: 'ring-rose-400/40', button: 'bg-rose-600 hover:bg-rose-700', dot: 'bg-rose-500' },
};

export const DIFFICULTY: Record<PrepDifficulty, { label: string; pill: string; stars: string }> = {
  easy: { label: 'Easy', pill: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900', stars: '★☆☆' },
  medium: { label: 'Medium', pill: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900', stars: '★★☆' },
  hard: { label: 'Hard', pill: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900', stars: '★★★' },
};

/** Settings with their defaults filled in. */
export function resolvedSettings(s: PrepCodingSettings | undefined): Required<PrepCodingSettings> {
  return {
    aiMarking: s?.aiMarking ?? true,
    showHints: s?.showHints ?? true,
    revealModelAnswer: s?.revealModelAnswer ?? 'never',
    accent: s?.accent ?? 'cyan',
  };
}
