// Split out of useTileGameEngine.ts (copied from CompshawV7) to keep files under 500 lines.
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
import type { TileGameEngineState1State } from './useTileGameEngineState1';
import { STORAGE_KEY_SAVES } from './useTileGameEngine';

export function useTileGameEngineState2(prev: TileGameEngineState1State) {
  const { setLevels, currentLevelIndex, setCurrentLevelIndex, character, setCharacter, lobby, setLobby, setActiveChest, setActiveMonster, setIsLobbyModalOpen, setIsInventoryModalOpen, setIsSaveLoadModalOpen, currentLevel, showNotification, addExperience, movePlayer } = prev;
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          e.preventDefault();
          movePlayer(0, -1);
          break;
        case "ArrowDown":
        case "s":
        case "S":
          e.preventDefault();
          movePlayer(0, 1);
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          e.preventDefault();
          movePlayer(-1, 0);
          break;
        case "ArrowRight":
        case "d":
        case "D":
          e.preventDefault();
          movePlayer(1, 0);
          break;
        case "i":
        case "I":
          e.preventDefault();
          setIsInventoryModalOpen((v) => !v);
          break;
        case "m":
        case "M":
        case "t":
        case "T":
          e.preventDefault();
          setIsLobbyModalOpen((v) => !v);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [movePlayer]);

  // Quiz chest answer handler
  const handleChestSolved = useCallback((chestId: string, reward: AdventureItem, xpReward: number, coinReward: number) => {
    // 1. Mark chest opened on level tiles
    setLevels((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const lvl = next[currentLevelIndex];
      for (let r = 0; r < lvl.height; r++) {
        for (let c = 0; c < lvl.width; c++) {
          if (lvl.tiles[r][c].id === chestId) {
            lvl.tiles[r][c].type = "chest_open";
            lvl.tiles[r][c].isWalkable = true;
          }
        }
      }
      const cDef = lvl.chests.find((c: any) => c.id === chestId);
      if (cDef) cDef.isOpened = true;
      return next;
    });

    // 2. Add loot to inventory & award rewards
    setCharacter((prev) => {
      if (!prev) return null;
      const updatedInv = [...prev.inventory, reward];
      return {
        ...prev,
        coins: prev.coins + coinReward,
        inventory: updatedInv,
        openedChestIds: [...prev.openedChestIds, chestId]
      };
    });

    addExperience(xpReward);
    playChestOpenSound();
    setActiveChest(null);
    showNotification(`🎁 Unlocked ${reward.name}! +${xpReward} XP, +${coinReward} Coins!`);
  }, [currentLevelIndex, addExperience, showNotification]);

  // Monster defeated handler
  const handleMonsterDefeated = useCallback((monster: MonsterEntity) => {
    // Remove monster from map
    setLevels((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const lvl = next[currentLevelIndex];
      for (let r = 0; r < lvl.height; r++) {
        for (let c = 0; c < lvl.width; c++) {
          if (lvl.tiles[r][c].monsterId === monster.id) {
            lvl.tiles[r][c] = { type: "floor", isWalkable: true };
          }
        }
      }
      return next;
    });

    // Award XP, coins & drops
    setCharacter((prev) => {
      if (!prev) return null;
      let newInv = [...prev.inventory];
      if (monster.itemDrop) {
        newInv.push(monster.itemDrop);
      }
      return {
        ...prev,
        coins: prev.coins + monster.coinReward,
        inventory: newInv,
        defeatedMonsterIds: [...prev.defeatedMonsterIds, monster.id]
      };
    });

    addExperience(monster.xpReward);
    setActiveMonster(null);
    showNotification(`⚔️ Defeated ${monster.name}! Gained ${monster.xpReward} XP and ${monster.coinReward} coins!`);
  }, [currentLevelIndex, addExperience, showNotification]);

  // Equip / Use Item
  const handleItemAction = useCallback((item: AdventureItem) => {
    setCharacter((prev) => {
      if (!prev) return null;

      if (item.type === "potion") {
        // Consume potion
        const healHp = item.healAmount || 0;
        const healMp = item.manaAmount || 0;
        const newHp = Math.min(prev.maxHp, prev.hp + healHp);
        const newMp = Math.min(prev.maxMp, prev.mp + healMp);
        const newInv = prev.inventory.filter((i) => i !== item);

        showNotification(`🧪 Consumed ${item.name}! Restored ${healHp} HP and ${healMp} MP.`);
        return {
          ...prev,
          hp: newHp,
          mp: newMp,
          inventory: newInv
        };
      }

      if (item.type === "weapon" || item.type === "armor" || item.type === "accessory") {
        const slotKey = item.type as "weapon" | "armor" | "accessory";
        const isCurrentlyEquipped = prev.equipped[slotKey]?.id === item.id;

        if (isCurrentlyEquipped) {
          // Unequip
          showNotification(`Unequipped ${item.name}.`);
          return {
            ...prev,
            equipped: {
              ...prev.equipped,
              [slotKey]: null
            }
          };
        } else {
          // Equip
          showNotification(`Equipped ${item.name}!`);
          return {
            ...prev,
            equipped: {
              ...prev.equipped,
              [slotKey]: item
            }
          };
        }
      }

      return prev;
    });
  }, [showNotification]);

  // Team Ping
  const sendTeamPing = useCallback((text: string) => {
    if (!character) return;
    const pingObj = {
      x: character.position.x,
      y: character.position.y,
      text,
      timestamp: Date.now()
    };

    setLobby((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        members: prev.members.map((m) =>
          m.id === character.id ? { ...m, lastPing: pingObj } : m
        )
      };
    });

    playPingSound();
    showNotification(`📍 Team Ping sent: "${text}"`);
  }, [character, showNotification]);

  // Save Slots
  const getSaveSlots = useCallback((): TileSaveSlot[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY_SAVES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }, []);

  const saveToSlot = useCallback((slotNumber: number) => {
    if (!character) return;
    const existing = getSaveSlots();
    const newSlot: TileSaveSlot = {
      slotNumber,
      saveTimestamp: new Date().toLocaleString("en-GB"),
      character,
      teamMembers: lobby?.members,
      currentLevelIndex,
      levelTitle: currentLevel.title
    };

    const filtered = existing.filter((s) => s.slotNumber !== slotNumber);
    filtered.push(newSlot);
    filtered.sort((a, b) => a.slotNumber - b.slotNumber);
    localStorage.setItem(STORAGE_KEY_SAVES, JSON.stringify(filtered));
    showNotification(`💾 Saved progress to Slot ${slotNumber}!`);
  }, [character, lobby, currentLevelIndex, currentLevel.title, getSaveSlots, showNotification]);

  const loadFromSlot = useCallback((slotNumber: number) => {
    const existing = getSaveSlots();
    const slot = existing.find((s) => s.slotNumber === slotNumber);
    if (!slot) {
      showNotification(`⚠️ Slot ${slotNumber} is empty.`);
      return;
    }

    setCharacter(slot.character);
    setCurrentLevelIndex(slot.currentLevelIndex);
    if (slot.teamMembers && lobby) {
      setLobby((prev) => (prev ? { ...prev, members: slot.teamMembers! } : null));
    }
    setIsSaveLoadModalOpen(false);
    showNotification(`📂 Loaded save from Slot ${slotNumber}! (${slot.levelTitle})`);
  }, [getSaveSlots, lobby, showNotification]);

  return { ...prev, handleChestSolved, handleMonsterDefeated, handleItemAction, sendTeamPing, getSaveSlots, saveToSlot, loadFromSlot };
}

export type TileGameEngineStateState = ReturnType<typeof useTileGameEngineState2>;
