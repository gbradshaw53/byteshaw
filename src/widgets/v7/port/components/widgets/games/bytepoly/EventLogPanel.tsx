/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Terminal } from 'lucide-react';
import { GameState } from './types';

interface EventLogPanelProps {
  game: GameState;
}

/** Scrolling "System Event Log" terminal-styled feed — log entries are
 * stored most-recent-first by the reducer, so this renders them in order. */
export function EventLogPanel({ game }: EventLogPanelProps) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-1.5 bg-slate-900/60">
        <Terminal className="w-3.5 h-3.5 text-emerald-400" />
        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">System Event Log</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1 font-mono text-[11px] min-h-[140px] max-h-[260px]">
        {game.log.length === 0 ? (
          <p className="text-slate-600 italic">No events yet — roll the dice to begin.</p>
        ) : (
          game.log.map((entry) => (
            <p key={entry.id} className="text-slate-300">
              <span className="text-slate-600">[R{entry.round}]</span> {entry.message}
            </p>
          ))
        )}
      </div>
    </div>
  );
}
