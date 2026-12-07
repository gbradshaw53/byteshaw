/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Swords } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { BlooketHostView } from './BlooketHostView';
import { BlooketStudentView } from './BlooketStudentView';

interface BlooketGameBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
}

/**
 * Blooket Game — a live, AI-generated multiple-choice quiz race, branded
 * for Downe House School. A teacher picks their own subject, a topic, and
 * a year group; the quiz is generated fresh each time (aiBlooketRoutes.ts)
 * and run as a live session (blooketSessionRoutes.ts) with no join code —
 * any student viewing this same widget who's in that year group joins
 * automatically using their existing school login, matching the explicit
 * "students enter using their logins" request. isTeacherMode picks which
 * side renders; both poll the live session on a short interval rather
 * than using a realtime listener, same "good enough for a classroom"
 * approach as this app's other live multiplayer widgets (Hex Clash,
 * Whiteboard/Mind Map Sessions) already use.
 */
export function BlooketGameBlock({ block, isTeacherMode }: BlooketGameBlockProps) {
  const title = block.title || 'Blooket Game';
  return (
    <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-700 text-white px-5 py-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <Swords className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Downe House School · Live Quiz Race</span>
          <h2 className="text-base font-black">{title}</h2>
        </div>
      </div>
      {isTeacherMode ? <BlooketHostView /> : <BlooketStudentView />}
    </div>
  );
}
