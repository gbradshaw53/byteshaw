/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Terminal,
  Send,
  Sparkles,
  MapPin,
  Save,
  RotateCcw,
  BookOpen,
  Dice5,
  Loader2,
  ChevronRight,
  Shield,
  Heart,
  Zap,
  Coins,
  Cpu,
  User,
  Package,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Compass,
  Route,
  ArrowRight,
  Lock,
  CheckCircle2,
  Scan,
  Radar,
  Map as MapIcon
} from 'lucide-react';
import {
  CharacterProfile,
  StoryLogEntry,
  TextAdventureData,
  QuestChapter,
  AdventureItem
} from './types';
import { AdventureCharacterInventory } from './AdventureCharacterInventory';
import { resolveLocationImageUrl } from './locationImageHelper';
import { MarkdownStoryText } from './MarkdownStoryText';
import { AdventureMapModal, SECTOR_TOPOLOGY } from './AdventureMapModal';
import { useAdventureScreen } from './useAdventureScreen';
import { AdventureScreenPartA } from './AdventureScreenPartA';

export interface AdventureScreenProps {
  adventureData: TextAdventureData;
  character: CharacterProfile;
  storyLog: StoryLogEntry[];
  currentChapterId: string;
  locationName: string;
  isLoadingAi: boolean;
  activeItemModal: AdventureItem | null;
  diceAnimation: { skill: string; roll: number; target: number; success: boolean } | null;
  setActiveItemModal: (item: AdventureItem | null) => void;
  onSendAction: (actionText: string) => void;
  onUseItem: (item: AdventureItem) => void;
  onEquipItem: (item: AdventureItem) => void;
  onUnequipItem: (slot: 'mainHand' | 'offHand' | 'armor' | 'accessory') => void;
  onDropItem: (itemId: string) => void;
  onOpenSaveLoadModal: () => void;
  onOpenCharacterModal: () => void;
  onResetGame: () => void;
  themeMode?: string;
}

export function AdventureScreen({
  adventureData,
  character,
  storyLog,
  currentChapterId,
  locationName,
  isLoadingAi,
  activeItemModal,
  diceAnimation,
  setActiveItemModal,
  onSendAction,
  onUseItem,
  onEquipItem,
  onUnequipItem,
  onDropItem,
  onOpenSaveLoadModal,
  onOpenCharacterModal,
  onResetGame
}: AdventureScreenProps) {
  const s = useAdventureScreen({ adventureData, character, storyLog, currentChapterId, locationName, isLoadingAi, activeItemModal, diceAnimation, setActiveItemModal, onSendAction, onUseItem, onEquipItem, onUnequipItem, onDropItem, onOpenSaveLoadModal, onOpenCharacterModal, onResetGame });
  const { showMobileInventory, setShowMobileInventory, showSceneVisual, setShowSceneVisual, setIsMapModalOpen, isFullscreen, screenContainerRef, activeChapter, toggleFullscreen } = s;
  return (
    <div
      ref={screenContainerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-[10000] bg-slate-950 p-3 sm:p-5 flex flex-col h-screen w-screen overflow-hidden text-slate-100 shadow-2xl'
          : 'flex flex-col gap-3 h-full max-h-[850px] min-h-[600px] text-slate-100'
      }
    >
      
      {/* Top Header & Chapter Progress Bar */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-950 border border-indigo-700/60 text-indigo-300">
            <Terminal className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wider">
                Week {activeChapter.weekNumber}: {activeChapter.title}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold hidden sm:inline-block">
                {activeChapter.learningFocus}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsMapModalOpen(true)}
              className="flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200 mt-0.5 group cursor-pointer transition-colors"
              title="Open World Map & Mainframe Topology"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 group-hover:scale-110 transition-transform" />
              <span className="truncate max-w-xs font-bold underline decoration-cyan-500/40 underline-offset-2">{locationName}</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950/80 border border-cyan-800/80 text-cyan-400 font-black">
                MAP
              </span>
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMapModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-950 to-indigo-950 hover:from-cyan-900 hover:to-indigo-900 text-cyan-200 border border-cyan-700/60 text-xs font-black flex items-center gap-1.5 transition-all shadow-md shadow-cyan-950/40 cursor-pointer"
            title="Open Interactive Topology World Map"
          >
            <Compass className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
            <span>Map</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Enter Fullscreen Mode'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-400" /> : <Maximize2 className="w-3.5 h-3.5 text-amber-400" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>

          {!showSceneVisual && (
            <button
              onClick={() => setShowSceneVisual(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Show Scenic Area Visual"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Show Scene</span>
            </button>
          )}

          <button
            onClick={() => setShowMobileInventory(!showMobileInventory)}
            className="md:hidden px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Package className="w-3.5 h-3.5 text-amber-400" />
            <span>{showMobileInventory ? 'Hide Gear' : 'Inventory'}</span>
          </button>

          <button
            onClick={onOpenSaveLoadModal}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Save / Load Game"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Saves</span>
          </button>

          <button
            onClick={onResetGame}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 hover:border-rose-700 text-slate-400 hover:text-rose-300 border border-slate-700 transition-colors cursor-pointer"
            title="Start New Adventure"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split Grid (Story Terminal vs Character Inventory) */}
      <AdventureScreenPartA s={s} />

    </div>
  );
}
