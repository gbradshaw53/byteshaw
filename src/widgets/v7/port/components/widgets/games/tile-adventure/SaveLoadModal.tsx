/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { createPortal } from "react-dom";
import { TileSaveSlot, CharacterProfile } from "./types";
import { Save, Download, X, HardDrive, Clock, ShieldCheck, Sparkles } from "lucide-react";

interface SaveLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: CharacterProfile | null;
  saveSlots: TileSaveSlot[];
  onSaveToSlot: (slotNum: number) => void;
  onLoadFromSlot: (slotNum: number) => void;
}

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  isOpen,
  onClose,
  character,
  saveSlots,
  onSaveToSlot,
  onLoadFromSlot
}) => {
  if (!isOpen) return null;

  const slots = [1, 2, 3];

  return createPortal(
    <div className="fixed inset-0 z-[100005] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-4 border-b border-blue-700/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400 flex items-center justify-center text-xl">
              <HardDrive className="w-5 h-5 text-blue-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Dungeon Checkpoints & Save Files
              </h3>
              <p className="text-xs text-blue-200">
                Save your character, inventory, team state, and dungeon progression.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Slot List */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {slots.map((slotNum) => {
            const slotData = saveSlots.find((s) => s.slotNumber === slotNum);

            return (
              <div
                key={slotNum}
                className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-sm font-black text-amber-400 font-mono">
                    #{slotNum}
                  </div>
                  <div>
                    {slotData ? (
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            {slotData.character.name}
                          </span>
                          <span className="text-[10px] bg-indigo-950 border border-indigo-700/50 text-indigo-300 px-1.5 py-0.5 rounded font-mono">
                            Lv.{slotData.character.level} {slotData.character.className}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {slotData.levelTitle}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{slotData.saveTimestamp}</span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <span className="text-xs font-bold text-slate-500">Empty Save Slot</span>
                        <p className="text-[10px] text-slate-600">No game data recorded.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    disabled={!character}
                    onClick={() => onSaveToSlot(slotNum)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-blue-600/30 flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>

                  <button
                    disabled={!slotData}
                    onClick={() => onLoadFromSlot(slotNum)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-emerald-600/30 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Load
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Auto-save active</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
