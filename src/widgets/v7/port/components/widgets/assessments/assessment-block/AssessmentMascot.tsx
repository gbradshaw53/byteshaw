/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';

export type AssessmentMascotMood = 'idle' | 'thinking' | 'celebrating' | 'encouraging';

const MOOD_CONFIG: Record<AssessmentMascotMood, { emoji: string; bg: string; ring: string; anim: string }> = {
  idle: { emoji: '🦉', bg: 'bg-gradient-to-br from-violet-400 to-indigo-500', ring: 'ring-violet-300', anim: 'animate-[assessmentMascotWiggle_3s_ease-in-out_infinite]' },
  thinking: { emoji: '🤔', bg: 'bg-gradient-to-br from-sky-400 to-indigo-500', ring: 'ring-sky-300', anim: 'animate-pulse' },
  celebrating: { emoji: '🎉', bg: 'bg-gradient-to-br from-amber-400 to-orange-500', ring: 'ring-amber-300', anim: 'animate-bounce' },
  encouraging: { emoji: '💡', bg: 'bg-gradient-to-br from-fuchsia-400 to-pink-500', ring: 'ring-fuchsia-300', anim: 'animate-[assessmentMascotWiggle_1.2s_ease-in-out_infinite]' },
};

/** "Hoot" — the Assessment Lab's own version of the Python Basics mascot
 * pattern (see MascotCharacter.tsx): idle while a question's unanswered,
 * celebrating on a correct check, encouraging (not scolding) on a wrong
 * one. Same reasoning as that one — a quick emoji + speech bubble reads
 * clearly without needing an art pipeline. */
export function AssessmentMascot({ mood, message }: { mood: AssessmentMascotMood; message?: string }) {
  const [bump, setBump] = useState(false);
  const cfg = MOOD_CONFIG[mood];

  // A little scale "bump" every time the mood itself changes, on top of
  // its own continuous animation, so a mood CHANGE feels like a reaction.
  useEffect(() => {
    setBump(true);
    const t = setTimeout(() => setBump(false), 350);
    return () => clearTimeout(t);
  }, [mood]);

  return (
    <div className="flex items-center gap-3">
      <style>{`@keyframes assessmentMascotWiggle { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }`}</style>
      <div
        className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-lg ring-4 ${cfg.bg} ${cfg.ring} ${cfg.anim} transition-transform duration-300 ${bump ? 'scale-125' : 'scale-100'}`}
      >
        {cfg.emoji}
      </div>
      {message && (
        <div
          key={message}
          className="relative bg-white dark:bg-slate-900 border-2 border-violet-100 dark:border-violet-900/40 rounded-2xl rounded-bl-none px-3.5 py-2 shadow-md max-w-[230px] animate-in fade-in slide-in-from-left-2 duration-300"
        >
          <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200 leading-snug">{message}</p>
        </div>
      )}
    </div>
  );
}

/** Picks a varied message per mood so Hoot doesn't repeat itself every
    single question — same reasoning as pickMascotMessage in
    MascotCharacter.tsx: repetition is what makes gamified feedback start
    to feel hollow after the third time. */
export function pickAssessmentMascotMessage(mood: AssessmentMascotMood): string {
  const pools: Record<AssessmentMascotMood, string[]> = {
    idle: [
      'Take your time — read every option!',
      "I'm cheering you on!",
      'No rush, have a good think.',
    ],
    thinking: [
      'Checking your answer...',
      "Let's see how you did...",
    ],
    celebrating: [
      'Yes! Spot on! 🎉',
      'Brilliant work!',
      "Nailed it — you're on fire! 🔥",
      'Excellent thinking!',
    ],
    encouraging: [
      'Not quite — check the explanation below.',
      'Close! Have another look next time.',
      'Good effort — one more and you\'ll have it.',
    ],
  };
  const pool = pools[mood];
  return pool[Math.floor(Math.random() * pool.length)];
}
