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


export function AqaPaper1SimulatorTab({ s }: { s: AqaPaper1GuideState }) {
  const { block, activeTab, boardMode, gridSize, board, players, whoseTurn, discard, turnsSinceMatch, maxScore, selectedPile1, selectedPile2, gameLog, revealedTiles, isGameOver, winnerMessage, enableBonusPoints, setEnableBonusPoints, enableStalemateRule, setEnableStalemateRule, initGame, getIndex, handleTileClick } = s;
  return (
    <>
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            {/* Top Toolbar */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs text-slate-400 font-medium">Board Setup:</span>
                <div className="inline-flex rounded-lg bg-slate-800 p-1 border border-slate-700 text-xs font-semibold">
                  <button
                    onClick={() => initGame('default')}
                    className={`px-3 py-1 rounded-md transition ${
                      boardMode === 'default' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Default (6x6 Grid, 36 Piles)
                  </button>
                  <button
                    onClick={() => initGame('file')}
                    className={`px-3 py-1 rounded-md transition ${
                      boardMode === 'file' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    game1.txt (4x4 Grid, Boris vs Poppy)
                  </button>
                </div>

                <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

                {/* Exam Modification Toggles */}
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                    <input
                      type="checkbox"
                      checked={enableBonusPoints}
                      onChange={(e) => setEnableBonusPoints(e.target.checked)}
                      className="rounded accent-indigo-500"
                    />
                    <span>Bonus Points (Exam Mod)</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                    <input
                      type="checkbox"
                      checked={enableStalemateRule}
                      onChange={(e) => setEnableStalemateRule(e.target.checked)}
                      className="rounded accent-indigo-500"
                    />
                    <span>Stalemate Rule (&gt;=10 turns)</span>
                  </label>
                </div>
              </div>

              <button
                onClick={() => initGame(boardMode)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 border border-slate-700 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Game</span>
              </button>
            </div>

            {/* Scoreboards & Status Banner */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {players.map((p, idx) => {
                const isActive = whoseTurn === idx && !isGameOver;
                return (
                  <div
                    key={p.name}
                    className={`p-4 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-indigo-950/60 border-indigo-500/60 shadow-lg ring-2 ring-indigo-500/20'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-400">Player {idx + 1}</span>
                      {isActive && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Active Turn
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-bold text-white mt-1">{p.name}</h4>
                    <div className="flex items-baseline gap-1 mt-2">
                      <span className="text-2xl font-mono font-bold text-indigo-300">{p.score}</span>
                      <span className="text-xs text-slate-500">/ {maxScore} pts</span>
                    </div>
                  </div>
                );
              })}

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs font-semibold text-slate-400">Discard Pile</span>
                <h4 className="text-sm font-bold text-slate-200 mt-1">{discard.length} Tiles Discarded</h4>
                <div className="flex items-center gap-1 mt-2 overflow-x-auto py-1">
                  {discard.slice(0, 6).map((t, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-bold text-slate-300 border border-slate-700"
                    >
                      {t.symbol}
                    </span>
                  ))}
                  {discard.length > 6 && <span className="text-xs text-slate-500">+{discard.length - 6}</span>}
                  {discard.length === 0 && <span className="text-xs text-slate-600 italic">Empty</span>}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs font-semibold text-slate-400">Turn Tracker</span>
                <h4 className="text-sm font-bold text-amber-300 mt-1">
                  {turnsSinceMatch} turns since match
                </h4>
                <p className="text-[11px] text-slate-500 mt-1">
                  {enableStalemateRule ? 'Stalemate triggers at 10 non-match turns' : 'Stalemate tracking active'}
                </p>
              </div>
            </div>

            {/* Game Over Banner */}
            {isGameOver && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-indigo-900/80 border border-indigo-500 text-center space-y-2 shadow-2xl">
                <h3 className="text-lg font-bold text-white flex items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  {winnerMessage}
                </h3>
                <button
                  onClick={() => initGame(boardMode)}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow transition"
                >
                  Play Again
                </button>
              </div>
            )}

            {/* Stage: Interactive Grid Board */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-4">
                <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-x-auto">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-slate-300">
                      Select two piles to turn over top tiles:
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      Grid: {gridSize}x{gridSize} | Formula: (x-1) + (y-1)*{gridSize}
                    </span>
                  </div>

                  {/* 2D Board Rendering */}
                  <div
                    className="grid gap-2 mx-auto"
                    style={{
                      gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                      maxWidth: gridSize === 6 ? '540px' : '380px'
                    }}
                  >
                    {Array.from({ length: gridSize }).map((_, rowIdx) => {
                      const y = gridSize - rowIdx;

                      return Array.from({ length: gridSize }).map((_, colIdx) => {
                        const x = colIdx + 1;
                        const index = getIndex(x, y);
                        const pile = board[index];
                        const isSelected1 = selectedPile1 === index;
                        const isSelected2 = selectedPile2 === index;
                        const revealed = revealedTiles.find((r) => r.idx === index);
                        const numTiles = pile ? pile.tiles.length : 0;
                        const isEmpty = numTiles === 0;

                        return (
                          <button
                            key={`${x}-${y}`}
                            disabled={isGameOver || (selectedPile1 !== null && selectedPile2 !== null)}
                            onClick={() => handleTileClick(index)}
                            className={`relative aspect-square rounded-xl border-2 flex flex-col items-center justify-center p-1.5 transition-all transform ${
                              isSelected1 || isSelected2
                                ? 'bg-indigo-900/80 border-indigo-400 scale-105 shadow-xl ring-2 ring-indigo-400'
                                : isEmpty
                                ? 'bg-slate-950 border-slate-900 opacity-40 cursor-not-allowed'
                                : 'bg-slate-800/90 border-slate-700 hover:border-slate-500 hover:scale-102'
                            }`}
                          >
                            <span className="absolute top-1 left-1.5 text-[9px] font-mono text-slate-500 font-bold">
                              ({x},{y})
                            </span>

                            {pile && pile.bonus > 0 && (
                              <span className="absolute top-1 right-1.5 text-[8px] font-bold text-amber-400">
                                +{pile.bonus}
                              </span>
                            )}

                            {revealed ? (
                              <div className="flex flex-col items-center animate-fadeIn">
                                <span className="text-lg md:text-xl font-black text-amber-300 font-mono">
                                  {revealed.tile.symbol}
                                </span>
                                <span className="text-[9px] font-bold text-slate-300">
                                  {revealed.tile.points} pt
                                </span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center">
                                <span className="text-base md:text-lg font-black text-white font-mono">
                                  {numTiles}
                                </span>
                                <span className="text-[8px] uppercase tracking-wider text-slate-400 font-semibold">
                                  {numTiles === 1 ? 'tile' : 'tiles'}
                                </span>
                              </div>
                            )}
                          </button>
                        );
                      });
                    })}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 text-center text-xs text-slate-500 flex items-center justify-between">
                    <span>Origin: (1,1) at Bottom-Left</span>
                    <span>Top-Left: (1,{gridSize}) | Top-Right: ({gridSize},{gridSize})</span>
                  </div>
                </div>
              </div>

              {/* Game Action Log */}
              <div className="lg:col-span-4 h-[440px] flex flex-col p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
                <h4 className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <span>Live Turn Event Log</span>
                </h4>
                <div className="flex-1 overflow-y-auto space-y-2 font-mono text-xs pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                  {gameLog.map((log, i) => (
                    <div key={i} className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80 text-slate-300 leading-relaxed text-[11px]">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
    </>
  );
}
