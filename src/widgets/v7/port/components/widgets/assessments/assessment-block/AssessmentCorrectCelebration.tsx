/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';

interface AssessmentCorrectCelebrationProps {
  /** Bumped by the parent tab exactly once per fresh correct answer — never
   * re-fires just from re-rendering an already-checked question. */
  trigger: number;
}

const CHEERS = [
  'Correct! Nice work! 🎉',
  "Spot on! Keep it up! 🚀",
  "You've nailed it! 💪",
  'Excellent! ⭐',
  'Great thinking! 🧠',
];

/**
 * A brief, auto-dismissing confetti toast for a correct assessment answer —
 * same pattern as SandboxCelebration, reused here rather than a new one, on
 * top of (not instead of) the existing "Correct! (+10 XP)" panel.
 */
export function AssessmentCorrectCelebration({ trigger }: AssessmentCorrectCelebrationProps) {
  const [visible, setVisible] = useState(false);
  const [cheer, setCheer] = useState(CHEERS[0]);

  useEffect(() => {
    if (trigger === 0) return; // initial mount — not a real answer
    setCheer(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
    setVisible(true);

    // Same z-index reasoning as SandboxCelebration: canvas-confetti's own
    // injected canvas defaults far below this app's modal layers.
    const CONFETTI_Z_INDEX = 100010;
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.3 }, colors: ['#10b981', '#6366f1', '#f59e0b', '#06b6d4'], zIndex: CONFETTI_Z_INDEX });

    const dismiss = window.setTimeout(() => setVisible(false), 2200);
    return () => window.clearTimeout(dismiss);
  }, [trigger]);

  return (
    <div
      aria-live="polite"
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-[100010] transition-all duration-500 ${
        visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-4 scale-95 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl shadow-2xl shadow-emerald-950/10 pl-2.5 pr-5 py-2.5">
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-2xl shrink-0 shadow-md animate-bounce">
          🎉
        </div>
        <div className="min-w-0">
          <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
            <Sparkles size={11} className="text-amber-400" />
            Nice one
          </span>
          <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 whitespace-nowrap">{cheer}</p>
        </div>
      </div>
    </div>
  );
}
