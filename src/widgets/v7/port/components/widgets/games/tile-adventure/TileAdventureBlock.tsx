/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CurriculumBlock } from "../../../../types";
import { useTileGameEngine } from "./useTileGameEngine";
import { TileMapView } from "./TileMapView";
import { TeamLobbyModal } from "./TeamLobbyModal";
import { CharacterCreationModal } from "./CharacterCreationModal";
import { QuizChestModal } from "./QuizChestModal";
import { CombatModal } from "./CombatModal";
import { InventoryModal } from "./InventoryModal";
import { SaveLoadModal } from "./SaveLoadModal";
import {
  Sparkles,
  Maximize2,
  Minimize2,
  Users,
  Package,
  Save,
  RotateCcw,
  Heart,
  Zap,
  Coins,
  Shield,
  Layers
} from "lucide-react";

interface TileAdventureBlockProps {
  block: CurriculumBlock;
  isTeacherMode?: boolean;
  onUpdateBlock?: (updatedBlock: CurriculumBlock) => void;
}

export const TileAdventureBlock: React.FC<TileAdventureBlockProps> = ({
  block,
  isTeacherMode = false
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const {
    levels,
    currentLevel,
    currentLevelIndex,
    setCurrentLevelIndex,
    character,
    lobby,
    setLobby,
    activeChest,
    setActiveChest,
    activeMonster,
    setActiveMonster,
    activeNpcMessage,
    setActiveNpcMessage,
    isLobbyModalOpen,
    setIsLobbyModalOpen,
    isInventoryModalOpen,
    setIsInventoryModalOpen,
    isSaveLoadModalOpen,
    setIsSaveLoadModalOpen,
    isCharacterCreateOpen,
    setIsCharacterCreateOpen,
    gameNotification,
    exploredTiles,
    movePlayer,
    createCharacter,
    handleChestSolved,
    handleMonsterDefeated,
    handleItemAction,
    sendTeamPing,
    getSaveSlots,
    saveToSlot,
    loadFromSlot
  } = useTileGameEngine();

  const currentLevelExplored = exploredTiles[currentLevelIndex] || new Set<string>();

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 transition-all ${
        isFullscreen
          ? "fixed inset-0 z-[100000] rounded-none border-none p-4 bg-slate-950 flex flex-col justify-between overflow-y-auto"
          : "shadow-2xl"
      }`}
    >
      {/* Widget Header Bar */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 p-4 border-b border-indigo-700/40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-600 to-purple-600 border border-pink-400 flex items-center justify-center text-xl shadow-lg shadow-pink-600/30">
            👩‍💻
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white tracking-tight">
                {block.title || "CS Pioneer Quest: Collaborative 2D Dungeon"}
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-400/30 font-bold">
                KS4 / GCSE CS
              </span>
            </div>
            <p className="text-xs text-indigo-200">
              {currentLevel.title} • {currentLevel.curriculumTheme}
            </p>
          </div>
        </div>

        {/* Top Actions */}
        <div className="flex items-center gap-2">
          {/* Level Switcher for Teachers / Quick Testing */}
          {isTeacherMode && (
            <div className="hidden md:flex items-center gap-1 bg-slate-900/80 px-2 py-1 rounded-lg border border-slate-800 text-xs text-slate-300">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={currentLevelIndex}
                onChange={(e) => setCurrentLevelIndex(Number(e.target.value))}
                className="bg-transparent text-xs text-indigo-300 font-bold focus:outline-none cursor-pointer"
              >
                {levels.map((lvl, i) => (
                  <option key={i} value={i} className="bg-slate-900 text-white">
                    Level {i + 1}: {lvl.pioneerPatron}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors"
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Game Arena Container */}
      <div className="p-4 space-y-4 max-w-5xl mx-auto w-full">
        {/* HUD Top Bar */}
        {character && (
          <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-lg">
            {/* Player Info */}
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 border-2 border-white flex items-center justify-center text-lg shadow-md">
                {character.avatar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{character.name}</span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-400/30 px-1.5 py-0.2 rounded font-mono">
                    Lv.{character.level}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 block">{character.className}</span>
              </div>
            </div>

            {/* HP / MP / Coins HUD */}
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                <span className="text-rose-300 font-bold">
                  {character.hp}/{character.maxHp}
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-amber-300 font-bold">
                  {character.mp}/{character.maxMp}
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                <Coins className="w-3.5 h-3.5 text-yellow-400" />
                <span className="text-yellow-400 font-bold">{character.coins}</span>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsInventoryModalOpen(true)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-all shadow"
              >
                <Package className="w-3.5 h-3.5 text-amber-400" />
                <span>Inventory (I)</span>
              </button>

              <button
                onClick={() => setIsLobbyModalOpen(true)}
                className="px-3 py-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow shadow-indigo-600/30"
              >
                <Users className="w-3.5 h-3.5 text-indigo-200" />
                <span>Squad ({lobby?.members.length || 1}/4)</span>
              </button>

              <button
                onClick={() => setIsSaveLoadModalOpen(true)}
                className="px-3 py-1.5 bg-blue-600/90 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save/Load</span>
              </button>
            </div>
          </div>
        )}

        {/* In-game Notification Banner */}
        {gameNotification && (
          <div className="bg-gradient-to-r from-amber-900/90 via-slate-900 to-indigo-900/90 border border-amber-500/50 p-2.5 rounded-xl text-center text-xs font-semibold text-amber-200 shadow-lg animate-fadeIn">
            {gameNotification}
          </div>
        )}

        {/* 2D Tile Map View */}
        <TileMapView
          level={currentLevel}
          character={character}
          teammates={lobby?.members}
          exploredTiles={currentLevelExplored}
          onMove={movePlayer}
          onPing={sendTeamPing}
        />

        {/* Patron Biography & Level Information Footer */}
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex items-start gap-3 text-xs text-slate-300">
          <span className="text-2xl">{currentLevel.patronAvatar}</span>
          <div className="space-y-0.5">
            <div className="font-bold text-white flex items-center gap-2">
              <span>{currentLevel.pioneerPatron}</span>
              <span className="text-[10px] text-pink-400">({currentLevel.curriculumTheme})</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              {currentLevel.patronBio}
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CharacterCreationModal
        isOpen={isCharacterCreateOpen}
        onCreate={createCharacter}
      />

      <TeamLobbyModal
        isOpen={isLobbyModalOpen}
        onClose={() => setIsLobbyModalOpen(false)}
        character={character}
        lobby={lobby}
        onUpdateLobby={setLobby}
        onSendPing={sendTeamPing}
      />

      {activeChest && (
        <QuizChestModal
          isOpen={!!activeChest}
          onClose={() => setActiveChest(null)}
          chestId={activeChest.id}
          question={activeChest.question}
          reward={activeChest.reward}
          onSolved={handleChestSolved}
        />
      )}

      {activeMonster && character && (
        <CombatModal
          isOpen={!!activeMonster}
          onClose={() => setActiveMonster(null)}
          monster={activeMonster}
          character={character}
          onVictory={handleMonsterDefeated}
        />
      )}

      {character && (
        <InventoryModal
          isOpen={isInventoryModalOpen}
          onClose={() => setIsInventoryModalOpen(false)}
          character={character}
          onItemAction={handleItemAction}
        />
      )}

      <SaveLoadModal
        isOpen={isSaveLoadModalOpen}
        onClose={() => setIsSaveLoadModalOpen(false)}
        character={character}
        saveSlots={getSaveSlots()}
        onSaveToSlot={saveToSlot}
        onLoadFromSlot={loadFromSlot}
      />

      {/* NPC Message Dialog */}
      {activeNpcMessage && (
        <div className="fixed inset-0 z-[100005] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/60 w-full max-w-md rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{activeNpcMessage.avatar}</span>
              <div>
                <h4 className="text-sm font-bold text-white">{activeNpcMessage.name}</h4>
                <span className="text-xs text-cyan-300">Pioneer Mentor</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-950 p-3 rounded-xl border border-slate-800">
              "{activeNpcMessage.message}"
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setActiveNpcMessage(null)}
                className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold"
              >
                Thank you, Mentor!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
