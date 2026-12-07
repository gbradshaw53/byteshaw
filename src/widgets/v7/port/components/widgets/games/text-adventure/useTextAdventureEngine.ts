/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  TextAdventureData,
  CharacterProfile,
  StoryLogEntry,
  SaveSlot,
  AdventureItem,
  QuestChapter
} from './types';
import { createInitialCharacter, DEFAULT_ADVENTURE_DATA } from './defaultAdventureStory';
import { resolveLocationImageUrl } from './locationImageHelper';
import { apiFetch } from '../../../../utils/api';
import { appAlert } from '../../../../utils/appDialog';

interface UseTextAdventureEngineProps {
  blockId: string;
  adventureData?: TextAdventureData;
  onStudentScoreChange?: (points: number) => void;
}

export function useTextAdventureEngine({
  blockId,
  adventureData = DEFAULT_ADVENTURE_DATA,
  onStudentScoreChange
}: UseTextAdventureEngineProps) {
  const storageKey = `cs_text_adventure_${blockId}`;
  const saveSlotsKey = `cs_text_adventure_saves_${blockId}`;

  const [character, setCharacter] = useState<CharacterProfile | null>(null);
  const [storyLog, setStoryLog] = useState<StoryLogEntry[]>([]);
  const [currentChapterId, setCurrentChapterId] = useState<string>(adventureData.currentChapterId || 'chapter-1');
  const [saveSlots, setSaveSlots] = useState<SaveSlot[]>([]);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [locationName, setLocationName] = useState<string>('Mainframe Perimeter Gateway');
  const [turnCount, setTurnCount] = useState<number>(0);

  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState<boolean>(false);
  const [isSaveLoadModalOpen, setIsSaveLoadModalOpen] = useState<boolean>(false);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState<boolean>(false);
  const [activeItemModal, setActiveItemModal] = useState<AdventureItem | null>(null);
  const [diceAnimation, setDiceAnimation] = useState<{ skill: string; roll: number; target: number; success: boolean } | null>(null);

  // Load saved state or save slots from localStorage on initial mount
  useEffect(() => {
    try {
      // Load save slots
      const rawSlots = localStorage.getItem(saveSlotsKey);
      if (rawSlots) {
        setSaveSlots(JSON.parse(rawSlots));
      }

      // Load active game session
      const rawActive = localStorage.getItem(storageKey);
      if (rawActive) {
        const parsed = JSON.parse(rawActive);
        if (parsed.character) setCharacter(parsed.character);
        if (parsed.storyLog) setStoryLog(parsed.storyLog);
        if (parsed.currentChapterId) setCurrentChapterId(parsed.currentChapterId);
        if (parsed.locationName) setLocationName(parsed.locationName);
        if (parsed.turnCount) setTurnCount(parsed.turnCount);
      }
      // No saved game: the widget shows its own "Embark on Quest • Create
      // Character" button. It used to pop the full-screen character
      // creation window open on mount instead - so anyone without a save
      // (every teacher, every new device) got it over the page each time a
      // page containing this game loaded, even with the game off-screen.
    } catch (e) {
      console.warn('[Text Adventure] Failed to parse saved game data:', e);
    }
  }, [storageKey, saveSlotsKey]);

  // Auto-save active state whenever character or storyLog updates
  const saveActiveState = useCallback((
    charToSave: CharacterProfile | null,
    logToSave: StoryLogEntry[],
    chapId: string,
    loc: string,
    turns: number
  ) => {
    if (!charToSave) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        character: charToSave,
        storyLog: logToSave,
        currentChapterId: chapId,
        locationName: loc,
        turnCount: turns,
        lastSaved: new Date().toISOString()
      }));
    } catch (e) {
      console.warn('[Text Adventure] Failed to auto-save:', e);
    }
  }, [storageKey]);

  // Character Creation
  const handleCreateCharacter = useCallback((name: string, classIndex: number) => {
    const newChar = createInitialCharacter(name, classIndex);
    const initialChapter = adventureData.chapters.find(c => c.id === currentChapterId) || adventureData.chapters[0];

    const initialLocation = `${initialChapter.title} - Gateway Sub-Sector`;
    const initialImage = resolveLocationImageUrl(initialLocation, adventureData.theme);

    const introEntry: StoryLogEntry = {
      id: `entry-${Date.now()}`,
      timestamp: Date.now(),
      speaker: 'narrator',
      speakerName: 'System Core',
      text: `Welcome to the Mainframe, **${newChar.name} the ${newChar.className}**!\n\nYou materialize in front of the towering **${initialChapter.title}**. Holographic code streams cascade down massive obsidian server towers. Your mission for **Week ${initialChapter.weekNumber}**: ${initialChapter.description}\n\nPrepare your subroutines, check your tactical gear, and choose your path forward!`,
      locationName: initialLocation,
      imageUrl: initialImage,
      choices: [
        'Examine the flashing XOR logic gate on the main security door',
        'Scan the perimeter for rogue patrol drones using your tactical gear',
        'Open your inventory and review your starting items and weapons',
        'Hack the nearby auxiliary data conduit to gather intelligence'
      ],
      xpGained: 10
    };

    setCharacter(newChar);
    setStoryLog([introEntry]);
    setLocationName(initialLocation);
    setTurnCount(1);
    setIsCharacterModalOpen(false);

    saveActiveState(newChar, [introEntry], initialChapter.id, initialLocation, 1);
    if (onStudentScoreChange) onStudentScoreChange(10);
  }, [adventureData.chapters, adventureData.theme, currentChapterId, onStudentScoreChange, saveActiveState]);

  // Main Player Action Sender (Calls AI with Local Fallback)
  const handleSendAction = useCallback(async (actionText: string) => {
    if (!actionText.trim() || !character || isLoadingAi) return;

    const trimmedAction = actionText.trim();
    setIsLoadingAi(true);

    // 1. Add player action log entry
    const playerEntry: StoryLogEntry = {
      id: `player-${Date.now()}`,
      timestamp: Date.now(),
      speaker: 'player',
      speakerName: character.name,
      text: trimmedAction
    };

    const updatedLogWithPlayer = [...storyLog, playerEntry];
    setStoryLog(updatedLogWithPlayer);

    const activeChapter = adventureData.chapters.find(c => c.id === currentChapterId) || adventureData.chapters[0];

    try {
      const response = await apiFetch('/api/ai/text-adventure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: trimmedAction,
          character,
          currentChapter: activeChapter,
          storyHistory: updatedLogWithPlayer.slice(-5).map(l => ({ speaker: l.speaker, text: l.text })),
          theme: adventureData.theme,
          settingDescription: adventureData.settingDescription,
          difficulty: adventureData.difficulty
        })
      });

      const data = await response.json();

      let newHp = character.hp + (data.hpChange || 0);
      newHp = Math.max(0, Math.min(character.maxHp, newHp));

      let newMp = character.mp + (data.mpChange || 0);
      newMp = Math.max(0, Math.min(character.maxMp, newMp));

      let newXp = character.xp + (data.xpGained || 0);
      let newLevel = character.level;
      let newMaxHp = character.maxHp;
      let newMaxMp = character.maxMp;
      let newXpToNext = character.xpToNextLevel;

      // Level up check
      if (newXp >= newXpToNext) {
        newLevel += 1;
        newXp -= newXpToNext;
        newXpToNext = Math.round(newXpToNext * 1.5);
        newMaxHp += 20;
        newMaxMp += 15;
        newHp = newMaxHp; // Fully heal on level up
        newMp = newMaxMp;
        if (onStudentScoreChange) onStudentScoreChange(50);
      } else if (data.xpGained && onStudentScoreChange) {
        onStudentScoreChange(Math.round(data.xpGained / 2));
      }

      // Loot addition
      let updatedInventory = [...character.inventory];
      if (data.loot && Array.isArray(data.loot)) {
        data.loot.forEach((item: AdventureItem) => {
          if (updatedInventory.length < character.inventoryCapacity) {
            updatedInventory.push(item);
          }
        });
      }

      const updatedChar: CharacterProfile = {
        ...character,
        level: newLevel,
        hp: newHp,
        maxHp: newMaxHp,
        mp: newMp,
        maxMp: newMaxMp,
        xp: newXp,
        xpToNextLevel: newXpToNext,
        coins: character.coins + (data.coinsChange || 0),
        inventory: updatedInventory
      };

      if (data.diceRoll) {
        setDiceAnimation(data.diceRoll);
        setTimeout(() => setDiceAnimation(null), 3000);
      }

      const resolvedLoc = data.locationName || locationName;
      const resolvedPic = resolveLocationImageUrl(resolvedLoc, adventureData.theme, data.imageUrl);

      const aiEntry: StoryLogEntry = {
        id: `ai-${Date.now()}`,
        timestamp: Date.now(),
        speaker: data.speaker || 'narrator',
        speakerName: data.speakerName || (data.speaker === 'npc' ? 'Cyber Node' : 'Narrator'),
        text: data.narrative || 'You advance through the mainframe corridors.',
        choices: data.choices || [
          'Scan the next chamber for threats',
          'Access the local terminal console',
          'Take a moment to restore your circuits'
        ],
        locationName: resolvedLoc,
        imageUrl: resolvedPic,
        hpChange: data.hpChange,
        mpChange: data.mpChange,
        xpGained: data.xpGained,
        coinsChange: data.coinsChange,
        loot: data.loot || undefined,
        diceRoll: data.diceRoll || undefined
      };

      const finalLog = [...updatedLogWithPlayer, aiEntry];
      const newTurns = turnCount + 1;

      setCharacter(updatedChar);
      setStoryLog(finalLog);
      if (data.locationName) setLocationName(data.locationName);
      setTurnCount(newTurns);

      saveActiveState(updatedChar, finalLog, currentChapterId, resolvedLoc, newTurns);
    } catch (err) {
      console.error('[Text Adventure] Error communicating with AI server:', err);
    } finally {
      setIsLoadingAi(false);
    }
  }, [adventureData.chapters, adventureData.difficulty, adventureData.settingDescription, adventureData.theme, character, currentChapterId, isLoadingAi, locationName, onStudentScoreChange, saveActiveState, storyLog, turnCount]);

  // Inventory: Use Consumable Item
  const handleUseItem = useCallback((item: AdventureItem) => {
    if (!character) return;
    let newHp = character.hp;
    let newMp = character.mp;

    if (item.statsBonus?.hp) {
      newHp = Math.min(character.maxHp, newHp + item.statsBonus.hp);
    }
    if (item.statsBonus?.mp) {
      newMp = Math.min(character.maxMp, newMp + item.statsBonus.mp);
    }

    let updatedInventory: AdventureItem[];
    if (item.quantity && item.quantity > 1) {
      updatedInventory = character.inventory.map(i => i.id === item.id ? { ...i, quantity: i.quantity! - 1 } : i);
    } else {
      updatedInventory = character.inventory.filter(i => i.id !== item.id);
    }

    const updatedChar: CharacterProfile = {
      ...character,
      hp: newHp,
      mp: newMp,
      inventory: updatedInventory
    };

    const useLog: StoryLogEntry = {
      id: `use-${Date.now()}`,
      timestamp: Date.now(),
      speaker: 'system',
      speakerName: 'Inventory',
      text: `Used **${item.name}**. Restored ${item.statsBonus?.hp ? `+${item.statsBonus.hp} HP ` : ''}${item.statsBonus?.mp ? `+${item.statsBonus.mp} MP` : ''}.`,
      hpChange: item.statsBonus?.hp,
      mpChange: item.statsBonus?.mp
    };

    const newLog = [...storyLog, useLog];
    setCharacter(updatedChar);
    setStoryLog(newLog);
    setActiveItemModal(null);
    saveActiveState(updatedChar, newLog, currentChapterId, locationName, turnCount);
  }, [character, currentChapterId, locationName, saveActiveState, storyLog, turnCount]);

  // Inventory: Equip Item
  const handleEquipItem = useCallback((item: AdventureItem) => {
    if (!character) return;
    const slot = item.type === 'weapon' ? 'mainHand' : item.type === 'armor' ? 'armor' : 'accessory';
    const currentEquipped = character.equipped[slot];

    let newInventory = character.inventory.filter(i => i.id !== item.id);
    if (currentEquipped) {
      newInventory.push({ ...currentEquipped, isEquipped: false });
    }

    const updatedChar: CharacterProfile = {
      ...character,
      equipped: {
        ...character.equipped,
        [slot]: { ...item, isEquipped: true }
      },
      inventory: newInventory
    };

    setCharacter(updatedChar);
    setActiveItemModal(null);
    saveActiveState(updatedChar, storyLog, currentChapterId, locationName, turnCount);
  }, [character, currentChapterId, locationName, saveActiveState, storyLog, turnCount]);

  // Inventory: Unequip Item
  const handleUnequipItem = useCallback((slot: 'mainHand' | 'offHand' | 'armor' | 'accessory') => {
    if (!character) return;
    const item = character.equipped[slot];
    if (!item) return;

    if (character.inventory.length >= character.inventoryCapacity) {
      void appAlert('Inventory is full! Free up space before unequipping.');
      return;
    }

    const updatedChar: CharacterProfile = {
      ...character,
      equipped: {
        ...character.equipped,
        [slot]: null
      },
      inventory: [...character.inventory, { ...item, isEquipped: false }]
    };

    setCharacter(updatedChar);
    saveActiveState(updatedChar, storyLog, currentChapterId, locationName, turnCount);
  }, [character, currentChapterId, locationName, saveActiveState, storyLog, turnCount]);

  // Inventory: Drop Item
  const handleDropItem = useCallback((itemId: string) => {
    if (!character) return;
    const updatedChar: CharacterProfile = {
      ...character,
      inventory: character.inventory.filter(i => i.id !== itemId)
    };
    setCharacter(updatedChar);
    setActiveItemModal(null);
    saveActiveState(updatedChar, storyLog, currentChapterId, locationName, turnCount);
  }, [character, currentChapterId, locationName, saveActiveState, storyLog, turnCount]);

  // Save Slots Management
  const handleSaveGame = useCallback((slotNumber: number, customName?: string) => {
    if (!character) return;
    const activeChapter = adventureData.chapters.find(c => c.id === currentChapterId) || adventureData.chapters[0];
    const newSlot: SaveSlot = {
      id: `slot-${slotNumber}`,
      slotNumber,
      slotName: customName || `Week ${activeChapter.weekNumber} - ${character.name} (Lvl ${character.level})`,
      saveTimestamp: new Date().toLocaleString(),
      character: { ...character },
      storyLog: [...storyLog],
      currentChapterId,
      locationName,
      turnCount,
      weekNumber: activeChapter.weekNumber
    };

    const updatedSlots = saveSlots.filter(s => s.slotNumber !== slotNumber);
    updatedSlots.push(newSlot);
    updatedSlots.sort((a, b) => a.slotNumber - b.slotNumber);

    setSaveSlots(updatedSlots);
    try {
      localStorage.setItem(saveSlotsKey, JSON.stringify(updatedSlots));
    } catch (e) {
      console.warn('[Text Adventure] Failed to save slots:', e);
    }
  }, [adventureData.chapters, character, currentChapterId, locationName, saveSlots, saveSlotsKey, storyLog, turnCount]);

  const handleLoadGame = useCallback((slot: SaveSlot) => {
    setCharacter(slot.character);
    setStoryLog(slot.storyLog);
    setCurrentChapterId(slot.currentChapterId);
    setLocationName(slot.locationName);
    setTurnCount(slot.turnCount);
    setIsSaveLoadModalOpen(false);
    saveActiveState(slot.character, slot.storyLog, slot.currentChapterId, slot.locationName, slot.turnCount);
  }, [saveActiveState]);

  const handleDeleteSave = useCallback((slotNumber: number) => {
    const updatedSlots = saveSlots.filter(s => s.slotNumber !== slotNumber);
    setSaveSlots(updatedSlots);
    try {
      localStorage.setItem(saveSlotsKey, JSON.stringify(updatedSlots));
    } catch (e) {
      console.warn('[Text Adventure] Failed to delete save slot:', e);
    }
  }, [saveSlots, saveSlotsKey]);

  const handleResetAdventure = useCallback(() => {
    localStorage.removeItem(storageKey);
    setCharacter(null);
    setStoryLog([]);
    setTurnCount(0);
    setIsCharacterModalOpen(true);
  }, [storageKey]);

  return {
    character,
    storyLog,
    currentChapterId,
    setCurrentChapterId,
    locationName,
    turnCount,
    isLoadingAi,
    saveSlots,
    isCharacterModalOpen,
    setIsCharacterModalOpen,
    isSaveLoadModalOpen,
    setIsSaveLoadModalOpen,
    isInventoryModalOpen,
    setIsInventoryModalOpen,
    activeItemModal,
    setActiveItemModal,
    diceAnimation,
    handleCreateCharacter,
    handleSendAction,
    handleUseItem,
    handleEquipItem,
    handleUnequipItem,
    handleDropItem,
    handleSaveGame,
    handleLoadGame,
    handleDeleteSave,
    handleResetAdventure
  };
}
