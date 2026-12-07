/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Lightbulb, Lock } from 'lucide-react';
import { HaskellActivity } from './haskellActivities';

interface HaskellWorkbenchConceptProps {
  activity: HaskellActivity;
  activityIndex: number;
  totalActivities: number;
}

/** Left panel: concept explanation, an illustrative snippet with a token
 * breakdown, the task spec, and a progressive hint/solution reveal — kept
 * as its own component (no state of its own) so HaskellWorkbenchBlock.tsx
 * stays under this project's 500-line convention. */
export function HaskellWorkbenchConcept({ activity, activityIndex, totalActivities }: HaskellWorkbenchConceptProps) {
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-400">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          Activity {activityIndex + 1} of {totalActivities} {'·'} {activity.label}
        </span>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{activity.title}</h3>
      </div>

      <div className="space-y-2.5">
        {activity.concept.map((p, i) => (
          <p key={i} className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p}</p>
        ))}
      </div>

      <div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-3.5 py-3 overflow-x-auto">
          <code className="font-mono text-[13px] text-cyan-700 dark:text-cyan-300 whitespace-pre">{activity.snippet}</code>
        </div>
        <ul className="mt-2.5 space-y-1.5">
          {activity.breakdown.map((row, i) => (
            <li key={i} className="flex items-baseline gap-2.5 text-xs">
              <code className="shrink-0 font-mono px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-violet-700 dark:text-violet-300 whitespace-nowrap">{row.token}</code>
              <span className="text-slate-500 dark:text-slate-400 leading-snug">{row.meaning}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/40 px-3.5 py-3">
        <span className="block text-[11px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">Your task</span>
        <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">{activity.task}</p>
      </div>

      <details className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden [&_summary::-webkit-details-marker]:hidden">
        <summary className="cursor-pointer select-none list-none px-3.5 py-2.5 text-[12.5px] font-bold text-violet-600 dark:text-violet-400 flex items-center gap-2">
          <Lightbulb className="w-3.5 h-3.5" /> Need a hint?
        </summary>
        <p className="px-3.5 pb-3.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">{activity.hint}</p>
      </details>
      <details className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden [&_summary::-webkit-details-marker]:hidden">
        <summary className="cursor-pointer select-none list-none px-3.5 py-2.5 text-[12.5px] font-bold text-violet-600 dark:text-violet-400 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5" /> Show full solution
        </summary>
        <div className="px-3.5 pb-3.5 space-y-2">
          <p className="text-[12.5px] text-slate-500 dark:text-slate-500">Try it yourself first {'—'} but if you're stuck, here's a correct answer:</p>
          <pre className="rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2.5 overflow-x-auto"><code className="font-mono text-[12.5px] text-slate-800 dark:text-slate-200 whitespace-pre">{activity.solution}</code></pre>
        </div>
      </details>
    </section>
  );
}
