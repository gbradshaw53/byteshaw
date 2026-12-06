/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import type { PyBasicsWeek } from './pyBasicsContent';

/** Glossy 3D bar at the top of Python Basics: this week's progress towards
 *  its badge (core + bonus tasks, as the badge needs), with a marker where
 *  the core tasks end. */
export function PyBasicsProgressBar({ week, completed, themeMode = 'dark' }: { week: PyBasicsWeek; completed: Set<string>; themeMode?: 'dark' | 'light' }) {
  const light = themeMode === 'light';
  const core = week.items.filter((i) => i.type === 'exercise');
  const bonus = week.items.filter((i) => i.type === 'bonus');
  const coreDone = core.filter((i) => completed.has(i.id)).length;
  const bonusDone = bonus.filter((i) => completed.has(i.id)).length;
  const total = core.length + bonus.length;
  const done = coreDone + bonusDone;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const corePct = total ? (core.length / total) * 100 : 100;
  const finished = done >= total && total > 0;

  // Starts empty and grows in, and glows whenever it goes up.
  const [shown, setShown] = useState(0);
  const [pulse, setPulse] = useState(false);
  const last = useRef(pct);
  useEffect(() => {
    const t = setTimeout(() => setShown(pct), 60);
    if (pct > last.current) { setPulse(true); setTimeout(() => setPulse(false), 800); }
    last.current = pct;
    return () => clearTimeout(t);
  }, [pct, week.id]);

  const fill = finished
    ? 'linear-gradient(180deg,#86efac 0%,#22c55e 45%,#15803d 100%)'
    : 'linear-gradient(180deg,#a5b4fc 0%,#6366f1 40%,#7c3aed 75%,#5b21b6 100%)';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 pt-3 pb-4">
      <style>{`@keyframes pyb-sweep{0%{transform:translateX(-120%)}60%,100%{transform:translateX(320%)}}
@keyframes pyb-glow{0%{box-shadow:0 0 0 0 rgba(167,139,250,.75)}100%{box-shadow:0 0 0 10px rgba(167,139,250,0)}}`}</style>
      <div className="flex items-center justify-between gap-2 text-sm font-bold mb-2.5">
        <span className="text-slate-600 dark:text-slate-300">Week {week.weekNumber}: <span className="text-slate-900 dark:text-white">{coreDone}/{core.length}</span> core{bonus.length ? <> · <span className="text-slate-900 dark:text-white">{bonusDone}/{bonus.length}</span> bonus</> : null}</span>
        <span className={finished ? 'text-emerald-600 dark:text-emerald-400' : 'text-violet-600 dark:text-violet-300'}>{finished ? `${week.badgeEmoji} Badge earned!` : `${pct}% to ${week.badgeEmoji} ${week.badgeName}`}</span>
      </div>

      {/* Sunken track */}
      <div
        className="relative h-5 rounded-full"
        style={light
          ? { background: 'linear-gradient(180deg,#e2e8f0,#cbd5e1)', boxShadow: 'inset 0 2px 4px rgba(0,0,0,.18), inset 0 -1px 0 rgba(255,255,255,.5), 0 1px 0 rgba(255,255,255,.4)' }
          : { background: 'linear-gradient(180deg,#0b1222,#1e293b)', boxShadow: 'inset 0 2px 4px rgba(0,0,0,.7), inset 0 -1px 0 rgba(255,255,255,.06), 0 1px 0 rgba(255,255,255,.05)' }}
      >
        {/* Raised, glossy fill */}
        <div
          className="absolute top-0.5 bottom-0.5 left-0.5 rounded-full overflow-hidden"
          style={{
            width: shown ? `calc(${shown}% - 4px)` : 0,
            minWidth: shown ? 14 : 0,
            transition: 'width 1s cubic-bezier(.22,1,.36,1)',
            background: fill,
            boxShadow: '0 1px 2px rgba(0,0,0,.5), inset 0 -2px 3px rgba(0,0,0,.25)',
            animation: pulse ? 'pyb-glow .8s ease-out' : undefined,
          }}
        >
          {/* Top highlight (the 3D gloss) */}
          <div className="absolute left-1.5 right-1.5 top-[2px] h-[38%] rounded-full" style={{ background: 'linear-gradient(180deg,rgba(255,255,255,.65),rgba(255,255,255,.08))' }} />
          {/* A light sweeping across every few seconds */}
          <div className="absolute inset-y-0 w-1/3" style={{ background: 'linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent)', animation: 'pyb-sweep 3.2s ease-in-out infinite' }} />
        </div>

        {/* Where the core tasks end and the bonus tasks begin */}
        {bonus.length > 0 && (
          <div className="absolute -top-1 -bottom-1 w-[3px] rounded-full z-10" style={{ left: `${corePct}%`, background: light ? 'rgba(30,41,59,.45)' : 'rgba(226,232,240,.55)', boxShadow: '0 0 3px rgba(0,0,0,.4)' }} title="Core tasks end here; then the bonus tasks" />
        )}
      </div>
    </div>
  );
}
