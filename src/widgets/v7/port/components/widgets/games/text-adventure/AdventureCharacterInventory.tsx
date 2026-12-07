/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Shield,
  Zap,
  Heart,
  Sword,
  Coins,
  Cpu,
  Terminal,
  Sparkles,
  Key,
  HelpCircle,
  Package,
  Layers,
  ArrowUpCircle,
  X,
  CheckCircle2,
  Trash2,
  LayoutGrid,
  List
} from 'lucide-react';
import { CharacterProfile, AdventureItem, ItemRarity } from './types';

interface AdventureCharacterInventoryProps {
  character: CharacterProfile;
  activeItemModal: AdventureItem | null;
  setActiveItemModal: (item: AdventureItem | null) => void;
  onUseItem: (item: AdventureItem) => void;
  onEquipItem: (item: AdventureItem) => void;
  onUnequipItem: (slot: 'mainHand' | 'offHand' | 'armor' | 'accessory') => void;
  onDropItem: (itemId: string) => void;
  theme?: string;
}

const RARITY_COLORS: Record<ItemRarity, { border: string; bg: string; text: string; glow: string }> = {
  common: { border: 'border-slate-700', bg: 'bg-slate-800/80', text: 'text-slate-300', glow: 'shadow-none' },
  uncommon: { border: 'border-emerald-500/80', bg: 'bg-emerald-950/40', text: 'text-emerald-400', glow: 'shadow-sm shadow-emerald-500/20' },
  rare: { border: 'border-cyan-500/80', bg: 'bg-cyan-950/40', text: 'text-cyan-400', glow: 'shadow-md shadow-cyan-500/30' },
  epic: { border: 'border-purple-500/80', bg: 'bg-purple-950/40', text: 'text-purple-400', glow: 'shadow-lg shadow-purple-500/30' },
  legendary: { border: 'border-amber-400', bg: 'bg-amber-950/40', text: 'text-amber-300', glow: 'shadow-xl shadow-amber-500/40 ring-1 ring-amber-400/50' },
};

export function AdventureCharacterInventory({
  character,
  activeItemModal,
  setActiveItemModal,
  onUseItem,
  onEquipItem,
  onUnequipItem,
  onDropItem
}: AdventureCharacterInventoryProps) {
  const [inventoryView, setInventoryView] = React.useState<'grid' | 'list'>('grid');

  const hpPercent = Math.round((character.hp / character.maxHp) * 100);
  const mpPercent = Math.round((character.mp / character.maxMp) * 100);
  const xpPercent = Math.round((character.xp / character.xpToNextLevel) * 100);

  const getItemIcon = (item: AdventureItem) => {
    switch (item.type) {
      case 'weapon': return <Sword className="w-4 h-4 text-amber-400" />;
      case 'armor': return <Shield className="w-4 h-4 text-indigo-400" />;
      case 'consumable': return <Heart className="w-4 h-4 text-rose-400" />;
      case 'key': return <Key className="w-4 h-4 text-cyan-400" />;
      case 'spell': return <Sparkles className="w-4 h-4 text-purple-400" />;
      case 'chip':
      case 'artifact': return <Cpu className="w-4 h-4 text-emerald-400" />;
      default: return <Package className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-3 bg-slate-950/90 border border-slate-800 rounded-2xl p-3 text-slate-100 h-full">
      
      {/* Character Profile Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2.5 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl p-1 rounded-lg bg-slate-800/80 border border-slate-700 shadow-inner">
              {character.avatar || '👨‍💻'}
            </span>
            <div>
              <div className="text-xs font-black text-white flex items-center gap-1.5">
                <span>{character.name}</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                  Lvl {character.level}
                </span>
              </div>
              <div className="text-[10px] font-bold text-indigo-400">{character.className}</div>
            </div>
          </div>

          <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-300 font-bold text-xs">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>{character.coins}</span>
          </div>
        </div>

        {/* Health & Energy Bars */}
        <div className="space-y-1 text-[10px]">
          <div>
            <div className="flex justify-between font-bold mb-0.5">
              <span className="text-rose-400 flex items-center gap-1">
                <Heart className="w-3 h-3" /> HP
              </span>
              <span>{character.hp}/{character.maxHp}</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-rose-600 to-rose-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, hpPercent))}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-bold mb-0.5">
              <span className="text-cyan-400 flex items-center gap-1">
                <Zap className="w-3 h-3" /> MP
              </span>
              <span>{character.mp}/{character.maxMp}</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-cyan-600 to-cyan-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, mpPercent))}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-bold mb-0.5">
              <span className="text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> XP
              </span>
              <span>{character.xp}/{character.xpToNextLevel}</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-amber-600 to-amber-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, xpPercent))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Character Attributes 4-Grid */}
        <div className="grid grid-cols-4 gap-1 pt-1 text-center">
          <div className="bg-slate-950/80 rounded-md p-1 border border-slate-800">
            <span className="text-slate-400 block text-[8px]">LOGIC</span>
            <span className="font-black text-amber-400 text-[11px]">{character.stats.logic}</span>
          </div>
          <div className="bg-slate-950/80 rounded-md p-1 border border-slate-800">
            <span className="text-slate-400 block text-[8px]">AGILITY</span>
            <span className="font-black text-cyan-400 text-[11px]">{character.stats.agility}</span>
          </div>
          <div className="bg-slate-950/80 rounded-md p-1 border border-slate-800">
            <span className="text-slate-400 block text-[8px]">DEFENSE</span>
            <span className="font-black text-indigo-400 text-[11px]">{character.stats.defense}</span>
          </div>
          <div className="bg-slate-950/80 rounded-md p-1 border border-slate-800">
            <span className="text-slate-400 block text-[8px]">INTEL</span>
            <span className="font-black text-purple-400 text-[11px]">{character.stats.intellect}</span>
          </div>
        </div>
      </div>

      {/* Equipped Gear Slots (Compact Cards) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
          <span className="uppercase tracking-wider flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-indigo-400" />
            <span>Equipped Gear</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {/* Main Hand Weapon */}
          <div
            onClick={() => character.equipped.mainHand && setActiveItemModal(character.equipped.mainHand)}
            className={`p-1.5 rounded-lg border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              character.equipped.mainHand
                ? `${RARITY_COLORS[character.equipped.mainHand.rarity].bg} ${RARITY_COLORS[character.equipped.mainHand.rarity].border}`
                : 'bg-slate-900/60 border-dashed border-slate-800 text-slate-600'
            }`}
          >
            <Sword className={`w-3.5 h-3.5 ${character.equipped.mainHand ? 'text-amber-400' : 'text-slate-600'}`} />
            <span className="text-[9px] font-bold truncate max-w-full mt-0.5">
              {character.equipped.mainHand?.name || 'Empty Hand'}
            </span>
            <span className="text-[7px] text-slate-400 uppercase">Weapon</span>
          </div>

          {/* Armor */}
          <div
            onClick={() => character.equipped.armor && setActiveItemModal(character.equipped.armor)}
            className={`p-1.5 rounded-lg border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              character.equipped.armor
                ? `${RARITY_COLORS[character.equipped.armor.rarity].bg} ${RARITY_COLORS[character.equipped.armor.rarity].border}`
                : 'bg-slate-900/60 border-dashed border-slate-800 text-slate-600'
            }`}
          >
            <Shield className={`w-3.5 h-3.5 ${character.equipped.armor ? 'text-indigo-400' : 'text-slate-600'}`} />
            <span className="text-[9px] font-bold truncate max-w-full mt-0.5">
              {character.equipped.armor?.name || 'No Armor'}
            </span>
            <span className="text-[7px] text-slate-400 uppercase">Armor</span>
          </div>

          {/* Accessory / Chip */}
          <div
            onClick={() => character.equipped.accessory && setActiveItemModal(character.equipped.accessory)}
            className={`p-1.5 rounded-lg border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              character.equipped.accessory
                ? `${RARITY_COLORS[character.equipped.accessory.rarity].bg} ${RARITY_COLORS[character.equipped.accessory.rarity].border}`
                : 'bg-slate-900/60 border-dashed border-slate-800 text-slate-600'
            }`}
          >
            <Cpu className={`w-3.5 h-3.5 ${character.equipped.accessory ? 'text-purple-400' : 'text-slate-600'}`} />
            <span className="text-[9px] font-bold truncate max-w-full mt-0.5">
              {character.equipped.accessory?.name || 'Empty Slot'}
            </span>
            <span className="text-[7px] text-slate-400 uppercase">Chip</span>
          </div>
        </div>
      </div>

      {/* Graphical Inventory (Compact RPG Slots) */}
      <div className="space-y-1.5 flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
          <span className="uppercase tracking-wider flex items-center gap-1.5">
            <Package className="w-3 h-3 text-amber-400" />
            <span>Backpack ({character.inventory.length}/{character.inventoryCapacity})</span>
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setInventoryView('grid')}
              className={`p-1 rounded ${inventoryView === 'grid' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
              title="Compact Grid"
            >
              <LayoutGrid className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => setInventoryView('list')}
              className={`p-1 rounded ${inventoryView === 'list' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
              title="Detailed List"
            >
              <List className="w-3 h-3" />
            </button>
          </div>
        </div>

        {inventoryView === 'grid' ? (
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-5 gap-1.5 overflow-y-auto pr-1 flex-1 max-h-52">
            {character.inventory.map((item) => {
              const rarity = RARITY_COLORS[item.rarity] || RARITY_COLORS.common;
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveItemModal(item)}
                  className={`group relative p-1.5 rounded-lg border flex flex-col items-center justify-center h-14 transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 ${rarity.bg} ${rarity.border} ${rarity.glow}`}
                  title={`${item.name} (${item.rarity.toUpperCase()} ${item.type})`}
                >
                  <div className="flex items-center justify-center">
                    {getItemIcon(item)}
                  </div>
                  <span className="text-[8px] font-bold text-slate-200 truncate max-w-full text-center leading-tight mt-0.5 px-0.5">
                    {item.name}
                  </span>

                  {item.quantity && item.quantity > 1 && (
                    <span className="absolute top-0.5 right-0.5 px-1 rounded bg-black/80 text-[7px] font-black text-amber-300">
                      x{item.quantity}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Empty Slots */}
            {Array.from({ length: Math.max(0, character.inventoryCapacity - character.inventory.length) }).slice(0, 5).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="h-14 rounded-lg border border-dashed border-slate-800/60 bg-slate-950/40 flex items-center justify-center opacity-30"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1 overflow-y-auto pr-1 flex-1 max-h-52">
            {character.inventory.map((item) => {
              const rarity = RARITY_COLORS[item.rarity] || RARITY_COLORS.common;
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveItemModal(item)}
                  className={`flex items-center justify-between p-1.5 px-2 rounded-lg border transition-all cursor-pointer hover:brightness-110 ${rarity.bg} ${rarity.border}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="shrink-0">{getItemIcon(item)}</div>
                    <div className="min-w-0 truncate">
                      <div className="text-[10px] font-bold text-white truncate">{item.name}</div>
                      <div className={`text-[8px] uppercase font-semibold ${rarity.text}`}>{item.rarity} {item.type}</div>
                    </div>
                  </div>

                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300 font-bold border border-slate-700 shrink-0">
                    Inspect
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Graphical Item Inspect & Action Modal */}
      {activeItemModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-[100010] animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-sm w-full space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl border ${RARITY_COLORS[activeItemModal.rarity].bg} ${RARITY_COLORS[activeItemModal.rarity].border}`}>
                  {getItemIcon(activeItemModal)}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">{activeItemModal.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[10px] font-bold uppercase ${RARITY_COLORS[activeItemModal.rarity].text}`}>
                      {activeItemModal.rarity} {activeItemModal.type}
                    </span>
                    <span className="text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                      <Coins className="w-3 h-3" /> {activeItemModal.value}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveItemModal(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              {activeItemModal.description}
              {activeItemModal.lore && (
                <div className="text-[10px] text-slate-500 italic mt-2 border-t border-slate-800/80 pt-1.5">
                  "{activeItemModal.lore}"
                </div>
              )}
            </div>

            {/* Stat Bonuses */}
            {activeItemModal.statsBonus && (
              <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                {activeItemModal.statsBonus.attack && (
                  <span className="px-2 py-1 rounded bg-amber-950/60 text-amber-300 border border-amber-600/40">
                    +{activeItemModal.statsBonus.attack} Attack
                  </span>
                )}
                {activeItemModal.statsBonus.defense && (
                  <span className="px-2 py-1 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-600/40">
                    +{activeItemModal.statsBonus.defense} Defense
                  </span>
                )}
                {activeItemModal.statsBonus.logic && (
                  <span className="px-2 py-1 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-600/40">
                    +{activeItemModal.statsBonus.logic} Logic
                  </span>
                )}
                {activeItemModal.statsBonus.hp && (
                  <span className="px-2 py-1 rounded bg-rose-950/60 text-rose-300 border border-rose-600/40">
                    +{activeItemModal.statsBonus.hp} HP
                  </span>
                )}
                {activeItemModal.statsBonus.mp && (
                  <span className="px-2 py-1 rounded bg-blue-950/60 text-blue-300 border border-blue-600/40">
                    +{activeItemModal.statsBonus.mp} MP
                  </span>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              {activeItemModal.usable && (
                <button
                  onClick={() => onUseItem(activeItemModal)}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Use Item</span>
                </button>
              )}

              {(activeItemModal.type === 'weapon' || activeItemModal.type === 'armor' || activeItemModal.type === 'artifact') && (
                <button
                  onClick={() => onEquipItem(activeItemModal)}
                  className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Equip Gear</span>
                </button>
              )}

              <button
                onClick={() => onDropItem(activeItemModal.id)}
                className="py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Drop Item</span>
              </button>

              <button
                onClick={() => setActiveItemModal(null)}
                className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
