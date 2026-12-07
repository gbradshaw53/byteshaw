/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import { PartyPopper, X } from 'lucide-react';

interface DoNowCelebrationProps {
  /** Bumped exactly once per fresh "just ticked the last box" moment — never on reopening
   * an already-fully-complete list, so this doesn't re-fire on every page visit. */
  trigger: number;
  message: string;
  onDismiss: () => void;
}

/**
 * A brief full-screen celebration shown the moment a student ticks off the
 * final Do Now task — confetti plus a congratulatory card, auto-dismissing
 * (but also closable early).
 */
export function DoNowCelebration({ trigger, message, onDismiss }: DoNowCelebrationProps) {
  useEffect(() => {
    if (trigger === 0) return; // initial mount — not a real completion

    const duration = 1800;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 4, angle: 60, spread: 65, origin: { x: 0, y: 0.7 }, colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899'] });
      confetti({ particleCount: 4, angle: 120, spread: 65, origin: { x: 1, y: 0.7 }, colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899'] });
      if (Date.now() < end) window.requestAnimationFrame(frame);
    };
    frame();
    confetti({ particleCount: 140, spread: 100, origin: { y: 0.4 }, colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899'] });

    const dismiss = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(dismiss);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  if (trigger === 0) return null;

  // Portal straight to <body> — this renders nested inside the Do Now
  // widget, and a `fixed` element there is only escaping ITS OWN
  // ancestors' stacking, not the whole page's (a transformed/animated
  // ancestor, e.g. a card's hover-scale wrapper, would otherwise trap it —
  // see GalleryLightbox.tsx and EditTopicsModal.tsx for the same fix).
  return createPortal(
    <div className="fixed inset-0 z-[100020] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={onDismiss}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col items-center gap-4 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/40 rounded-3xl shadow-2xl px-10 py-9 max-w-sm mx-4 text-center"
      >
        <button
          type="button"
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          title="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg animate-bounce">
          <PartyPopper className="w-8 h-8 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">All done!</h3>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">{message}</p>
        </div>
      </div>
    </div>,
    document.body
  );
}
