/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { CharacterClass } from "./types";
import { PIONEER_CLASSES } from "./csGirlsQuizBank";
import { Sparkles, Shield, Zap, Terminal, Heart, Award, ArrowRight } from "lucide-react";

interface CharacterCreationModalProps {
  isOpen: boolean;
  onCreate: (name: string, selectedClass: CharacterClass) => void;
}

export const CharacterCreationModal: React.FC<CharacterCreationModalProps> = ({ isOpen, onCreate }) => {
  const [name, setName] = useState("");
  const [selectedClassId, setSelectedClassId] = useState<string>(PIONEER_CLASSES[0].id);

  if (!isOpen) return null;

  const selectedClass = PIONEER_CLASSES.find((c) => c.id === selectedClassId) || PIONEER_CLASSES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(name.trim() || "Ada", selectedClass);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100005] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Banner Header */}
        <div className="bg-gradient-to-r from-pink-900 via-purple-900 to-indigo-900 p-5 border-b border-pink-700/40 text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 border border-pink-400/30 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Computer Science for Girls • KS4 / GCSE
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Choose Your Pioneer Mentor & Heroine
          </h1>
          <p className="text-xs text-pink-200 mt-1 max-w-xl mx-auto">
            Embark on a collaborative logic dungeon adventure inspired by legendary women who built computer science.
          </p>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto flex-1 space-y-6">
          {/* Character Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">
              Enter Your Student / Hero Name
            </label>
            <input
              type="text"
              placeholder="e.g. Maya, Zara, Sophie..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 transition-colors"
              required
            />
          </div>

          {/* Pioneer Mentor Class Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 block">
              Select Your Pioneer Patron Class
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PIONEER_CLASSES.map((cls) => {
                const isSelected = cls.id === selectedClassId;
                return (
                  <button
                    type="button"
                    key={cls.id}
                    onClick={() => setSelectedClassId(cls.id)}
                    className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? "bg-gradient-to-b from-pink-950/80 to-purple-950/90 border-pink-400 ring-2 ring-pink-500/30 shadow-lg scale-[1.02]"
                        : "bg-slate-950/60 border-slate-800 hover:border-slate-700 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{cls.avatar}</span>
                      <div>
                        <div className="text-xs font-bold text-white">{cls.name}</div>
                        <div className="text-[10px] text-pink-300">{cls.pioneerMentor}</div>
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-400 line-clamp-2">{cls.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Class Details Card */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-pink-600 to-purple-600 flex items-center justify-center text-2xl shadow-lg">
                  {selectedClass.avatar}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    {selectedClass.name}
                    <span className="text-xs px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 font-normal">
                      Mentor: {selectedClass.pioneerMentor}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">{selectedClass.description}</p>
                </div>
              </div>
            </div>

            {/* Base Stats Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
              <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-400" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Base HP</span>
                  <span className="font-bold text-white">{selectedClass.baseHp}</span>
                </div>
              </div>
              <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Base MP</span>
                  <span className="font-bold text-white">{selectedClass.baseMp}</span>
                </div>
              </div>
              <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Logic Power</span>
                  <span className="font-bold text-cyan-300">+{selectedClass.stats.logic}</span>
                </div>
              </div>
              <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex items-center gap-2">
                <Shield className="w-4 h-4 text-indigo-400" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Defense</span>
                  <span className="font-bold text-indigo-300">+{selectedClass.stats.defense}</span>
                </div>
              </div>
            </div>

            {/* Starting Gear */}
            <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80 flex items-center justify-between text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-pink-400" />
                <span>Starting Spell: <strong className="text-white">{selectedClass.startingSpell}</strong></span>
              </div>
              <span className="text-[11px] text-amber-300 font-mono">
                Weapon: {selectedClass.startingWeapon}
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-pink-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-95"
            >
              Begin CS Pioneer Adventure
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
