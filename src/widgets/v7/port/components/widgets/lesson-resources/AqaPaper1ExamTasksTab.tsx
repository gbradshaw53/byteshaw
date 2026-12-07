// Split out of AqaPaper1GuideBlock.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Code, 
  GraduationCap, 
  Layers, 
  RotateCcw, 
  CheckCircle2, 
  BookOpen, 
  Table, 
  Sparkles, 
  FileText, 
  Copy, 
  Check, 
  Calculator,
  HelpCircle,
  ShieldAlert,
  FolderOpen,
  ArrowRight,
  Grid
} from 'lucide-react';
import { CurriculumBlock } from '../../../types';
import { PYTHON_CODE } from './aqaPaper1Code';
import type { AqaPaper1GuideState } from './useAqaPaper1Guide';


export function AqaPaper1ExamTasksTab({ s }: { s: AqaPaper1GuideState }) {
  const { block, activeTab } = s;
  return (
    <>
        {activeTab === 'exam_tasks' && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200 flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-indigo-400 shrink-0" />
              <span>
                <strong>AQA Paper 1 Section D:</strong> In the real exam, candidates are asked to make specific modifications and extensions to the Skeleton Program. Below are the 4 highest-probability tasks.
              </span>
            </div>

            {/* Task 1: Coordinate Bounds & Empty Validation */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center border border-indigo-500/30">
                    1
                  </span>
                  <span>Practice Task 1: Coordinate Bounds & Empty Pile Validation</span>
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  6 Marks (High Probability)
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Currently, entering coordinates &lt; 1 or &gt; GridSize crashes the program with an <code className="text-rose-300 bg-slate-950 px-1 py-0.5 rounded">IndexError</code>. Modify <code className="text-indigo-300 bg-slate-950 px-1 py-0.5 rounded">__ChoosePile</code> to validate bounds and reject empty piles.
              </p>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300">
                <span className="text-slate-500 block mb-1"># Model Solution for __ChoosePile in class Game:</span>
                {`def __ChoosePile(self):
    Valid = False
    while not Valid:
        try:
            x = int(input(f"Enter x coordinate (1 to {self.__GridSize}): "))
            y = int(input(f"Enter y coordinate (1 to {self.__GridSize}): "))
            if 1 <= x <= self.__GridSize and 1 <= y <= self.__GridSize:
                Index = self.__GetIndex(x, y)
                if not self.__Board[Index].Empty():
                    return Index
                else:
                    print("That pile is empty. Please choose a pile with tiles.")
            else:
                print(f"Coordinates must be between 1 and {self.__GridSize}.")
        except ValueError:
            print("Invalid input. Please enter numbers.")`}
              </div>
            </div>

            {/* Task 2: Pile Bonus Points */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center border border-indigo-500/30">
                    2
                  </span>
                  <span>Practice Task 2: Awarding Pile Bonus Points</span>
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  5 Marks (High Probability)
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Notice that <code className="text-amber-300 bg-slate-950 px-1 py-0.5 rounded">self._Bonus</code> is parsed from <code className="text-indigo-300 bg-slate-950 px-1 py-0.5 rounded">game1.txt</code> into <code className="text-indigo-300 bg-slate-950 px-1 py-0.5 rounded">Pile</code>, but never awarded on a match. Add a getter <code className="text-emerald-300 bg-slate-950 px-1 py-0.5 rounded">GetBonus()</code> to <code className="text-indigo-300 bg-slate-950 px-1 py-0.5 rounded">Pile</code> and award bonus points in <code className="text-indigo-300 bg-slate-950 px-1 py-0.5 rounded">PlayGame()</code>.
              </p>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300">
                <span className="text-slate-500 block mb-1"># Step 1: In class Pile:</span>
                {`def GetBonus(self):
    return self._Bonus`}
                <span className="text-slate-500 block mt-2 mb-1"># Step 2: In class Game.PlayGame() under matching condition:</span>
                {`BonusAwarded = self.__Board[Pile1].GetBonus() + self.__Board[Pile2].GetBonus()
ScoreIncrease = Tile1.GetPoints() + Tile2.GetPoints() + BonusAwarded
self.__Players[self.__WhoseTurn].ChangeScore(ScoreIncrease)
if BonusAwarded > 0:
    print(f"Bonus! You received {BonusAwarded} extra points from the piles.")`}
              </div>
            </div>

            {/* Task 3: Stalemate Rule */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center border border-indigo-500/30">
                    3
                  </span>
                  <span>Practice Task 3: Stalemate Detection via TurnsSinceMatch</span>
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  4 Marks
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                <code className="text-amber-300 bg-slate-950 px-1 py-0.5 rounded">self.__TurnsSinceMatch</code> increments on every turn and resets to 0 on a match, but is never checked in <code className="text-indigo-300 bg-slate-950 px-1 py-0.5 rounded">self.__GameOver</code>. Add a stalemate check at &gt;= 10 turns.
              </p>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300">
                <span className="text-slate-500 block mb-1"># In class Game:</span>
                {`def __StalemateReached(self):
    return self.__TurnsSinceMatch >= 10

# In PlayGame() loop:
self.__GameOver = self.__MaxScoreReached() or self.__NoMoreTilesLeft() or self.__StalemateReached()

# At end of PlayGame():
if self.__StalemateReached():
    print(f"Game over due to stalemate! No matches found in {self.__TurnsSinceMatch} turns.")`}
              </div>
            </div>
          </div>
        )}
    </>
  );
}
