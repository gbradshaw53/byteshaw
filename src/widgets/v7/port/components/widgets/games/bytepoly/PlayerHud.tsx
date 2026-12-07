// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bot, Lock } from 'lucide-react';
import { GROUP_COLORS } from './boardData';
import { tokenFor } from './playerTokens';
import { PlayerPieceToken } from './PlayerPieceToken';
import { netWorth } from './gameReducer';
import { GameState } from './types';

interface PlayerHudProps {
  game: GameState;
  onSelectTile: (tileId: number) => void;
}

/** A grid of player cards — avatar, Bits, net worth, and clickable chips for
 * each owned Hardware Asset (opens the PropertyInfoModal via onSelectTile). */
export function PlayerHud({ game, onSelectTile }: PlayerHudProps) {
  const activeId = game.turnOrder[game.currentTurnIndex];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
      {game.players.map((player) => {
        const isActive = player.id === activeId && game.status === 'active';
        const token = tokenFor(player.tokenId);
        const ownedTiles = game.board.filter((t) => player.ownedTileIds.includes(t.id));
        return (
          <div
            key={player.id}
            className={`relative rounded-2xl p-3 border flex flex-col gap-2 transition-all ${
              player.isBankrupt
                ? 'bg-slate-900/40 border-slate-800 opacity-40 grayscale'
                : isActive
                ? 'bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.25)] ring-1 ring-cyan-400/50'
                : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            {isActive && (
              <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-cyan-400 text-slate-950 shadow-md animate-pulse">
                INSTRUCTION CYCLE
              </span>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PlayerPieceToken token={token} size="lg" isActive={isActive} />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-white truncate max-w-[110px]">{player.name}</span>
                    {player.isBot && <Bot className="w-3 h-3 text-slate-400 shrink-0" />}
                    {player.inDebugCell && <Lock className="w-3 h-3 text-amber-400 shrink-0" title="In the Debug Cell" />}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono block">{token.name}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-mono font-black text-emerald-400">{player.bits}<span className="text-[10px] font-normal text-emerald-300"> Bits</span></div>
                <div className="text-[10px] font-mono text-slate-400">Net: {netWorth(game, player)}b</div>
              </div>
            </div>

            {player.isBankrupt ? (
              <div className="text-[10px] font-black text-rose-400 bg-rose-950/40 border border-rose-800 rounded-lg px-2 py-1 text-center uppercase tracking-wider">Bankrupt</div>
            ) : (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hardware Assets ({ownedTiles.length})</span>
                {ownedTiles.length === 0 ? (
                  <div className="p-1.5 rounded-lg bg-slate-950/40 border border-slate-800/60 text-[10px] text-slate-500 italic text-center">None yet</div>
                ) : (
                  <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                    {ownedTiles.map((tile) => {
                      const groupColors = tile.group ? GROUP_COLORS[tile.group] : null;
                      const tier = player.tileUpgradeTiers[tile.id] || 0;
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => onSelectTile(tile.id)}
                          className="group px-1.5 py-0.5 rounded-md text-[9px] font-bold flex items-center gap-1 border border-slate-700/80 bg-slate-800/90 hover:border-cyan-400/60 text-slate-200 transition-all cursor-pointer"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${groupColors ? groupColors.bg : 'bg-slate-500'}`} />
                          <span className="truncate max-w-[70px]">{tile.shortName || tile.name}</span>
                          {tier > 0 && <span className="text-amber-400">{tier === 5 ? '★' : tier}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
