/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GraduationCap, ShoppingCart, X } from 'lucide-react';
import { motion } from 'motion/react';
import { GROUP_COLORS, QUIZ_DISCOUNT_PERCENT } from './boardData';
import { TileIcon } from './TileIcon';
import { BoardTile, PlayerState } from './types';

interface TileDetailModalProps {
  tile: BoardTile;
  player: PlayerState;
  onBuy: () => void;
  onBuyWithQuiz: () => void;
  onDecline: () => void;
}

/** Shown when the active (human) player lands on an unowned, affordable
 * property/station/utility — the one decision point that genuinely pauses
 * the turn. Offers the original game's "answer a CS question for a
 * discount" option alongside a straight full-price buy. */
export function TileDetailModal({ tile, player, onBuy, onBuyWithQuiz, onDecline }: TileDetailModalProps) {
  const groupColors = tile.group ? GROUP_COLORS[tile.group] : null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className={`p-4 flex items-start justify-between gap-2 text-white ${groupColors ? groupColors.bg : 'bg-slate-800'}`}>
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-black/30 flex items-center justify-center shrink-0">
              <TileIcon name={tile.icon} className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/80">{tile.csCategory}</span>
              <h3 className="text-lg font-black mt-0.5 leading-tight">{tile.name}</h3>
            </div>
          </div>
          <button type="button" onClick={onDecline} className="w-7 h-7 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center shrink-0 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-400">{tile.description}</p>
          {tile.funFact && <p className="text-[11px] text-slate-500 italic">💡 {tile.funFact}</p>}
          <p className="text-sm text-slate-300 pt-1">
            Buy this for <span className="font-black text-amber-300">{tile.price} Bits</span>? Other players will pay you rent when they land here.
          </p>
          <p className="text-xs text-slate-500">You have {player.bits} Bits.</p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onBuy}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm cursor-pointer transition-colors"
            >
              <ShoppingCart className="w-4 h-4" /> Buy for {tile.price}
            </button>
            <button type="button" onClick={onDecline} className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-bold text-sm cursor-pointer transition-colors">
              Decline
            </button>
          </div>
          <button
            type="button"
            onClick={onBuyWithQuiz}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-cyan-700 bg-cyan-950/40 hover:bg-cyan-950/70 text-cyan-300 font-bold text-xs cursor-pointer transition-colors"
          >
            <GraduationCap className="w-3.5 h-3.5" /> Answer a CS Question for {QUIZ_DISCOUNT_PERCENT}% Off
          </button>
        </div>
      </motion.div>
    </div>
  );
}
