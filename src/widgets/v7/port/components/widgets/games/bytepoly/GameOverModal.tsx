/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, RotateCcw, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { tokenFor } from './playerTokens';
import { PlayerPieceToken } from './PlayerPieceToken';
import { netWorth } from './gameReducer';
import { GameState } from './types';
import { sound } from './soundEffects';

interface GameOverModalProps {
  game: GameState;
  onPlayAgain: () => void;
  playAgainLabel: string;
}

/** The end-of-game screen — final standings by net worth, a confetti
 * celebration, and a "quiz star" callout for whoever answered the most CS
 * questions correctly along the way. */
export function GameOverModal({ game, onPlayAgain, playAgainLabel }: GameOverModalProps) {
  const winner = game.players.find((p) => p.id === game.winnerId);

  useEffect(() => {
    sound.playVictory();
    const end = Date.now() + 2500;
    const colors = ['#06b6d4', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];
    (function frame() {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }, []);

  const standings = [...game.players].sort((a, b) => (a.isBankrupt ? -1 : netWorth(game, a)) - (b.isBankrupt ? -1 : netWorth(game, b))).reverse();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg bg-slate-900 border border-cyan-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="p-6 bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 border-b border-cyan-500/30 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-400/20 border-2 border-amber-400/50 flex items-center justify-center text-amber-400 mb-3 shadow-lg">
            <Trophy className="w-9 h-9" />
          </div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-300">BytePoly Game Completed</span>
          <h2 className="text-2xl font-black text-white mt-1">{winner ? `${winner.name} Wins!` : 'Game Over'}</h2>
          {winner && <p className="text-xs text-slate-400 mt-1 max-w-xs">Final net worth: {netWorth(game, winner)} Bits</p>}
        </div>

        <div className="p-5 sm:p-6 flex flex-col gap-4 overflow-y-auto max-h-[60vh]">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Final Standings</span>
            {standings.map((p, idx) => (
              <div key={p.id} className={`p-3 rounded-xl border flex items-center justify-between ${idx === 0 ? 'bg-amber-950/40 border-amber-500/50 text-white shadow-md' : 'bg-slate-850 border-slate-800 text-slate-300'}`}>
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-bold font-mono text-sm text-slate-400">#{idx + 1}</span>
                  <PlayerPieceToken token={tokenFor(p.tokenId)} size="sm" />
                  <div>
                    <span className="text-xs font-bold block">{p.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{p.isBankrupt ? 'Bankrupt' : `${p.bits} Bits in hand`}</span>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400">{p.isBankrupt ? '0 Bits' : `${netWorth(game, p)} Bits Net`}</span>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-800/60 flex items-center gap-3">
            <Award className="w-6 h-6 text-cyan-400 shrink-0" />
            <div>
              <span className="text-[10px] font-mono uppercase font-bold text-cyan-300 block">Round {game.round} / {game.maxRounds}</span>
              <span className="text-xs text-white font-bold">Thanks for playing BytePoly!</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{playAgainLabel.toUpperCase()}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
