/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target } from 'lucide-react';

interface LessonSkillsChipsProps {
  skills: string[] | undefined;
  className?: string;
}

/** Small labelled pill row for a lesson's tagged skills — used under the
 * Objectives cell in both the desktop table and the mobile expanded row
 * of the read-only Scheme of Work view. Renders nothing when the lesson
 * has no skills tagged, so it's safe to drop in unconditionally.
 *
 * Always includes the "Skills" label + icon, not just the bare coloured
 * pills — without it, a reader has no way to tell these are tagged
 * skills rather than some other highlighted word. */
export function LessonSkillsChips({ skills, className = '' }: LessonSkillsChipsProps) {
  if (!skills || skills.length === 0) return null;
  return (
    <div className={`flex flex-wrap items-center gap-1 mt-1.5 ${className}`}>
      <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase tracking-wider text-fuchsia-600 dark:text-fuchsia-400 mr-0.5">
        <Target className="w-2.5 h-2.5" /> Skills:
      </span>
      {skills.map((skill) => (
        <span key={skill} className="inline-flex items-center px-1.5 py-0.5 rounded bg-fuchsia-100 dark:bg-fuchsia-950/70 text-fuchsia-800 dark:text-fuchsia-300 text-[9.5px] font-bold border border-fuchsia-200 dark:border-fuchsia-800">
          {skill}
        </span>
      ))}
    </div>
  );
}
