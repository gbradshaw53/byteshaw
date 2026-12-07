/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Sparkles, Terminal, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { findCard } from './cardDecks';

interface SystemCardModalProps {
  cardId: string;
  onAcknowledge: () => void;
}

/** Shown when the active player lands on a System Update (Chance) or
 * Terminal Shell (Community Chest) tile — a single Continue button since
 * most of the card's effect has already been applied by the reducer; a
 * "quiz" card instead moves on to the quiz flow once acknowledged. */
export function SystemCardModal({ cardId, onAcknowledge }: SystemCardModalProps) {
  const card = findCard(cardId);
  if (!card) return null;
  const isTerminalShell = cardId.startsWith('ch');
  const deckLabel = isTerminalShell ? 'Terminal Shell' : 'System Update';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        <div
          className={`p-4 border-b flex items-center gap-3 ${
            isTerminalShell ? 'bg-gradient-to-r from-amber-950 to-orange-950 border-amber-500/30' : 'bg-gradient-to-r from-cyan-950 to-blue-950 border-cyan-500/30'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md ${isTerminalShell ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
            {isTerminalShell ? <Terminal className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">{deckLabel.toUpperCase()} CARD</span>
            <h3 className="text-base font-bold text-white">{card.title}</h3>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80">
            <p className="text-sm text-slate-100 leading-relaxed font-medium">{card.text}</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-850 border border-slate-800 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>CS Concept: <strong className="text-cyan-300">{card.csConcept}</strong></span>
          </div>
        </div>

        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onAcknowledge}
            className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>ACKNOWLEDGE</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
