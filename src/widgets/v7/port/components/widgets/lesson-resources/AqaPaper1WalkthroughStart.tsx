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


export function AqaPaper1WalkthroughStart({ s }: { s: AqaPaper1GuideState }) {
  const { block, walkthroughStep, quizAnswers, quizFeedback, board, players, discard, turnsSinceMatch, calcX, setCalcX, calcY, setCalcY, getIndex, handleQuizAnswer } = s;
  return (
    <>
            {walkthroughStep === 1 && (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-black text-sm">1</span>
                      <span>The Rules of *Piles O' Tiles* and the Core Loop</span>
                    </h4>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-mono">Lines 8–34 & 86–127</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300 leading-relaxed">
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <strong className="text-rose-300 text-sm block">1. The Objective & Setup</strong>
                      <p>
                        *Piles O' Tiles* is a two-player memory and strategy game played on a square grid of piles (default 6x6 = 36 piles, or custom size loaded from a file such as 4x4).
                      </p>
                      <p>
                        Each pile contains up to a maximum number of tiles stacked face-down. In the default game, each of the 36 piles is created with 3 tiles: <code className="text-amber-300 font-mono">Tile('A', 1)</code>, <code className="text-amber-300 font-mono">Tile('B', 2)</code>, <code className="text-amber-300 font-mono">Tile('A', 1)</code>.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <strong className="text-indigo-300 text-sm block">2. Turn Structure & Menu Options</strong>
                      <p>On their turn, a player repeatedly enters menu options until choosing <code className="text-indigo-300 font-mono">'T'</code> (Take turn):</p>
                      <ul className="list-disc list-inside space-y-1 text-slate-400">
                        <li><code className="text-white font-mono">'B'</code>: Display grid showing pile heights.</li>
                        <li><code className="text-white font-mono">'D'</code>: Display the discard list.</li>
                        <li><code className="text-white font-mono">'S'</code>: Display current player scores.</li>
                        <li><code className="text-white font-mono">'T'</code>: Pick 2 distinct coordinates to uncover top tiles.</li>
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <strong className="text-emerald-300 text-sm block">3. Matching & Tile Scoring</strong>
                      <p>
                        If the top tiles of both selected piles have matching uppercase symbols (e.g. both are <code className="text-amber-300 font-mono">'A'</code>), both tiles are permanently removed from their piles, added to the discard pile, and the active player scores the sum of both tile points.
                      </p>
                      <p>
                        If the symbols do not match, the tiles remain on top of their respective piles and both symbols are revealed to both players.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <strong className="text-amber-300 text-sm block">4. Win & Termination Conditions</strong>
                      <p>
                        The game terminates when either:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-slate-400">
                        <li>A player reaches or exceeds <code className="text-amber-300 font-mono">MaxScore</code> (default 10 pts, or 15 in <code className="text-slate-300 font-mono">game1.txt</code>).</li>
                        <li>All piles on the board are completely empty (<code className="text-amber-300 font-mono">__NoMoreTilesLeft()</code>).</li>
                      </ul>
                    </div>
                  </div>

                  {/* Interactive Quick Quiz */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-indigo-500/30 space-y-3">
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4" />
                      <span>Checkpoint Question 1: Turn Structure</span>
                    </span>
                    <p className="text-xs text-slate-300">
                      If Player 1 chooses two piles containing top tiles <code className="text-amber-300 font-mono">Tile('K', 4)</code> and <code className="text-amber-300 font-mono">Tile('K', 4)</code>, what happens?
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {[
                        { text: 'Tiles are discarded, Player 1 gains 8 points, and turnsSinceMatch resets to 0.', correct: true },
                        { text: 'Player 1 gains 4 points and receives an immediate bonus turn.', correct: false },
                        { text: 'Tiles stay on the piles but turn face up permanently.', correct: false },
                        { text: 'Player 1 scores 8 points and the tiles are returned to the bottom of the pile.', correct: false }
                      ].map((opt, i) => {
                        const selected = quizAnswers['q1'] === i;
                        const isCorrect = opt.correct;
                        return (
                          <button
                            key={i}
                            onClick={() => handleQuizAnswer('q1', i, 0)}
                            className={`p-2.5 rounded-lg border text-left transition ${
                              selected
                                ? isCorrect
                                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
                                  : 'bg-rose-950/80 border-rose-500 text-rose-200'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            {opt.text}
                          </button>
                        );
                      })}
                    </div>
                    {quizAnswers['q1'] !== undefined && (
                      <p className={`text-xs font-semibold ${quizFeedback['q1'] ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {quizFeedback['q1'] ? '✓ Correct! Both tiles are removed, pushed to Discard, score is increased by 4+4=8, and TurnsSinceMatch resets.' : '✗ Incorrect. Look at lines 104-113: both tiles are popped, discarded, and 8 points added.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: COORDINATE MAPPING */}
            {walkthroughStep === 2 && (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-black text-sm">2</span>
                      <span>The 2D Grid to 1D Array Coordinate Translation Formula</span>
                    </h4>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-mono">Lines 148–162 & 185–187</span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3 text-xs text-slate-300 leading-relaxed">
                      <p>
                        A critical technique in AQA skeleton programs is storing 2D grid boards inside a single linear 1D list (<code className="text-indigo-300 font-mono">self.__Board</code>).
                      </p>
                      
                      <div className="p-4 rounded-xl bg-slate-950 border border-indigo-500/40 space-y-2">
                        <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider block">The Translation Formula</span>
                        <div className="font-mono text-sm text-amber-300 font-bold bg-slate-900 p-2.5 rounded-lg text-center">
                          Index = (x - 1) + ((y - 1) * GridSize)
                        </div>
                        <p className="text-slate-400 text-[11px]">
                          Note: User coordinates (x, y) are <strong>1-indexed</strong> (1 ≤ x, y ≤ GridSize), whereas the internal Python list is <strong>0-indexed</strong> (0 ≤ Index ≤ GridSize² - 1).
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-slate-300">
                        <strong className="text-rose-300 block mb-1">Key Coordinate Traps:</strong>
                        <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-400">
                          <li><strong className="text-slate-200">Origin (1,1):</strong> Bottom-left corner of the physical board. Maps to linear index <code className="text-amber-300">0</code>.</li>
                          <li><strong className="text-slate-200">Top-Left (1, GridSize):</strong> Maps to index <code className="text-amber-300">(GridSize - 1) * GridSize</code> (e.g. index 30 for 6x6).</li>
                          <li><strong className="text-slate-200">Top-Right (GridSize, GridSize):</strong> Maps to index <code className="text-amber-300">GridSize² - 1</code> (e.g. index 35 for 6x6).</li>
                          <li><strong className="text-slate-200">Display Inversion:</strong> In <code className="text-indigo-300">__DisplayBoard()</code>, the loop runs <code className="text-slate-300">range(GridSize, 0, -1)</code> so that row y = GridSize prints at the very top.</li>
                        </ul>
                      </div>
                    </div>

                    {/* Live Interactive Coordinate Inspector */}
                    <div className="lg:col-span-5 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">Interactive Formula Tester (6x6 Grid)</span>
                        <span className="text-[10px] text-indigo-400 font-mono">Click any cell:</span>
                      </div>

                      <div className="grid grid-cols-6 gap-1 max-w-[240px] mx-auto">
                        {Array.from({ length: 6 }).map((_, rIdx) => {
                          const y = 6 - rIdx;
                          return Array.from({ length: 6 }).map((_, cIdx) => {
                            const x = cIdx + 1;
                            const idx = getIndex(x, y, 6);
                            const isSelected = calcX === x && calcY === y;
                            return (
                              <button
                                key={`${x}-${y}`}
                                onClick={() => {
                                  setCalcX(x);
                                  setCalcY(y);
                                }}
                                className={`aspect-square rounded border text-[9px] font-mono font-bold flex flex-col items-center justify-center transition ${
                                  isSelected
                                    ? 'bg-rose-600 border-rose-400 text-white scale-110 shadow'
                                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                                }`}
                              >
                                <span>{idx}</span>
                              </button>
                            );
                          });
                        })}
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono space-y-1 text-center">
                        <div>Selected: <strong className="text-amber-300">({calcX}, {calcY})</strong></div>
                        <div className="text-slate-400 text-[11px]">
                          ({calcX} - 1) + (({calcY} - 1) &times; 6) = <strong className="text-emerald-400 text-sm">{getIndex(calcX, calcY, 6)}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
    </>
  );
}
