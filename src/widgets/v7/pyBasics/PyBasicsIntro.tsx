/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, BookOpen, Play, Star, Lightbulb } from 'lucide-react';

interface PyBasicsIntroProps {
  onClose: () => void;
}

const STEPS = [
  { icon: Calendar, text: 'Pick a week along the top, then a lesson or exercise from the list.' },
  { icon: BookOpen, text: 'Read the instructions, then write your own code in the editor.' },
  { icon: Play, text: 'Click Run to see what your code actually does.' },
  { icon: Star, text: "Pass an exercise to earn stars — finish a whole week's work to unlock its badge." },
  { icon: Lightbulb, text: "Stuck? Reveal a hint, or ask the AI helper underneath the editor." },
];

/** A short, one-time "how this works" overlay for a Year 8 pupil's first
 * visit — the widget otherwise drops a brand-new student straight into a
 * units graph, a badge bar, week tabs, an item list, and a split
 * editor/output IDE all at once with no explanation of what any of it is
 * for. Shown once per browser (PyBasicsStudentView tracks that via
 * localStorage) and reachable again afterwards from a small "?" button. */
export function PyBasicsIntro({ onClose }: PyBasicsIntroProps) {
  return (
    <div className="fixed inset-0 z-[12000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 max-w-sm w-full animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg">
            🐍
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Welcome to</p>
            <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Python Basics</h3>
          </div>
        </div>

        <div className="space-y-3 mb-5">
          {STEPS.map(({ icon: Icon, text }, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <div className="shrink-0 w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mt-0.5">
                <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-snug pt-0.5">{text}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white text-sm font-black uppercase tracking-wide shadow-lg cursor-pointer transition"
        >
          Let's get started!
        </button>
      </div>
    </div>
  );
}
