/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Save, FolderOpen, Trash2, Clock, MapPin, X, Check, Sparkles } from 'lucide-react';
import { SaveSlot, CharacterProfile } from './types';

interface SaveLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  saveSlots: SaveSlot[];
  character: CharacterProfile | null;
  onSave: (slotNumber: number, customName?: string) => void;
  onLoad: (slot: SaveSlot) => void;
  onDelete: (slotNumber: number) => void;
}

export function SaveLoadModal({
  isOpen,
  onClose,
  saveSlots,
  character,
  onSave,
  onLoad,
  onDelete
}: SaveLoadModalProps) {
  const [saveSuccessIndex, setSaveSuccessIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const slots = [1, 2, 3];

  const handleSaveClick = (slotNum: number) => {
    onSave(slotNum);
    setSaveSuccessIndex(slotNum);
    setTimeout(() => setSaveSuccessIndex(null), 2500);
  };

  return createPortal(
    <div className="fixed inset-0 top-0 left-0 right-0 bottom-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100005] overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh] text-slate-100">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Save className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black uppercase tracking-wider text-white">Adventure Save & Load Manager</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Save Slots List */}
        <div className="p-6 space-y-4 overflow-y-auto">
          <p className="text-xs text-slate-400">
            Save your quest progress so you can resume your adventure across multiple weeks. Auto-save is also active on every move.
          </p>

          <div className="space-y-3">
            {slots.map((slotNum) => {
              const existingSlot = saveSlots.find(s => s.slotNumber === slotNum);
              const isSavedJustNow = saveSuccessIndex === slotNum;

              return (
                <div
                  key={slotNum}
                  className={`p-4 rounded-2xl border transition-all ${
                    existingSlot
                      ? 'bg-slate-950/90 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-950/40 border-dashed border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                          SLOT {slotNum}
                        </span>
                        {existingSlot ? (
                          <span className="text-sm font-bold text-white flex items-center gap-1.5">
                            <span>{existingSlot.character.avatar} {existingSlot.character.name}</span>
                            <span className="text-[11px] text-amber-400 font-semibold">(Level {existingSlot.character.level})</span>
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500 italic">Empty Save Slot</span>
                        )}
                      </div>

                      {existingSlot && (
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                          <span className="flex items-center gap-1 text-slate-300">
                            <MapPin className="w-3 h-3 text-cyan-400" />
                            {existingSlot.locationName}
                          </span>
                          <span className="flex items-center gap-1 text-slate-400">
                            <Clock className="w-3 h-3 text-slate-500" />
                            {existingSlot.saveTimestamp}
                          </span>
                          <span className="text-indigo-400 font-bold">
                            Week {existingSlot.weekNumber}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      {character && (
                        <button
                          onClick={() => handleSaveClick(slotNum)}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5 ${
                            isSavedJustNow
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-600 hover:bg-amber-500 text-white'
                          }`}
                        >
                          {isSavedJustNow ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                          <span>{isSavedJustNow ? 'Saved!' : 'Save Here'}</span>
                        </button>
                      )}

                      {existingSlot && (
                        <>
                          <button
                            onClick={() => onLoad(existingSlot)}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>Load</span>
                          </button>
                          <button
                            onClick={() => onDelete(slotNum)}
                            className="p-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 transition-colors cursor-pointer"
                            title="Delete Save"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-950/80 border-t border-slate-800 px-6 py-3 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}
