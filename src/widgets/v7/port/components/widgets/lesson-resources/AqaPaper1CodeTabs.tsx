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


export function AqaPaper1CodeTabs({ s }: { s: AqaPaper1GuideState }) {
  const { block, activeTab, board, players, discard, calcX, setCalcX, calcY, setCalcY, copied, handleCopyCode } = s;
  return (
    <>
        {activeTab === 'code' && (
          <div className="space-y-6">
            {/* Coordinate Calculator Tool */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">2D Coordinate to 1D Array Index Formula</h4>
                  <p className="text-xs text-slate-400 font-mono">
                    Index = (x - 1) + (y - 1) * GridSize
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
                  <span className="text-slate-400 font-bold">x:</span>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={calcX}
                    onChange={(e) => setCalcX(Number(e.target.value))}
                    className="w-12 bg-slate-900 text-white px-1.5 py-0.5 rounded text-center font-bold"
                  />
                  <span className="text-slate-400 font-bold ml-2">y:</span>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={calcY}
                    onChange={(e) => setCalcY(Number(e.target.value))}
                    className="w-12 bg-slate-900 text-white px-1.5 py-0.5 rounded text-center font-bold"
                  />
                </div>

                <div className="px-3 py-1.5 rounded-lg bg-indigo-950 border border-indigo-500/40 text-xs font-mono">
                  <span className="text-slate-400">Index in 6x6 = </span>
                  <strong className="text-indigo-300 text-sm">
                    {calcX - 1 + (calcY - 1) * 6}
                  </strong>
                </div>
              </div>
            </div>

            {/* Python Code Viewer */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl">
              <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white">Python 3.9 Skeleton Program (Official)</span>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>

              <pre className="p-4 md:p-6 overflow-x-auto text-xs font-mono text-slate-300 leading-relaxed max-h-[550px] scrollbar-thin scrollbar-thumb-slate-800">
                {PYTHON_CODE}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 4: UML ARCHITECTURE */}
        {activeTab === 'uml' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
                <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm mb-2">
                  <Layers className="w-4 h-4" />
                  <span>class Game</span>
                </div>
                <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                  Controls the game loop, coordinates input, evaluates matching tiles, and manages players & discard.
                </p>
                <div className="space-y-1 text-[11px] font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-400">
                  <div>- __Board: list[Pile]</div>
                  <div>- __Players: list[Player]</div>
                  <div>- __Discard: list[Tile]</div>
                  <div>- __WhoseTurn: int</div>
                  <div>- __MaxScore: int</div>
                  <div>+ PlayGame()</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm mb-2">
                  <Table className="w-4 h-4" />
                  <span>class Pile</span>
                </div>
                <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                  Represents an individual stack of tiles on a board cell. Top tile sits at index 0.
                </p>
                <div className="space-y-1 text-[11px] font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-400">
                  <div># _Tiles: list[Tile]</div>
                  <div># _Max: int</div>
                  <div># _Bonus: int</div>
                  <div>+ Add(T: Tile)</div>
                  <div>+ Remove(): Tile</div>
                  <div>+ GetSymbolOfTopTile()</div>
                  <div>+ Empty(): bool</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 shadow-lg">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-2">
                  <GraduationCap className="w-4 h-4" />
                  <span>class Player</span>
                </div>
                <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                  Stores player identity and mutable score accumulator.
                </p>
                <div className="space-y-1 text-[11px] font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-400">
                  <div># _Name: str</div>
                  <div># _Score: int</div>
                  <div>+ GetScore(): int</div>
                  <div>+ GetName(): str</div>
                  <div>+ ChangeScore(Change: int)</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 shadow-lg">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-2">
                  <FileText className="w-4 h-4" />
                  <span>class Tile</span>
                </div>
                <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                  Immutable tile containing a single uppercase symbol and score value.
                </p>
                <div className="space-y-1 text-[11px] font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-400">
                  <div># _Symbol: str</div>
                  <div># _Points: int</div>
                  <div>+ GetSymbol(): str</div>
                  <div>+ GetPoints(): int</div>
                </div>
              </div>
            </div>

            {/* OOP Principles Reference Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>AQA Specification OOP Concepts in this Skeleton</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <strong className="text-indigo-300 block mb-1">Encapsulation & Visibility</strong>
                  Private members (`__Board`) in `Game` vs Protected members (`_Tiles`, `_Score`) in `Pile` and `Player`. Access is mediated via getters.
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <strong className="text-cyan-300 block mb-1">Composition vs Aggregation</strong>
                  `Game` composes `Pile` objects (lifecycles bound), while `__Discard` aggregates `Tile` objects that survive pile removal.
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <strong className="text-amber-300 block mb-1">1D Array Mapping of 2D Grid</strong>
                  Avoids nested matrix overhead: `__GetIndex(x, y)` maps (x, y) to linear indices in O(1) time.
                </div>
              </div>
            </div>
          </div>
        )}
    </>
  );
}
