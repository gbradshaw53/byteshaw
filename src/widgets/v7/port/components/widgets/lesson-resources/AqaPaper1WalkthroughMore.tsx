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


export function AqaPaper1WalkthroughMore({ s }: { s: AqaPaper1GuideState }) {
  const { block, setActiveTab, walkthroughStep } = s;
  return (
    <>
            {walkthroughStep === 3 && (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-black text-sm">3</span>
                      <span>Object-Oriented Architecture, Attributes, and Access Modifiers</span>
                    </h4>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-mono">Lines 75–254</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    {/* Class 1: Tile */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                        <FileText className="w-4 h-4" />
                        <span>Tile</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Leaf domain entity. Holds a symbol and score value.
                      </p>
                      <div className="space-y-1 font-mono text-[11px] text-slate-300 bg-slate-900 p-2 rounded border border-slate-800">
                        <div># _Symbol: str</div>
                        <div># _Points: int</div>
                        <div className="text-emerald-400 pt-1">+ GetSymbol()</div>
                        <div className="text-emerald-400">+ GetPoints()</div>
                      </div>
                    </div>

                    {/* Class 2: Pile */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
                        <Table className="w-4 h-4" />
                        <span>Pile</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        A stack container. Uses index 0 for the top tile.
                      </p>
                      <div className="space-y-1 font-mono text-[11px] text-slate-300 bg-slate-900 p-2 rounded border border-slate-800">
                        <div># _Tiles: list[Tile]</div>
                        <div># _Max: int</div>
                        <div># _Bonus: int</div>
                        <div className="text-cyan-400 pt-1">+ Add(T)</div>
                        <div className="text-cyan-400">+ Remove(): Tile</div>
                        <div className="text-cyan-400">+ GetSymbolOfTopTile()</div>
                        <div className="text-cyan-400">+ Empty(): bool</div>
                      </div>
                    </div>

                    {/* Class 3: Player */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                        <GraduationCap className="w-4 h-4" />
                        <span>Player</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Tracks player identity and score accumulator.
                      </p>
                      <div className="space-y-1 font-mono text-[11px] text-slate-300 bg-slate-900 p-2 rounded border border-slate-800">
                        <div># _Name: str</div>
                        <div># _Score: int</div>
                        <div className="text-amber-400 pt-1">+ GetName(): str</div>
                        <div className="text-amber-400">+ GetScore(): int</div>
                        <div className="text-amber-400">+ ChangeScore(Change)</div>
                      </div>
                    </div>

                    {/* Class 4: Game */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-1.5 text-indigo-400 font-bold">
                        <Layers className="w-4 h-4" />
                        <span>Game</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        The controller/orchestrator of the full game loop.
                      </p>
                      <div className="space-y-1 font-mono text-[11px] text-slate-300 bg-slate-900 p-2 rounded border border-slate-800">
                        <div>- __Board: list[Pile]</div>
                        <div>- __Players: list[Player]</div>
                        <div>- __Discard: list[Tile]</div>
                        <div>- __WhoseTurn: int</div>
                        <div>- __MaxScore: int</div>
                        <div className="text-indigo-400 pt-1">+ PlayGame()</div>
                      </div>
                    </div>
                  </div>

                  {/* Access Modifiers Deep Dive */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs text-slate-300 leading-relaxed">
                    <strong className="text-white text-sm block">Exam Theory: Private (`__`) vs Protected (`_`) in Python</strong>
                    <p>
                      Notice that <code className="text-indigo-300 font-mono">Game</code> uses <strong>double underscores</strong> (<code className="text-indigo-300 font-mono">__Board</code>, <code className="text-indigo-300 font-mono">__Players</code>) which triggers Python's <em>name mangling</em> (private attribute).
                    </p>
                    <p>
                      Meanwhile, <code className="text-cyan-300 font-mono">Pile</code> and <code className="text-emerald-300 font-mono">Tile</code> use <strong>single underscores</strong> (<code className="text-cyan-300 font-mono">_Tiles</code>, <code className="text-emerald-300 font-mono">_Symbol</code>) which represents a conventional <em>protected attribute</em> in Python indicating that external code should access it via getters rather than directly.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: FILE FORMAT (game1.txt) */}
            {walkthroughStep === 4 && (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-black text-sm">4</span>
                      <span>The File Storage Format and <code className="text-amber-300 font-mono">LoadGame()</code> Breakdown</span>
                    </h4>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-mono">Lines 35–73</span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-6 space-y-3 text-xs text-slate-300 leading-relaxed">
                      <p>
                        When a user types a filename like <code className="text-amber-300 font-mono">game1</code>, <code className="text-indigo-300 font-mono">LoadGame(FileName)</code> opens the file and reconstructs the game state sequentially.
                      </p>
                      
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                        <strong className="text-rose-300 text-sm block">File Line-by-Line Breakdown:</strong>
                        <div className="space-y-1.5 font-mono text-[11px]">
                          <div className="p-2 rounded bg-slate-900 border border-slate-800">
                            <span className="text-indigo-400 font-bold">Line 1:</span> <code className="text-white">16</code> <span className="text-slate-500">(BoardSize = 16 piles &rArr; 4x4 grid)</span>
                          </div>
                          <div className="p-2 rounded bg-slate-900 border border-slate-800">
                            <span className="text-indigo-400 font-bold">Lines 2–17:</span> <code className="text-white">2,J,2,H,3,E,1,A,1</code> <span className="text-slate-500">(Bonus, followed by Symbol,Points pairs)</span>
                          </div>
                          <div className="p-2 rounded bg-slate-900 border border-slate-800">
                            <span className="text-indigo-400 font-bold">Line 18:</span> <code className="text-white">2</code> <span className="text-slate-500">(NoOfPlayers = 2)</span>
                          </div>
                          <div className="p-2 rounded bg-slate-900 border border-slate-800">
                            <span className="text-indigo-400 font-bold">Lines 19–20:</span> <code className="text-white">Boris,0</code> & <code className="text-white">Poppy,0</code> <span className="text-slate-500">(PlayerName, Score)</span>
                          </div>
                          <div className="p-2 rounded bg-slate-900 border border-slate-800">
                            <span className="text-indigo-400 font-bold">Line 21:</span> <code className="text-white">Empty / Discard list</code> <span className="text-slate-500">(Comma separated Tile,Pts)</span>
                          </div>
                          <div className="p-2 rounded bg-slate-900 border border-slate-800">
                            <span className="text-indigo-400 font-bold">Lines 22–24:</span> <code className="text-white">15, 0, 0</code> <span className="text-slate-500">(MaxScore, WhoseTurn, TurnsSinceMatch)</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-6 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                      <strong className="text-amber-300 text-xs uppercase tracking-wider block">Critical Reverse Iteration Mechanism</strong>
                      <div className="p-3 rounded-lg bg-slate-900 font-mono text-xs text-emerald-300 border border-slate-800">
                        {`# Lines 51-52 in LoadGame():
for TileNo in range(len(Items) - 2, -1, -2):
    P.Add(Tile(Items[TileNo], int(Items[TileNo + 1])))`}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Why reverse iteration? In the text file line:
                        <br />
                        <code className="text-amber-300 font-mono bg-slate-900 px-1 py-0.5 rounded">Bonus, TileBot, PtsBot, ..., TileTop, PtsTop</code>
                        <br />
                        Because <code className="text-cyan-300 font-mono">Pile.Add()</code> inserts each new tile at index 0 (<code className="text-cyan-300 font-mono">insert(0, T)</code>), reading in reverse order ensures the true top tile ends up at index 0!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: TRAPS & UNUSED FEATURES */}
            {walkthroughStep === 5 && (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-black text-sm">5</span>
                      <span>Hidden Code Traps & Unused Features (High Probability Exam Targets)</span>
                    </h4>
                    <span className="text-xs px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">Essential Revision</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-slate-950 border border-rose-500/40 space-y-2">
                      <div className="flex items-center gap-1.5 text-rose-400 font-bold text-sm">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>1. Unused Pile Bonus</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        <code className="text-amber-300 font-mono">Pile._Bonus</code> is parsed from <code className="text-slate-300 font-mono">game1.txt</code> (e.g. Pile 1 has bonus 2, Pile 11 has bonus 4), but in <code className="text-indigo-300 font-mono">PlayGame()</code>, the bonus is completely ignored during scoring!
                      </p>
                      <div className="text-[11px] text-emerald-400 font-mono bg-slate-900 p-2 rounded">
                        Exam target: Implement GetBonus() and add bonus points on matching.
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 space-y-2">
                      <div className="flex items-center gap-1.5 text-amber-400 font-bold text-sm">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>2. Unchecked Stalemate</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        <code className="text-amber-300 font-mono">TurnsSinceMatch</code> is incremented every turn and reset to 0 upon a match, but is never used anywhere in <code className="text-indigo-300 font-mono">__GameOver</code>!
                      </p>
                      <div className="text-[11px] text-emerald-400 font-mono bg-slate-900 p-2 rounded">
                        Exam target: Add a stalemate rule when TurnsSinceMatch &gt;= 10.
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-indigo-500/40 space-y-2">
                      <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-sm">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>3. No Boundary Validation</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        <code className="text-indigo-300 font-mono">__ChoosePile()</code> directly converts inputs with <code className="text-slate-300 font-mono">int(input())</code>. Coordinates &lt; 1 or &gt; GridSize or non-integers crash the program.
                      </p>
                      <div className="text-[11px] text-emerald-400 font-mono bg-slate-900 p-2 rounded">
                        Exam target: Add a validation while-loop and try/except block.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: SECTION D STRATEGY */}
            {walkthroughStep === 6 && (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-black text-sm">6</span>
                      <span>Section D Exam Strategy & High-Scoring Technique</span>
                    </h4>
                    <button
                      onClick={() => setActiveTab('exam_tasks')}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition"
                    >
                      <span>View Model Tasks</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300 leading-relaxed">
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <strong className="text-white text-sm block">1. Systematic 4-Step Exam Technique</strong>
                      <ol className="list-decimal list-inside space-y-1.5 text-slate-400">
                        <li><strong className="text-slate-200">Locate the right class:</strong> Check whether the change affects entity state (<code className="text-emerald-300">Tile</code>, <code className="text-cyan-300">Pile</code>, <code className="text-amber-300">Player</code>) or control flow (<code className="text-indigo-300">Game</code>).</li>
                        <li><strong className="text-slate-200">Respect Encapsulation:</strong> Do NOT access private or protected attributes directly from other classes; add appropriate getter/setter methods.</li>
                        <li><strong className="text-slate-200">Preserve Existing Outputs:</strong> Keep exact print statements and formatting as requested in the exam question prompt.</li>
                        <li><strong className="text-slate-200">Take Clear Screenshots:</strong> Run the provided exam test data and capture the exact terminal trace required.</li>
                      </ol>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <strong className="text-white text-sm block">2. Model Questions Ready in the Widget</strong>
                      <ul className="space-y-1 text-slate-400">
                        <li className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Task 1: Input Validation & Boundary Checks</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Task 2: Awarding Pile Bonus Points</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Task 3: Stalemate Detection at &gt;= 10 turns</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Task 4: Save Current Game to Text File</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
    </>
  );
}
