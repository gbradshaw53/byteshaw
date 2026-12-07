/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  CharacterProfile,
  CharacterClass,
  AdventureItem,
  TeamLobby,
  TeamMember,
  DungeonLevel,
  TileMapPosition,
  MonsterEntity,
  CsQuizQuestion,
  TileSaveSlot
} from "./types";
import { PIONEER_CLASSES, CS_LOOT_ITEMS, CS_GIRLS_QUIZ_BANK } from "./csGirlsQuizBank";
import { DUNGEON_LEVELS } from "./tileMapLevels";
import {
  playSwitchToggleSound,
  playChestOpenSound,
  playLevelUpSound,
  playPingSound
} from "./soundEffects";
import { useTileGameEngineState1 } from './useTileGameEngineState1';
import { useTileGameEngineState2 } from './useTileGameEngineState2';

export const STORAGE_KEY_CHAR = "compshaw_cs_girls_tile_char_v1";
export const STORAGE_KEY_LOBBY = "compshaw_cs_girls_tile_lobby_v1";
export const STORAGE_KEY_SAVES = "compshaw_cs_girls_tile_saves_v1";

export function useTileGameEngine(initialLevelIndex = 0) {
  const s1 = useTileGameEngineState1(initialLevelIndex);
  const s = useTileGameEngineState2(s1);
  const { levels, currentLevelIndex, setCurrentLevelIndex, character, setCharacter, lobby, setLobby, activeChest, setActiveChest, activeMonster, setActiveMonster, activeNpcMessage, setActiveNpcMessage, isLobbyModalOpen, setIsLobbyModalOpen, isInventoryModalOpen, setIsInventoryModalOpen, isSaveLoadModalOpen, setIsSaveLoadModalOpen, isCharacterCreateOpen, setIsCharacterCreateOpen, gameNotification, exploredTiles, currentLevel, showNotification, createCharacter, addExperience, movePlayer, handleChestSolved, handleMonsterDefeated, handleItemAction, sendTeamPing, getSaveSlots, saveToSlot, loadFromSlot } = s;
  return {
    levels,
    currentLevel,
    currentLevelIndex,
    setCurrentLevelIndex,
    character,
    setCharacter,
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
    showNotification,
    exploredTiles,
    movePlayer,
    createCharacter,
    addExperience,
    handleChestSolved,
    handleMonsterDefeated,
    handleItemAction,
    sendTeamPing,
    getSaveSlots,
    saveToSlot,
    loadFromSlot
  };
}
