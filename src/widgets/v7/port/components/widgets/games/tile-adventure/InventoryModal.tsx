/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { CharacterProfile, AdventureItem } from "./types";
import { X, Shield, Sparkles, Heart, Zap, Coins, Award, Package } from "lucide-react";

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: CharacterProfile;
  onItemAction: (item: AdventureItem) => void;
}

const RARITY_COLORS: Record<string, string> = {
  common: "border-slate-700 bg-slate-900 text-slate-300",
  uncommon: "border-emerald-600 bg-emerald-950/40 text-emerald-300",
  rare: "border-blue-600 bg-blue-950/40 text-blue-300",
  epic: "border-purple-600 bg-purple-950/40 text-purple-300",
  legendary: "border-amber-500 bg-amber-950/40 text-amber-300"
};

export const InventoryModal: React.FC<InventoryModalProps> = ({
  isOpen,
  onClose,
  character,
  onItemAction
}) => {
  const [selectedItem, setSelectedItem] = useState<AdventureItem | null>(null);

  if (!isOpen) return null;

  const equipped = character.equipped;
  const items = character.inventory;

  return createPortal(
    <div className="fixed inset-0 z-[100005] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-4 border-b border-indigo-700/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-400 flex items-center justify-center text-xl">
              <Package className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {character.name}'s CS Loadout & Inventory
              </h3>
              <p className="text-xs text-indigo-200">
                Level {character.level} {character.className} • Mentor: {character.pioneerMentor}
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

        {/* Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {/* Character Stats & Equipment Top Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Vitals Summary */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Level & Experience</span>
                <span className="text-amber-400 font-bold font-mono">
                  Lv.{character.level} ({character.xp}/{character.xpToNextLevel} XP)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all"
                  style={{ width: `${Math.min(100, (character.xp / character.xpToNextLevel) * 100)}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                  <Heart className="w-3.5 h-3.5 text-rose-400 mx-auto" />
                  <span className="text-[10px] text-slate-400 block">HP</span>
                  <span className="text-xs font-bold text-white">{character.hp}/{character.maxHp}</span>
                </div>
                <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                  <Zap className="w-3.5 h-3.5 text-amber-400 mx-auto" />
                  <span className="text-[10px] text-slate-400 block">MP</span>
                  <span className="text-xs font-bold text-white">{character.mp}/{character.maxMp}</span>
                </div>
                <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                  <Coins className="w-3.5 h-3.5 text-yellow-400 mx-auto" />
                  <span className="text-[10px] text-slate-400 block">Coins</span>
                  <span className="text-xs font-bold text-yellow-400">{character.coins}</span>
                </div>
              </div>
            </div>

            {/* Equipped Slots */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-300 block">Equipped Gear</span>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <span>⚔️ Weapon:</span>
                  </span>
                  <span className="font-bold text-amber-300 truncate max-w-[160px]">
                    {equipped.weapon?.name || "None"}
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <span>🛡️ Armor:</span>
                  </span>
                  <span className="font-bold text-blue-300 truncate max-w-[160px]">
                    {equipped.armor?.name || "None"}
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <span>🧭 Accessory:</span>
                  </span>
                  <span className="font-bold text-purple-300 truncate max-w-[160px]">
                    {equipped.accessory?.name || "None"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Inventory Grid & Item Inspector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Bag Grid */}
            <div className="sm:col-span-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Inventory Bag</span>
                <span>{items.length} / {character.inventoryCapacity} slots</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: character.inventoryCapacity }).map((_, idx) => {
                  const item = items[idx];
                  if (!item) {
                    return (
                      <div
                        key={idx}
                        className="aspect-square bg-slate-900/40 border border-slate-800/80 rounded-xl flex items-center justify-center text-slate-700"
                      >
                        <span className="text-xs">·</span>
                      </div>
                    );
                  }

                  const isSelected = selectedItem?.id === item.id;
                  const rarityStyle = RARITY_COLORS[item.rarity] || RARITY_COLORS.common;

                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedItem(item)}
                      className={`aspect-square rounded-xl border p-1 flex flex-col items-center justify-center transition-all relative ${rarityStyle} ${
                        isSelected ? "ring-2 ring-amber-400 scale-105" : "hover:scale-102"
                      }`}
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <span className="text-[9px] font-bold truncate max-w-full leading-tight">
                        {item.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Item Details */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
              {selectedItem ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">{selectedItem.icon}</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">{selectedItem.name}</h4>
                      <span className="text-[10px] text-amber-400 capitalize">
                        {selectedItem.rarity} {selectedItem.type}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {selectedItem.description}
                  </p>

                  {/* Stat Bonus */}
                  {selectedItem.statsBonus && (
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 space-y-0.5 text-[10px] font-mono text-emerald-300">
                      {selectedItem.statsBonus.attack && <div>+ {selectedItem.statsBonus.attack} Attack</div>}
                      {selectedItem.statsBonus.defense && <div>+ {selectedItem.statsBonus.defense} Defense</div>}
                      {selectedItem.statsBonus.logic && <div>+ {selectedItem.statsBonus.logic} Logic</div>}
                      {selectedItem.statsBonus.hp && <div>+ {selectedItem.statsBonus.hp} Max HP</div>}
                      {selectedItem.statsBonus.mp && <div>+ {selectedItem.statsBonus.mp} Max MP</div>}
                    </div>
                  )}

                  {selectedItem.healAmount && (
                    <div className="text-[11px] text-rose-300 font-bold">
                      Restores {selectedItem.healAmount} HP
                    </div>
                  )}

                  <button
                    onClick={() => {
                      onItemAction(selectedItem);
                      setSelectedItem(null);
                    }}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-indigo-600/30 mt-2"
                  >
                    {selectedItem.type === "potion"
                      ? "Consume Potion"
                      : "Equip / Unequip"}
                  </button>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs my-auto">
                  Select an item from your inventory to view stats and equip.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold"
          >
            Close Inventory
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
