/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, Terminal, Shield, Zap, Heart, Sword, User, Check, X } from 'lucide-react';
import { STARTER_CLASSES } from './defaultAdventureStory';

interface CharacterCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, classIndex: number) => void;
}

export function CharacterCreationModal({
  isOpen,
  onClose,
  onCreate
}: CharacterCreationModalProps) {
  const [name, setName] = useState('Alex Byte');
  const [selectedClassIndex, setSelectedClassIndex] = useState(0);

  if (!isOpen) return null;

  const currentClass = STARTER_CLASSES[selectedClassIndex];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), selectedClassIndex);
  };

  return createPortal(
    <div className="fixed inset-0 top-0 left-0 right-0 bottom-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100005] overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh] text-slate-100">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-amber-600 via-indigo-600 to-cyan-600 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⚔️</span>
            <div>
              <h2 className="text-lg font-black tracking-wide uppercase text-white">Create Your Cyber Adventurer</h2>
              <p className="text-xs text-indigo-100">Year 9 Computer Science Quest • Choose your class & profile</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-black/30 hover:bg-black/50 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Character Name Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-amber-400" />
              <span>Adventurer Call-Sign / Name</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your character's name..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
              required
            />
          </div>

          {/* Class Selection Grid */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Select Your Class & Specialization</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STARTER_CLASSES.map((cls, idx) => {
                const isSelected = selectedClassIndex === idx;
                return (
                  <div
                    key={cls.name}
                    onClick={() => setSelectedClassIndex(idx)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-indigo-950/60 border-amber-400 ring-2 ring-amber-500/30 shadow-lg shadow-indigo-950/50 scale-[1.02]'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{cls.avatar}</span>
                      <div>
                        <div className="text-sm font-black text-white flex items-center gap-1.5">
                          <span>{cls.name}</span>
                          {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                        </div>
                        <div className="text-[11px] text-slate-400 leading-tight mt-0.5">{cls.description}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-1 pt-3 border-t border-slate-800/80 text-[10px] text-center">
                      <div className="bg-slate-900/90 rounded px-1.5 py-1">
                        <span className="text-slate-400 block font-normal">HP</span>
                        <span className="font-bold text-emerald-400">{cls.baseHp}</span>
                      </div>
                      <div className="bg-slate-900/90 rounded px-1.5 py-1">
                        <span className="text-slate-400 block font-normal">MP</span>
                        <span className="font-bold text-cyan-400">{cls.baseMp}</span>
                      </div>
                      <div className="bg-slate-900/90 rounded px-1.5 py-1">
                        <span className="text-slate-400 block font-normal">LOGIC</span>
                        <span className="font-bold text-amber-400">{cls.stats.logic}</span>
                      </div>
                      <div className="bg-slate-900/90 rounded px-1.5 py-1">
                        <span className="text-slate-400 block font-normal">DEF</span>
                        <span className="font-bold text-indigo-400">{cls.stats.defense}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Starting Gear Preview */}
          <div className="bg-slate-950/90 border border-slate-800/80 rounded-2xl p-4 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Starting Tactical Loadout</span>
            <div className="flex flex-wrap gap-2">
              {currentClass.starterItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-indigo-200"
                >
                  <span>{item.type === 'weapon' ? '⚔️' : item.type === 'armor' ? '🛡️' : item.type === 'spell' ? '📜' : '🧪'}</span>
                  <span>{item.name}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-700 text-indigo-300 uppercase">{item.rarity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-indigo-600 to-cyan-500 hover:from-amber-400 hover:via-indigo-500 hover:to-cyan-400 text-white font-black text-sm tracking-wider uppercase shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5 text-amber-200" />
              <span>Begin Quest: Enter the Mainframe</span>
            </button>
          </div>
        </form>

      </div>
    </div>,
    document.body
  );
}
