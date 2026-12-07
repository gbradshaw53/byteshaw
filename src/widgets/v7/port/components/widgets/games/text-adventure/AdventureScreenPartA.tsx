// Split out of AdventureScreen.tsx (copied from CompshawV7) to keep files under 500 lines.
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
import type { AdventureScreenState } from './useAdventureScreen';


export function AdventureScreenPartA({ s }: { s: AdventureScreenState }) {
  const { adventureData, character, storyLog, currentChapterId, locationName, isLoadingAi, activeItemModal, diceAnimation, setActiveItemModal, onSendAction, onUseItem, onEquipItem, onUnequipItem, onDropItem, bannerMode, setBannerMode, inputText, setInputText, showMobileInventory, showSceneVisual, setShowSceneVisual, isExpandedScene, setIsExpandedScene, isMapModalOpen, setIsMapModalOpen, logContainerRef, activeWeekNumber, activeSector, isChamberDiscovered, handleSubmit, handleChoiceClick, availableChoices, currentLocationImage } = s;
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 flex-1 min-h-0 overflow-hidden">
        
        {/* Left Column: Interactive Story Terminal (7/12 on desktop) */}
        <div className={`md:col-span-7 lg:col-span-8 flex flex-col bg-slate-950/95 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl ${showMobileInventory ? 'hidden md:flex' : 'flex'}`}>
          
          {/* Visual Scene / Live Mini-Map Banner */}
          {showSceneVisual && (
            <div className="relative group overflow-hidden border-b border-slate-800 transition-all duration-300 shrink-0 bg-slate-950">
              {bannerMode === 'photo' ? (
                /* Mode 1: Atmospheric Scenic Photography */
                <div className={`relative ${isExpandedScene ? 'h-56' : 'h-28 sm:h-32'} transition-all duration-300 overflow-hidden`}>
                  <img
                    src={currentLocationImage}
                    alt={locationName}
                    className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700 filter brightness-90 contrast-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/20" />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/80" />

                  {/* Location Overlay Info */}
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                    <div className="space-y-0.5 max-w-[70%]">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-cyan-500/40 text-[10px] font-black text-cyan-300 uppercase tracking-widest">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping inline-block" />
                        Live Area Visual
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsMapModalOpen(true)}
                        className="text-left group/loc cursor-pointer"
                      >
                        <h3 className="text-xs sm:text-sm font-black text-white drop-shadow-md tracking-wide flex items-center gap-1.5 truncate group-hover/loc:text-cyan-300 transition-colors">
                          <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 group-hover/loc:scale-110 transition-transform" />
                          <span>{locationName}</span>
                          <Compass className="w-3 h-3 text-cyan-400 ml-1 opacity-75 group-hover/loc:opacity-100" />
                        </h3>
                      </button>
                    </div>

                    {/* Banner Controls & View Switcher */}
                    <div className="flex items-center gap-1.5">
                      {/* Switch to Live Mini-Map */}
                      <button
                        type="button"
                        onClick={() => setBannerMode('map')}
                        className="px-2 py-1 rounded-lg bg-black/70 hover:bg-cyan-950/90 text-cyan-300 border border-cyan-500/40 text-[11px] font-bold flex items-center gap-1 backdrop-blur-md transition-all cursor-pointer"
                        title="Switch to Live Sector Circuit Map"
                      >
                        <Compass className="w-3 h-3 animate-spin text-cyan-400" />
                        <span className="hidden xs:inline">Show Map</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsExpandedScene(!isExpandedScene)}
                        className="p-1.5 rounded-lg bg-black/60 hover:bg-black/90 backdrop-blur-md border border-slate-700 text-slate-300 hover:text-white transition-all text-xs cursor-pointer"
                        title={isExpandedScene ? 'Compact Scenic View' : 'Expand Panoramic Scene'}
                      >
                        {isExpandedScene ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowSceneVisual(false)}
                        className="p-1.5 rounded-lg bg-black/60 hover:bg-black/90 backdrop-blur-md border border-slate-700 text-slate-300 hover:text-white transition-all text-xs cursor-pointer"
                        title="Hide Visual Scene"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Mode 2: Live Embedded Sector Circuit Topology Map */
                <div className="p-3 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/40 border-b border-slate-800">
                  <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                        <Compass className="w-4 h-4 animate-pulse text-cyan-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">
                            Live Sector {activeWeekNumber} Map: {activeSector.title}
                          </h4>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-300 border border-amber-500/40 font-black">
                            ACTIVE
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          {activeSector.curriculumTheme}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Switch to Photo View */}
                      <button
                        type="button"
                        onClick={() => setBannerMode('photo')}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold flex items-center gap-1 border border-slate-700 transition-all cursor-pointer"
                        title="Switch to Scenic Photo View"
                      >
                        <ImageIcon className="w-3 h-3 text-cyan-400" />
                        <span className="hidden xs:inline">Photo</span>
                      </button>

                      {/* Open Full 4-Sector World Map Modal */}
                      <button
                        type="button"
                        onClick={() => setIsMapModalOpen(true)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-200 border border-cyan-600/50 text-[11px] font-black flex items-center gap-1 transition-all cursor-pointer"
                        title="Open Full World Map"
                      >
                        <Radar className="w-3 h-3 text-cyan-400 animate-spin" />
                        <span>World Map</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowSceneVisual(false)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 text-xs cursor-pointer"
                        title="Hide Map Banner"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Chamber Nodes Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {activeSector.chambers.map((chamber, cIdx) => {
                      const isCurrentChamber = locationName.toLowerCase().includes(chamber.name.toLowerCase()) || 
                                               chamber.name.toLowerCase().includes(locationName.toLowerCase());
                      const isDiscovered = isChamberDiscovered(chamber, cIdx);

                      return (
                        <div
                          key={cIdx}
                          className={`p-2 rounded-xl border flex flex-col justify-between transition-all ${
                            isCurrentChamber
                              ? 'bg-amber-950/40 border-amber-500/60 shadow-md ring-1 ring-amber-500/40'
                              : isDiscovered
                                ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                                : 'bg-slate-950/60 border-dashed border-cyan-900/60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-0.5">
                              <span className="text-[9px] font-bold text-slate-400">Node #{cIdx + 1}</span>
                              {isCurrentChamber ? (
                                <span className="text-[8px] font-black px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 flex items-center gap-0.5">
                                  <span className="w-1 h-1 rounded-full bg-slate-950 animate-ping" />
                                  HERE
                                </span>
                              ) : isDiscovered ? (
                                <span className="text-[8px] font-bold px-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                                  VISITED
                                </span>
                              ) : (
                                <span className="text-[8px] font-bold px-1 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                                  SIGNAL
                                </span>
                              )}
                            </div>
                            <h5 className="text-[11px] font-black text-white truncate">
                              {isDiscovered ? chamber.name : `??? [Node #${cIdx + 1}]`}
                            </h5>
                          </div>

                          <div className="mt-1.5 pt-1 border-t border-slate-800/80 flex items-center justify-between">
                            <span className="text-[8px] font-medium text-cyan-400 truncate max-w-[65px]">
                              {isDiscovered ? chamber.challenge : 'Unexplored'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                if (isDiscovered) {
                                  onSendAction(`Travel to ${chamber.name} in ${activeSector.title}`);
                                } else {
                                  onSendAction(`Explore and scout uncharted Node #${cIdx + 1} in ${activeSector.title}`);
                                }
                              }}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-black flex items-center gap-0.5 transition-all cursor-pointer ${
                                isDiscovered
                                  ? 'bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200'
                                  : 'bg-cyan-950 hover:bg-cyan-500 hover:text-slate-950 text-cyan-300 border border-cyan-700/60'
                              }`}
                            >
                              <span>{isDiscovered ? 'Go' : 'Scan'}</span>
                              <ArrowRight className="w-2 h-2" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Dice Roll Animation Banner */}
          {diceAnimation && (
            <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 border-b border-indigo-700/80 px-4 py-2 flex items-center justify-between animate-bounce">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Dice5 className="w-4 h-4 text-amber-400 animate-spin" />
                <span>{diceAnimation.skill}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-amber-300 px-2 py-0.5 rounded bg-black/50">
                  Roll: {diceAnimation.roll} / Target: {diceAnimation.target}
                </span>
                <span className={`text-xs font-black px-2 py-0.5 rounded ${diceAnimation.success ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                  {diceAnimation.success ? 'SUCCESS!' : 'FAILED!'}
                </span>
              </div>
            </div>
          )}

          {/* Story Transcript History Stream */}
          <div
            ref={logContainerRef}
            className="flex-1 p-4 space-y-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 font-sans text-sm leading-relaxed"
          >
            {storyLog.map((entry) => {
              const isPlayer = entry.speaker === 'player';
              const isSystem = entry.speaker === 'system';

              if (isPlayer) {
                return (
                  <div key={entry.id} className="flex justify-end">
                    <div className="max-w-[85%] bg-indigo-600/90 text-white px-4 py-2.5 rounded-2xl rounded-tr-xs border border-indigo-500 shadow-md">
                      <div className="text-[10px] font-bold text-indigo-200 uppercase tracking-wider mb-0.5">
                        {entry.speakerName || character.name}
                      </div>
                      <MarkdownStoryText text={entry.text} className="text-white text-sm font-semibold" />
                    </div>
                  </div>
                );
              }

              if (isSystem) {
                return (
                  <div key={entry.id} className="flex justify-center">
                    <div className="px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-2 shadow-inner">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <MarkdownStoryText text={entry.text} className="text-amber-300 text-xs font-bold inline" />
                    </div>
                  </div>
                );
              }

              // Narrator / NPC Entry
              return (
                <div key={entry.id} className="space-y-2 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-bold border-b border-slate-800/80 pb-1.5">
                    <div className="flex items-center gap-1.5 text-amber-400">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>{entry.speakerName || 'Narrator / System Core'}</span>
                    </div>
                    {entry.locationName && (
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {entry.locationName}
                      </span>
                    )}
                  </div>

                  {/* Inline Discovered Location Scene Photo */}
                  {entry.imageUrl && (
                    <div className="my-2 rounded-xl overflow-hidden border border-slate-800 shadow-md relative group">
                      <div className="h-36 sm:h-44 overflow-hidden relative">
                        <img
                          src={entry.imageUrl}
                          alt={entry.locationName || 'Scene Visual'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-95"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                        {entry.locationName && (
                          <div className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-md bg-black/70 backdrop-blur-sm border border-slate-700 text-[10px] font-bold text-cyan-300 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-cyan-400" />
                            <span>{entry.locationName}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <MarkdownStoryText text={entry.text} className="text-slate-200" />

                  {/* Loot drops container */}
                  {entry.loot && entry.loot.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80">
                      <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>Discovered Items & Loot:</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {entry.loot.map((lootItem) => (
                          <div
                            key={lootItem.id}
                            onClick={() => setActiveItemModal(lootItem)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs font-bold text-amber-200 cursor-pointer hover:scale-105 transition-transform"
                          >
                            <span>🎁 {lootItem.name}</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/60 text-amber-300 uppercase">{lootItem.rarity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* AI Loading Spinner Indicator */}
            {isLoadingAi && (
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-indigo-950/40 border border-indigo-800/60 text-indigo-300 text-xs font-bold animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>The AI Dungeon Master is calculating the narrative outcome...</span>
              </div>
            )}
          </div>

          {/* Quick Choice Action Suggestions */}
          <div className="p-3 bg-slate-900/90 border-t border-slate-800 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
              <span>Suggested Next Actions:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {availableChoices.map((choice, idx) => (
                <button
                  key={idx}
                  onClick={() => handleChoiceClick(choice)}
                  disabled={isLoadingAi}
                  className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-indigo-950/60 border border-slate-800 hover:border-indigo-600 text-left text-xs font-semibold text-slate-200 hover:text-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed truncate flex items-center gap-1.5 shadow-2xs"
                >
                  <span className="text-amber-400 font-bold">{idx + 1}.</span>
                  <span className="truncate">{choice}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Command Input Bar */}
          <form onSubmit={handleSubmit} className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type any custom action or command (e.g. 'Cast logic decrypt on door', 'Search room', 'Use potion')..."
              disabled={isLoadingAi}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoadingAi}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
            >
              {isLoadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>

        </div>

        {/* Right Column: Character & Graphical Inventory (5/12 on desktop) */}
        <div className={`md:col-span-5 lg:col-span-4 ${showMobileInventory ? 'block' : 'hidden md:block'} h-full min-h-0`}>
          <AdventureCharacterInventory
            character={character}
            activeItemModal={activeItemModal}
            setActiveItemModal={setActiveItemModal}
            onUseItem={onUseItem}
            onEquipItem={onEquipItem}
            onUnequipItem={onUnequipItem}
            onDropItem={onDropItem}
            theme={adventureData.theme}
          />
        </div>

      </div>

      {/* World Map & Topology Modal */}
      <AdventureMapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        adventureData={adventureData}
        character={character}
        currentChapterId={currentChapterId}
        locationName={locationName}
        storyLog={storyLog}
        onTravelAction={onSendAction}
      />
    </>
  );
}
