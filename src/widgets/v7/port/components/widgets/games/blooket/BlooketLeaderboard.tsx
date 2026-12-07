/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, Flame } from 'lucide-react';
import { BlooketPlayer } from './blooketApi';

const MEDAL_STYLES = [
  'bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950',
  'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900',
  'bg-gradient-to-br from-orange-400 to-orange-600 text-orange-950',
];

/** Ranked by Tokens earned, highest first — shared by the host's live
 * dashboard and the final results screen so the two never render a
 * differently-sorted list. highlightUid (a student's own uid) picks out
 * their own row so they can find themselves at a glance in a full class list. */
export function BlooketLeaderboard({ players, highlightUid, limit }: { players: Record<string, BlooketPlayer>; highlightUid?: string; limit?: number }) {
  const ranked = Object.entries(players)
    .map(([uid, p]) => ({ uid, ...p }))
    .sort((a, b) => b.tokens - a.tokens)
    .slice(0, limit);

  if (ranked.length === 0) {
    return <p className="text-sm text-slate-400 italic text-center py-6">No players yet.</p>;
  }

  return (
    <div className="space-y-1.5">
      {ranked.map((p, idx) => (
        <div
          key={p.uid}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border-2 transition-all ${
            p.uid === highlightUid
              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-2 ring-indigo-200 dark:ring-indigo-800'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
          }`}
        >
          <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
            idx < 3 ? MEDAL_STYLES[idx] : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          }`}>
            {idx < 3 ? <Trophy className="w-3.5 h-3.5" /> : idx + 1}
          </span>
          <span className="flex-1 text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{p.name}</span>
          {p.streak >= 2 && (
            <span className="flex items-center gap-0.5 text-[10px] font-black text-orange-500" title={`${p.streak} correct in a row`}>
              <Flame className="w-3 h-3" />{p.streak}
            </span>
          )}
          <span className="shrink-0 text-sm font-black text-indigo-600 dark:text-indigo-400">{p.tokens.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}
