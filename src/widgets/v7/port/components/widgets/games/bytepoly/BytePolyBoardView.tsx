/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Dices, Sparkles, Terminal, Wifi } from 'lucide-react';
import { motion } from 'motion/react';
import { BytePolyTileCard } from './BytePolyTileCard';
import { DiceDisplay } from './DiceDisplay';
import { PlayerPieceToken } from './PlayerPieceToken';
import { tokenFor } from './playerTokens';
import { GameState } from './types';

interface BytePolyBoardViewProps {
  game: GameState;
  onRollDice: () => void;
  isMyTurn: boolean;
  isRolling: boolean;
  selectedTileId: number | null;
  onSelectTile: (tileId: number) => void;
  displayPositions: Record<string, number>;
}

/** Maps a 0..39 board tile id onto an 11x11 CSS grid, matching the real
 * BytePoly board's classic Monopoly layout: GO at bottom-right, DEBUG CELL
 * at bottom-left, FREE WI-FI at top-left, RUNTIME ERROR at top-right. */
function tileGridPosition(id: number): { row: number; col: number } {
  if (id === 0) return { row: 11, col: 11 };
  if (id <= 9) return { row: 11, col: 11 - id };
  if (id === 10) return { row: 11, col: 1 };
  if (id <= 19) return { row: 11 - (id - 10), col: 1 };
  if (id === 20) return { row: 1, col: 1 };
  if (id <= 29) return { row: 1, col: id - 20 + 1 };
  if (id === 30) return { row: 1, col: 11 };
  return { row: id - 30 + 1, col: 11 };
}

function orientationFor(row: number, col: number): 'bottom' | 'left' | 'top' | 'right' | 'corner' {
  if ((row === 1 || row === 11) && (col === 1 || col === 11)) return 'corner';
  if (row === 11) return 'bottom';
  if (row === 1) return 'top';
  if (col === 1) return 'left';
  return 'right';
}

/** The board itself — a metallic PCB-styled bezel around an 11x11 grid of
 * tiles, with a central "Mainframe Console" showing the active player, the
 * 3D dice, and turn controls. Visuals match the real BytePoly game; the
 * underlying data/actions are unchanged from the existing GameState/dispatch
 * contract shared with single-player and online multiplayer. */
export function BytePolyBoardView({ game, onRollDice, isMyTurn, isRolling, selectedTileId, onSelectTile, displayPositions }: BytePolyBoardViewProps) {
  const activeId = game.turnOrder[game.currentTurnIndex];
  const activePlayer = game.players.find((p) => p.id === activeId);
  const dice: [number, number] = [game.lastRoll?.[0] ?? 1, game.lastRoll?.[1] ?? 1];

  return (
    <div className="w-full flex flex-col items-center select-none">
      <div className="relative w-full aspect-square max-w-[760px] p-2 sm:p-3 rounded-3xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-2 border-slate-700/80 shadow-[0_20px_50px_rgba(0,0,0,0.8),inset_0_1px_2px_rgba(255,255,255,0.2)]">
        <div
          className="absolute inset-2 sm:inset-3 rounded-2xl pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 50%, rgba(6, 182, 212, 0.25) 0%, transparent 70%), linear-gradient(0deg, transparent 24%, rgba(6, 182, 212, .05) 25%, rgba(6, 182, 212, .05) 26%, transparent 27%, transparent 74%, rgba(6, 182, 212, .05) 75%, rgba(6, 182, 212, .05) 76%, transparent 77%), linear-gradient(90deg, transparent 24%, rgba(6, 182, 212, .05) 25%, rgba(6, 182, 212, .05) 26%, transparent 27%, transparent 74%, rgba(6, 182, 212, .05) 75%, rgba(6, 182, 212, .05) 76%, transparent 77%)',
            backgroundSize: '100% 100%, 32px 32px, 32px 32px',
          }}
        />

        <div
          className="relative w-full h-full grid gap-[1.5px] sm:gap-[2px] rounded-2xl overflow-hidden bg-slate-950/80"
          style={{
            gridTemplateColumns: 'minmax(0, 1.4fr) repeat(9, minmax(0, 1fr)) minmax(0, 1.4fr)',
            gridTemplateRows: 'minmax(0, 1.4fr) repeat(9, minmax(0, 1fr)) minmax(0, 1.4fr)',
          }}
        >
          {game.board.map((tile) => {
            const { row, col } = tileGridPosition(tile.id);
            const owner = game.players.find((p) => p.ownedTileIds.includes(tile.id));
            const playersHere = game.players.filter((p) => (displayPositions[p.id] ?? p.position) === tile.id && !p.isBankrupt);
            const chipTier = owner?.tileUpgradeTiers[tile.id] || 0;
            return (
              <div key={tile.id} style={{ gridRow: row, gridColumn: col }} className={`w-full h-full relative min-h-0 min-w-0 ${selectedTileId === tile.id ? 'z-50 overflow-visible' : 'z-10 overflow-hidden'}`}>
                <BytePolyTileCard
                  tile={tile}
                  owner={owner}
                  chipTier={chipTier}
                  playersHere={playersHere}
                  activePlayerId={activeId}
                  isSelected={selectedTileId === tile.id}
                  onClick={() => onSelectTile(tile.id)}
                  orientation={orientationFor(row, col)}
                />
              </div>
            );
          })}

          {/* Center Mainframe Console */}
          <div
            style={{ gridRow: '2 / 11', gridColumn: '2 / 11' }}
            className="relative w-full h-full min-h-0 min-w-0 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-slate-900/95 rounded-2xl p-2 sm:p-3.5 flex flex-col items-center justify-between border border-cyan-500/20 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)] overflow-hidden m-0.5"
          >
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(to_right,#06b6d4_1px,transparent_1px),linear-gradient(to_bottom,#06b6d4_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div className="w-full flex items-center justify-between z-10 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 font-black text-base sm:text-lg shadow-md">B</div>
                <div>
                  <h1 className="text-xs sm:text-base font-black tracking-tight text-white flex items-center gap-1.5">
                    BYTEPOLY
                    <span className="text-[8px] sm:text-[9.5px] uppercase font-mono px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">KS3 CS</span>
                  </h1>
                  <p className="text-[9.5px] text-slate-400 font-medium hidden sm:block">Round {game.round} / {game.maxRounds}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 px-2 py-1 sm:px-2.5 sm:py-1 rounded-xl bg-slate-900/90 border border-emerald-500/40 shadow-md">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
                  <Wifi className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </div>
                <div className="text-right">
                  <span className="block text-[7.5px] sm:text-[8.5px] uppercase font-mono font-bold text-slate-400 leading-none">Bounty Pot</span>
                  <span className="block text-[10px] sm:text-xs font-mono font-black text-emerald-400 leading-tight">{game.bountyPot} Bits</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-1.5 sm:gap-2.5 my-auto z-10 max-w-sm w-full min-h-0">
              {activePlayer && (
                <motion.div
                  key={activePlayer.id}
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-xl bg-slate-900/95 border border-slate-700/80 shadow-md backdrop-blur-md shrink-0"
                >
                  <PlayerPieceToken token={tokenFor(activePlayer.tokenId)} size="sm" isActive />
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] sm:text-xs font-extrabold text-white">{activePlayer.name}</span>
                      {activePlayer.isBot && <span className="text-[8px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-700/50 px-1 py-0.2 rounded font-bold">AI</span>}
                      {activePlayer.inDebugCell && <span className="text-[8px] font-mono bg-rose-950 text-rose-300 border border-rose-700/50 px-1 py-0.2 rounded font-bold animate-pulse">DEBUG</span>}
                    </div>
                    <span className="text-[10px] sm:text-[11px] font-mono text-emerald-400 font-bold">{activePlayer.bits} Bits</span>
                  </div>
                </motion.div>
              )}

              <DiceDisplay dice={dice} isRolling={isRolling} />

              {isMyTurn && game.turnPhase === 'pre_roll' && (
                <button
                  type="button"
                  onClick={onRollDice}
                  disabled={isRolling}
                  className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-[11px] sm:text-xs font-black tracking-wide shadow-lg shadow-cyan-500/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Dices className={`w-3.5 h-3.5 ${isRolling ? 'animate-bounce' : ''}`} />
                  <span>{activePlayer?.inDebugCell ? 'ROLL DOUBLES' : 'ROLL DICE'}</span>
                </button>
              )}
            </div>

            <div className="w-full flex items-center justify-between text-[9px] sm:text-[10px] text-slate-400 border-t border-slate-800/80 pt-1.5 z-10 shrink-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md sm:rounded-lg bg-cyan-950/70 border border-cyan-800/60 text-cyan-300 font-semibold shadow-xs">
                  <Sparkles className="w-2.5 h-2.5 text-cyan-400" /> System Update
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md sm:rounded-lg bg-amber-950/70 border border-amber-800/60 text-amber-300 font-semibold shadow-xs">
                  <Terminal className="w-2.5 h-2.5 text-amber-400" /> Terminal Shell
                </span>
              </div>
              <div className="text-[9px] sm:text-[10px] text-slate-400 font-mono hidden sm:block">Click any tile to inspect CS notes</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
