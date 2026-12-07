/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Info, ArrowUpCircle, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { GROUP_COLORS, MAX_UPGRADE_TIER } from './boardData';
import { TileIcon } from './TileIcon';
import { BoardTile, PlayerState } from './types';

interface PropertyInfoModalProps {
  tile: BoardTile;
  owner?: PlayerState;
  /** The local human viewing this modal — lets us show "upgrade" controls
   * only when they actually own the tile and it's their turn to act. */
  viewer?: PlayerState;
  canUpgrade: boolean;
  upgradeBlockedReason: string | null;
  onUpgrade: () => void;
  onClose: () => void;
}

/** A read-only inspector for any tile on the board (click any tile to open
 * this) — the CS curriculum note, fun fact, and full rent schedule, plus an
 * "upgrade" button when the viewer owns the whole colour group and it's
 * their turn. Mortgaging/trading aren't modelled by the reducer (deliberately
 * out of scope, see gameReducer.ts), so this stays info + upgrade only. */
export function PropertyInfoModal({ tile, owner, viewer, canUpgrade, upgradeBlockedReason, onUpgrade, onClose }: PropertyInfoModalProps) {
  const groupColors = tile.group ? GROUP_COLORS[tile.group] : null;
  const isOwner = !!owner && !!viewer && owner.id === viewer.id;
  const chipTier = (owner && owner.tileUpgradeTiers[tile.id]) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className={`p-4 border-b flex items-center justify-between text-white relative ${groupColors ? groupColors.bg : 'bg-slate-800'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-black/30 backdrop-blur-xs flex items-center justify-center text-white">
              <TileIcon name={tile.icon} className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/80 block">{tile.csCategory}</span>
              <h3 className="text-base sm:text-lg font-black">{tile.name}</h3>
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto flex flex-col gap-4 text-xs sm:text-sm">
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Info className="w-3.5 h-3.5" />
              <span>KS3 Curriculum Concept</span>
            </div>
            <p className="text-slate-200 leading-relaxed">{tile.description}</p>
            {tile.funFact && <div className="mt-2 pt-2 border-t border-slate-700/60 text-[11px] text-amber-300/90 leading-relaxed">💡 <strong>Fun Tech Fact:</strong> {tile.funFact}</div>}
          </div>

          {tile.kind === 'property' && tile.rent && (
            <div className="rounded-xl border border-slate-700/80 overflow-hidden">
              <div className="bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 border-b border-slate-700 flex justify-between items-center">
                <span>Rent Schedule</span>
                <span className="font-mono text-emerald-400">Base Cost: {tile.price} Bits</span>
              </div>
              <div className="divide-y divide-slate-800 text-xs">
                <div className={`p-2 px-3 flex justify-between ${chipTier === 0 ? 'bg-cyan-950/40 text-cyan-200 font-bold' : 'text-slate-300'}`}>
                  <span>Base Rent</span>
                  <span className="font-mono">{tile.rent[0]} Bits</span>
                </div>
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className={`p-2 px-3 flex justify-between ${chipTier === n ? 'bg-cyan-950/40 text-cyan-200 font-bold' : 'text-slate-300'}`}>
                    <span>With {n} Chip{n > 1 ? 's' : ''}</span>
                    <span className="font-mono">{tile.rent[n]} Bits</span>
                  </div>
                ))}
                <div className={`p-2 px-3 flex justify-between ${chipTier === 5 ? 'bg-amber-950/50 text-amber-200 font-bold' : 'text-amber-400/90'}`}>
                  <span>With Mainframe (Hub)</span>
                  <span className="font-mono font-bold">{tile.rent[5]} Bits</span>
                </div>
              </div>
              <div className="bg-slate-950 p-2 px-3 text-[11px] text-slate-400 border-t border-slate-800">Upgrade Cost: {tile.chipCost} Bits / chip</div>
            </div>
          )}

          {tile.kind === 'station' && tile.rent && (
            <div className="rounded-xl border border-slate-700/80 overflow-hidden bg-slate-950 p-3 text-xs">
              <span className="font-bold text-slate-200 block mb-2">Tech Pioneer Stations Rent:</span>
              <ul className="space-y-1 text-slate-400">
                {tile.rent.map((r, i) => <li key={i}>• {i + 1} Station{i > 0 ? 's' : ''} Owned: {r} Bits</li>)}
              </ul>
            </div>
          )}

          {tile.kind === 'utility' && (
            <div className="rounded-xl border border-slate-700/80 overflow-hidden bg-slate-950 p-3 text-xs">
              <span className="font-bold text-slate-200 block mb-2">Utilities Rent:</span>
              <p className="text-slate-400">Rent scales with the current dice roll and how many Utilities the owner holds.</p>
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Owner:</span>
              {owner ? (
                <span className="font-bold text-white flex items-center gap-1">{owner.name} {isOwner && '(You)'}</span>
              ) : (
                <span className="text-slate-500 italic">Unowned (Bank)</span>
              )}
            </div>
          </div>

          {isOwner && tile.kind === 'property' && (
            <div className="p-3 rounded-xl bg-slate-800 border border-cyan-500/30 flex flex-col gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Owner Controls</span>
              <button
                type="button"
                onClick={onUpgrade}
                disabled={!canUpgrade}
                className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowUpCircle className="w-4 h-4" />
                <span>{chipTier < 4 ? `+ Chip (${tile.chipCost}b)` : `+ Mainframe (${tile.chipCost}b)`}</span>
              </button>
              {!canUpgrade && upgradeBlockedReason && (
                <div className="flex items-center gap-1.5 text-[11px] text-amber-300/80 bg-amber-950/30 p-2 rounded-lg border border-amber-800/40">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{upgradeBlockedReason}</span>
                </div>
              )}
              {chipTier >= MAX_UPGRADE_TIER && <span className="text-[11px] text-amber-300">Already at Mainframe — fully upgraded.</span>}
            </div>
          )}
        </div>

        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end">
          <button type="button" onClick={onClose} className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all cursor-pointer">
            CLOSE
          </button>
        </div>
      </motion.div>
    </div>
  );
}
