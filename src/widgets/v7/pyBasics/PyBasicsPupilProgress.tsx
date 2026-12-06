/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Star, ArrowRight, Lock } from 'lucide-react';
import { PY_BASICS_WEEKS, TOTAL_POSSIBLE_STARS, PyBasicsWeek } from './pyBasicsContent';
import { unitProgress, pace, unitsDue, firstActivity } from './pyBasicsInsights';
import { PyBasicsProgressBar } from './PyBasicsProgressBar';

/** "My Progress" for pupils (Year 8): big, readable, and every unit card
 *  takes them straight back to that week. Staff still use the compact
 *  PyBasicsUnitsChart in their own panel. */

const UNIT_COLOURS = ['#818cf8', '#34d399', '#f472b6', '#fbbf24'];

const EXTRA_BADGES = [
  { id: 'badge_all_bonus', emoji: '💎', name: 'Bonus Hunter', how: 'Do every bonus task' },
  { id: 'badge_all_extension', emoji: '🧠', name: 'Extension Elite', how: 'Do every extension task' },
  { id: 'badge_complete', emoji: '🏆', name: 'Python Pioneer', how: 'Finish the whole course' },
];

interface Props {
  totalStars: number;
  completedItemIds: Set<string>;
  completedAt: Record<string, string>;
  unlockedBadges: Set<string>;
  week: PyBasicsWeek;
  onOpenWeek: (weekId: string) => void;
  themeMode?: 'dark' | 'light';
}

function Ring({ pct, colour, size = 96, light = false }: { pct: number; colour: string; size?: number; light?: boolean }) {
  const reduce = useReducedMotion();
  const stroke = 9;
  const r = (size - stroke) / 2;
  const p = Math.max(0, Math.min(100, pct)) / 100;
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={light ? '#e2e8f0' : '#1e293b'} strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colour} strokeWidth={stroke} strokeLinecap="round"
          initial={{ pathLength: reduce ? p : 0 }} animate={{ pathLength: p }} transition={{ duration: 0.9 }}
          style={{ opacity: p > 0 ? 1 : 0 }} />
      </svg>
      <span className="absolute text-xl font-black text-slate-900 dark:text-white tabular-nums">{Math.round(pct)}%</span>
    </span>
  );
}

export function PyBasicsPupilProgress({ totalStars, completedItemIds, completedAt, unlockedBadges, week, onOpenWeek, themeMode = 'dark' }: Props) {
  const light = themeMode === 'light';
  const units = unitProgress({ completedItemIds: Array.from(completedItemIds), completedAt } as any);
  const p = pace(units, unitsDue(firstActivity([{ completedAt } as any])));
  const tone = p.pace === 'ahead' ? (light ? 'bg-emerald-100 text-emerald-700 border-emerald-300' : 'bg-emerald-900/60 text-emerald-300 border-emerald-700')
    : p.pace === 'on-pace' ? (light ? 'bg-sky-100 text-sky-700 border-sky-300' : 'bg-sky-900/60 text-sky-300 border-sky-700')
      : p.pace === 'behind' ? (light ? 'bg-amber-100 text-amber-700 border-amber-300' : 'bg-amber-900/50 text-amber-300 border-amber-700')
        : (light ? 'bg-slate-100 text-slate-600 border-slate-300' : 'bg-slate-800 text-slate-300 border-slate-700');
  const toneText = p.pace === 'ahead' ? 'Ahead 🚀' : p.pace === 'on-pace' ? 'On track 👍' : p.pace === 'behind' ? 'Catch up ⏳' : 'Ready to start';
  const starPct = TOTAL_POSSIBLE_STARS ? (totalStars / TOTAL_POSSIBLE_STARS) * 100 : 0;

  const badges = [
    ...PY_BASICS_WEEKS.map((w) => ({ id: w.badgeId, emoji: w.badgeEmoji, name: w.badgeName, how: `Finish Week ${w.weekNumber}` })),
    ...EXTRA_BADGES,
  ];

  return (
    <div className="space-y-5">
      {/* Headline: stars, units, pace */}
      <div className="grid md:grid-cols-[auto_1fr] gap-6 items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
        <div className="flex items-center gap-4">
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
            <Star className="w-10 h-10 text-amber-400 fill-amber-400" />
          </div>
          <div>
            <div className="text-4xl font-black text-slate-900 dark:text-white tabular-nums">{totalStars}<span className="text-xl text-slate-400 dark:text-slate-400"> / {TOTAL_POSSIBLE_STARS}</span></div>
            <div className="text-sm font-bold text-amber-600 dark:text-amber-300">stars collected</div>
          </div>
        </div>
        <div className="space-y-3 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xl font-black text-slate-900 dark:text-white">{p.completed} of {units.length} units complete</span>
            <span className={`px-3 py-1 rounded-full text-sm font-black border ${tone}`}>{toneText}</span>
          </div>
          <p className="text-base text-slate-600 dark:text-slate-300">{p.message}</p>
          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
              initial={{ width: 0 }} animate={{ width: `${starPct}%` }} transition={{ duration: 0.9 }} />
          </div>
        </div>
      </div>

      {/* One card per unit — click to go to that week */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {units.map((u, i) => {
          const corePct = u.coreTotal ? (u.coreDone / u.coreTotal) * 100 : 0;
          const isDue = i + 1 === p.due;
          const cta = u.complete ? 'Look back' : u.coreDone > 0 ? 'Carry on' : 'Start';
          return (
            <button key={u.id} type="button" onClick={() => onOpenWeek(u.id)}
              className={`text-left rounded-2xl border-2 p-5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition cursor-pointer flex flex-col gap-4 ${isDue ? 'border-indigo-500' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600'}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">Unit {u.number}</span>
                {isDue && <span className="px-2 py-0.5 rounded-full text-xs font-black bg-indigo-600 text-white">This week</span>}
                {u.complete && <span className="px-2 py-0.5 rounded-full text-xs font-black bg-emerald-600 text-white">Done ✓</span>}
              </div>
              <div className="flex items-center gap-4">
                <Ring pct={corePct} colour={UNIT_COLOURS[i % UNIT_COLOURS.length]} light={light} />
                <div className="min-w-0">
                  <div className="text-lg font-black text-slate-900 dark:text-white leading-snug">{u.title}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-300 mt-1">{u.coreDone} of {u.coreTotal} main tasks</div>
                  <div className="text-sm text-amber-600 dark:text-amber-300 mt-0.5">⭐ {u.extraDone} of {u.extraTotal} extra tasks</div>
                </div>
              </div>
              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-black text-indigo-600 dark:text-indigo-300">
                {cta} <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          );
        })}
      </div>

      {/* This week's badge bar */}
      <PyBasicsProgressBar week={week} completed={completedItemIds} themeMode={themeMode} />

      {/* Badges, with what each one is for */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
        <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4">My badges</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {badges.map((b) => {
            const got = unlockedBadges.has(b.id);
            return (
              <div key={b.id} className={`rounded-2xl border p-4 text-center ${got ? 'border-amber-500/50 bg-amber-500/10' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50'}`}>
                <div className={`text-5xl mb-2 ${got ? '' : 'grayscale opacity-30'}`}>{b.emoji}</div>
                <div className={`text-sm font-black ${got ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-300'}`}>{b.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-center gap-1">
                  {got ? 'Earned!' : <><Lock className="w-3 h-3" /> {b.how}</>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
