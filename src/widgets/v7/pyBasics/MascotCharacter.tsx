/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';

export type MascotMood = 'idle' | 'thinking' | 'celebrating' | 'encouraging';

interface MascotCharacterProps {
  mood: MascotMood;
  message?: string;
}

const MOOD_CONFIG: Record<MascotMood, { emoji: string; bg: string; ring: string; anim: string }> = {
  idle: { emoji: '🐍', bg: 'bg-gradient-to-br from-emerald-400 to-teal-500', ring: 'ring-emerald-300', anim: 'animate-[float_2.4s_ease-in-out_infinite]' },
  thinking: { emoji: '🤔', bg: 'bg-gradient-to-br from-sky-400 to-indigo-500', ring: 'ring-sky-300', anim: 'animate-[think-pulse_1s_ease-in-out_infinite]' },
  celebrating: { emoji: '🎉', bg: 'bg-gradient-to-br from-amber-400 to-orange-500', ring: 'ring-amber-300', anim: 'animate-[celebrate_0.6s_ease-in-out_infinite]' },
  encouraging: { emoji: '💪', bg: 'bg-gradient-to-br from-violet-400 to-fuchsia-500', ring: 'ring-violet-300', anim: 'animate-[wiggle_1.2s_ease-in-out_infinite]' },
};

const POKE_LINES = [
  "Hey, that tickles! 🐍",
  "Ssss... need me for something?",
  "Just hanging out here!",
  "Boop! 👉",
  "I'm all ears. Well, I don't have ears.",
  "*wiggles*",
];

/** "Py" — the mascot that reacts to what the student just did: idle while
 * reading, thinking while code runs, celebrating on a correct result,
 * encouraging (not scolding) on an incorrect one. Also just clickable for
 * its own sake — a bit of fidget-friendly personality for a Year 8 pupil
 * who isn't mid-task, not purely a status indicator. Pure CSS/emoji rather
 * than custom illustration — no art pipeline available, and this reads
 * clearly at a glance, which is what the reaction needs to do. */
export function MascotCharacter({ mood, message }: MascotCharacterProps) {
  const [bump, setBump] = useState(false);
  const [poked, setPoked] = useState(false);
  const [pokeLine, setPokeLine] = useState('');
  const cfg = MOOD_CONFIG[mood];

  // A little extra "bump" scale pulse every time the mood changes, on top
  // of the mood's own continuous animation — makes a mood CHANGE itself
  // feel like a reaction, not just a static re-render.
  useEffect(() => {
    setBump(true);
    const t = setTimeout(() => setBump(false), 350);
    return () => clearTimeout(t);
  }, [mood]);

  const handlePoke = () => {
    setPokeLine(POKE_LINES[Math.floor(Math.random() * POKE_LINES.length)]);
    setPoked(true);
    setTimeout(() => setPoked(false), 1400);
  };

  return (
    <div className="flex items-center gap-3">
      <style>{`
        @keyframes wiggle { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        @keyframes think-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        @keyframes celebrate { 0%, 100% { transform: translateY(0) rotate(0deg); } 25% { transform: translateY(-8px) rotate(-8deg); } 75% { transform: translateY(-8px) rotate(8deg); } }
        @keyframes poke-spin { 0% { transform: rotate(0deg) scale(1); } 40% { transform: rotate(25deg) scale(1.2); } 70% { transform: rotate(-15deg) scale(1.15); } 100% { transform: rotate(0deg) scale(1); } }
        @keyframes sparkle-pop { 0% { transform: scale(0) rotate(0deg); opacity: 0; } 40% { transform: scale(1.1) rotate(180deg); opacity: 1; } 100% { transform: scale(0.8) rotate(360deg); opacity: 0; } }
      `}</style>
      <button
        type="button"
        onClick={handlePoke}
        title="Poke Py!"
        className="relative shrink-0 cursor-pointer"
        style={{ animation: poked ? 'poke-spin 0.5s ease-out' : undefined }}
      >
        {mood === 'celebrating' && (
          <>
            <span className="absolute -top-2 -right-1 text-sm pointer-events-none" style={{ animation: 'sparkle-pop 0.9s ease-out infinite' }}>✨</span>
            <span className="absolute -bottom-1 -left-2 text-xs pointer-events-none" style={{ animation: 'sparkle-pop 0.9s ease-out 0.3s infinite' }}>⭐</span>
          </>
        )}
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg ring-4 ${cfg.bg} ${cfg.ring} ${poked ? '' : cfg.anim} transition-transform duration-300 ${bump ? 'scale-125' : 'scale-100'}`}
        >
          {cfg.emoji}
        </div>
      </button>
      {(poked ? pokeLine : message) && (
        <div className="relative bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl rounded-bl-none px-4 py-2.5 shadow-md max-w-xs animate-fade-in">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-snug">{poked ? pokeLine : message}</p>
        </div>
      )}
    </div>
  );
}

/** Pick a varied, warm message so the mascot doesn't repeat itself every
    single run — small thing, but repetition is exactly what makes
    gamified feedback start to feel hollow after the third time. */
export function pickMascotMessage(mood: MascotMood, itemTitle?: string): string {
  const pools: Record<MascotMood, string[]> = {
    idle: [
      `Ready when you are!`,
      `Take your time — read through it first.`,
      `I'll be here if you get stuck.`,
    ],
    thinking: [
      `Let's see what this does...`,
      `Running your code now!`,
      `Fingers crossed! 🤞`,
    ],
    celebrating: [
      `Yes! Nailed it! 🎉`,
      `Brilliant work — you got it!`,
      `That's exactly right, nice one!`,
      `You're on fire! 🔥`,
    ],
    encouraging: [
      `Not quite — check the hints below and try again!`,
      `Close! Have another look at your code.`,
      `Good effort — one more try, you've got this.`,
      `Almost there — check what the output actually says.`,
    ],
  };
  const pool = pools[mood];
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return itemTitle && mood === 'celebrating' ? `${pick} "${itemTitle}" complete.` : pick;
}
