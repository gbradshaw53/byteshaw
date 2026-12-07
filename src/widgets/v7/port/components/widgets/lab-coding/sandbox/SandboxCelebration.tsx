/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';

interface SandboxCelebrationProps {
  /** Bumped by useSandbox exactly once per fresh, just-now pass — never on
   * navigating back to an already-solved step, so this never re-fires just
   * from revisiting a completed exercise. */
  trigger: number;
}

const CHEERS = [
  "Well done! That's a pass! 🎉",
  'Nailed it! On to the next one! 🚀',
  "Boom! You've got this! 💪",
  'Excellent work — challenge solved! ⭐',
];

/**
 * A brief, auto-dismissing celebration for a freshly-solved challenge —
 * a confetti burst plus Byte popping up with a "well done" message, on
 * top of (not instead of) the existing "Solved!" badge in
 * SandboxEditorPanel. Distinct from the Byte drawer (SandboxByteDrawer),
 * which only ever appears when the student deliberately opens it for a
 * hint — this one is unprompted, celebratory, and short-lived.
 */
export function SandboxCelebration({ trigger }: SandboxCelebrationProps) {
  const [visible, setVisible] = useState(false);
  const [cheer, setCheer] = useState(CHEERS[0]);

  useEffect(() => {
    if (trigger === 0) return; // initial mount — not a real solve
    setCheer(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
    setVisible(true);

    // canvas-confetti defaults to zIndex: 100 for the canvas it injects into
    // document.body — far below this app's fullscreen block (z-[100000], see
    // InteractiveBlock.tsx) and even some ordinary bordered panels, so the
    // falling confetti squares were rendering *behind* them (invisible in
    // Full Screen mode entirely, and clipped by the lowest edge of whatever
    // bordered box happened to sit above it otherwise). Pin it above the
    // highest z-index this app uses (fullscreen's exit-button layer is
    // z-[100001]) so it always paints on top.
    const CONFETTI_Z_INDEX = 100010;

    confetti({ particleCount: 100, spread: 70, origin: { y: 0.35 }, colors: ['#06b6d4', '#6366f1', '#10b981', '#f59e0b'], zIndex: CONFETTI_Z_INDEX });
    const burstTwo = window.setTimeout(() => {
      confetti({ particleCount: 50, spread: 100, origin: { x: 0.2, y: 0.4 }, zIndex: CONFETTI_Z_INDEX });
      confetti({ particleCount: 50, spread: 100, origin: { x: 0.8, y: 0.4 }, zIndex: CONFETTI_Z_INDEX });
    }, 200);

    const dismiss = window.setTimeout(() => setVisible(false), 3200);
    return () => {
      window.clearTimeout(burstTwo);
      window.clearTimeout(dismiss);
    };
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
          😎
        </div>
        <div className="min-w-0">
          <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
            <Sparkles size={11} className="text-amber-400" />
            Byte says
          </span>
          <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 whitespace-nowrap">{cheer}</p>
        </div>
      </div>
    </div>
  );
}
