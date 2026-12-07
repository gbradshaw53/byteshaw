/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { BlooketGameMode } from './blooketApi';

export const MODE_THEMES: Record<BlooketGameMode, {
  border: string; bg: string; headerText: string; barFrom: string; barTo: string; ring: string;
}> = {
  cafe: {
    border: 'border-amber-300 dark:border-amber-800',
    bg: 'bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 dark:from-amber-950/30 dark:via-orange-950/20 dark:to-amber-950/30',
    headerText: 'text-amber-800 dark:text-amber-300',
    barFrom: 'from-amber-400', barTo: 'to-orange-500',
    ring: 'border-amber-300 dark:border-amber-700 hover:border-amber-500',
  },
  factory: {
    border: 'border-slate-400 dark:border-slate-600',
    bg: 'bg-gradient-to-br from-slate-100 via-zinc-50 to-slate-100 dark:from-slate-800/40 dark:via-zinc-900/30 dark:to-slate-800/40',
    headerText: 'text-slate-700 dark:text-slate-300',
    barFrom: 'from-slate-500', barTo: 'to-zinc-600',
    ring: 'border-slate-300 dark:border-slate-600 hover:border-slate-500',
  },
  space: {
    border: 'border-indigo-400 dark:border-indigo-700',
    bg: 'bg-gradient-to-br from-indigo-100 via-violet-50 to-indigo-100 dark:from-indigo-950/40 dark:via-violet-950/30 dark:to-indigo-950/40',
    headerText: 'text-indigo-700 dark:text-indigo-300',
    barFrom: 'from-indigo-500', barTo: 'to-violet-600',
    ring: 'border-indigo-300 dark:border-indigo-700 hover:border-indigo-500',
  },
  ocean: {
    border: 'border-teal-400 dark:border-teal-700',
    bg: 'bg-gradient-to-br from-teal-100 via-cyan-50 to-teal-100 dark:from-teal-950/40 dark:via-cyan-950/30 dark:to-teal-950/40',
    headerText: 'text-teal-700 dark:text-teal-300',
    barFrom: 'from-teal-500', barTo: 'to-cyan-600',
    ring: 'border-teal-300 dark:border-teal-700 hover:border-teal-500',
  },
};
