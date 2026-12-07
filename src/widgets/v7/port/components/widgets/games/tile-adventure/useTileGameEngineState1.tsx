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
import { STORAGE_KEY_CHAR, STORAGE_KEY_LOBBY } from './useTileGameEngine';

export function useTileGameEngineState1(initialLevelIndex = 0) {
  // 1. Levels State
  const [levels, setLevels] = useState<DungeonLevel[]>(() => {
    return JSON.parse(JSON.stringify(DUNGEON_LEVELS));
  });

  const [currentLevelIndex, setCurrentLevelIndex] = useState<number>(initialLevelIndex);

  // 2. Character State
  const [character, setCharacter] = useState<CharacterProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CHAR);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  // 3. Team Lobby State
  const [lobby, setLobby] = useState<TeamLobby | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOBBY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  // 4. Modal Triggers
  const [activeChest, setActiveChest] = useState<{
    id: string;
    question: CsQuizQuestion;
    reward: AdventureItem;
  } | null>(null);

  const [activeMonster, setActiveMonster] = useState<MonsterEntity | null>(null);
  const [activeNpcMessage, setActiveNpcMessage] = useState<{ name: string; avatar: string; message: string } | null>(null);
  const [isLobbyModalOpen, setIsLobbyModalOpen] = useState(false);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const [isSaveLoadModalOpen, setIsSaveLoadModalOpen] = useState(false);
  const [isCharacterCreateOpen, setIsCharacterCreateOpen] = useState(() => !character);
  const [gameNotification, setGameNotification] = useState<string | null>(null);

  // 5. Visited / Explored Tiles for Fog of War
  const [exploredTiles, setExploredTiles] = useState<Record<number, Set<string>>>({});

  // Current Level shortcut
  const currentLevel = useMemo(() => {
    return levels[currentLevelIndex] || levels[0];
  }, [levels, currentLevelIndex]);

  // Persist character
  useEffect(() => {
    if (character) {
      localStorage.setItem(STORAGE_KEY_CHAR, JSON.stringify(character));
    }
  }, [character]);

  // Persist lobby
  useEffect(() => {
    if (lobby) {
      localStorage.setItem(STORAGE_KEY_LOBBY, JSON.stringify(lobby));
    }
  }, [lobby]);

  const showNotification = useCallback((msg: string) => {
    setGameNotification(msg);
    setTimeout(() => {
      setGameNotification((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  // Reveal fog of war around player
  const revealVision = useCallback((x: number, y: number, lvlIdx: number, radius = 4) => {
    setExploredTiles((prev) => {
      const currentSet = new Set(prev[lvlIdx] || []);
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy <= radius * radius + 1) {
            currentSet.add(`${x + dx},${y + dy}`);
          }
        }
      }
      return { ...prev, [lvlIdx]: currentSet };
    });
  }, []);

  // Update vision on spawn or level change
  useEffect(() => {
    if (character) {
      revealVision(character.position.x, character.position.y, currentLevelIndex);
    }
  }, [character?.position.x, character?.position.y, currentLevelIndex, revealVision]);

  // Create Character
  const createCharacter = useCallback((name: string, classTemplate: CharacterClass, studentId?: string) => {
    const startPos = currentLevel.startPosition;
    const starterWeapon = CS_LOOT_ITEMS.find((i) => i.name === classTemplate.startingWeapon) || CS_LOOT_ITEMS[0];
    const starterPotion = CS_LOOT_ITEMS[4]; // syntax potion

    const newChar: CharacterProfile = {
      id: "char_" + Date.now(),
      name: name.trim() || "Pioneer",
      studentId: studentId || "student_guest",
      classId: classTemplate.id,
      className: classTemplate.name,
      pioneerMentor: classTemplate.pioneerMentor,
      avatar: classTemplate.avatar,
      level: 1,
      xp: 0,
      xpToNextLevel: 100,
      hp: classTemplate.baseHp,
      maxHp: classTemplate.baseHp,
      mp: classTemplate.baseMp,
      maxMp: classTemplate.baseMp,
      coins: 25,
      stats: { ...classTemplate.stats },
      equipped: {
        weapon: { ...starterWeapon, isEquipped: true },
        armor: null,
        accessory: null
      },
      inventory: [{ ...starterPotion, isEquipped: false }],
      inventoryCapacity: 16,
      position: { ...startPos },
      currentLevelIndex: 0,
      solvedPuzzleIds: [],
      openedChestIds: [],
      defeatedMonsterIds: []
    };

    setCharacter(newChar);
    setIsCharacterCreateOpen(false);
    showNotification(`Welcome, ${newChar.name}! You are guided by ${classTemplate.pioneerMentor}.`);
  }, [currentLevel, showNotification]);

  // Level up helper
  const addExperience = useCallback((xpGain: number) => {
    setCharacter((prev) => {
      if (!prev) return null;
      let newXp = prev.xp + xpGain;
      let newLevel = prev.level;
      let newXpReq = prev.xpToNextLevel;
      let newMaxHp = prev.maxHp;
      let newMaxMp = prev.maxMp;
      let newStats = { ...prev.stats };
      let leveledUp = false;

      while (newXp >= newXpReq) {
        newXp -= newXpReq;
        newLevel += 1;
        newXpReq = Math.floor(newXpReq * 1.5);
        newMaxHp += 20;
        newMaxMp += 15;
        newStats.logic += 3;
        newStats.defense += 2;
        newStats.speed += 2;
        newStats.hacking += 2;
        leveledUp = true;
      }

      if (leveledUp) {
        playLevelUpSound();
        showNotification(`🎉 LEVEL UP! You reached Level ${newLevel}! Stats and HP replenished!`);
      }

      return {
        ...prev,
        level: newLevel,
        xp: newXp,
        xpToNextLevel: newXpReq,
        maxHp: newMaxHp,
        hp: leveledUp ? newMaxHp : prev.hp,
        maxMp: newMaxMp,
        mp: leveledUp ? newMaxMp : prev.mp,
        stats: newStats
      };
    });
  }, [showNotification]);

  // Check puzzles on tile change
  const checkPuzzleSolved = useCallback((lvlIdx: number, newLevels: DungeonLevel[]) => {
    const lvl = newLevels[lvlIdx];
    if (!lvl) return;

    for (const puzzle of lvl.puzzles) {
      if (puzzle.isSolved) continue;

      if (puzzle.type === "binary_switch_array") {
        const target = puzzle.solutionTarget;
        let allMatch = true;
        for (const [switchId, reqVal] of Object.entries(target)) {
          // find tile with switchId
          let foundVal = -1;
          for (let r = 0; r < lvl.height; r++) {
            for (let c = 0; c < lvl.width; c++) {
              if (lvl.tiles[r][c].id === switchId) {
                foundVal = lvl.tiles[r][c].binaryValue ?? 0;
              }
            }
          }
          if (foundVal !== reqVal) {
            allMatch = false;
            break;
          }
        }

        if (allMatch) {
          puzzle.isSolved = true;
          // open door
          const { x, y } = puzzle.targetDoorPosition;
          if (lvl.tiles[y]?.[x]) {
            lvl.tiles[y][x] = {
              ...lvl.tiles[y][x],
              type: "door_open",
              isWalkable: true,
              label: "Unlocked Logic Gateway"
            };
          }
          showNotification(`🔓 Puzzle Solved: "${puzzle.title}"! The gate is unlocked!`);
        }
      } else if (puzzle.type === "dual_pressure_plate") {
        // Solved when stepped on
        puzzle.isSolved = true;
        const { x, y } = puzzle.targetDoorPosition;
        if (lvl.tiles[y]?.[x]) {
          lvl.tiles[y][x] = {
            ...lvl.tiles[y][x],
            type: "door_open",
            isWalkable: true,
            label: "De-compiled Gateway"
          };
        }
        showNotification(`🔓 Synchronisation Puzzle Solved: "${puzzle.title}"!`);
      }
    }
  }, [showNotification]);

  // Movement handler
  const movePlayer = useCallback((dx: number, dy: number) => {
    if (!character || activeChest || activeMonster || isLobbyModalOpen || isInventoryModalOpen || isSaveLoadModalOpen) {
      return;
    }

    const currentX = character.position.x;
    const currentY = character.position.y;
    const targetX = currentX + dx;
    const targetY = currentY + dy;

    // Bounds check
    if (targetX < 0 || targetX >= currentLevel.width || targetY < 0 || targetY >= currentLevel.height) {
      return;
    }

    const targetTile = currentLevel.tiles[targetY][targetX];

    // Interaction checks:
    // 1. Wall or locked door
    if (targetTile.type === "wall") {
      return;
    }
    if (targetTile.type === "door_locked") {
      showNotification(`🔒 Door Locked: ${targetTile.label || "Solve the chamber puzzle to unlock!"}`);
      return;
    }

    // 2. Chest interaction
    if (targetTile.type === "chest") {
      const chestDef = currentLevel.chests.find((c) => c.position.x === targetX && c.position.y === targetY);
      if (chestDef && !chestDef.isOpened) {
        const question = CS_GIRLS_QUIZ_BANK.find((q) => q.id === chestDef.quizQuestionId) || CS_GIRLS_QUIZ_BANK[0];
        setActiveChest({
          id: chestDef.id,
          question,
          reward: chestDef.itemReward
        });
        return;
      }
    }

    // 3. Monster interaction
    if (targetTile.type === "monster" && targetTile.monsterId) {
      const monsterDef = currentLevel.monsters.find((m) => m.id === targetTile.monsterId);
      if (monsterDef) {
        setActiveMonster(monsterDef);
        return;
      }
    }

    // 4. NPC interaction
    if (targetTile.type === "npc_mentor") {
      setActiveNpcMessage({
        name: targetTile.label || "Pioneer Mentor",
        avatar: "👩‍💻",
        message: targetTile.description || "Keep going, young computer scientist! The digital realm needs your logic!"
      });
      return;
    }

    // 5. Binary switch toggle
    if (targetTile.type === "binary_switch") {
      const nextVal = targetTile.binaryValue === 1 ? 0 : 1;
      playSwitchToggleSound(nextVal);
      setLevels((prev) => {
        const next = JSON.parse(JSON.stringify(prev));
        const tile = next[currentLevelIndex].tiles[targetY][targetX];
        tile.binaryValue = nextVal;
        checkPuzzleSolved(currentLevelIndex, next);
        return next;
      });
      showNotification(`⚡ Binary Switch toggled to: ${nextVal}`);
    }

    // 6. Pressure plate
    if (targetTile.type === "pressure_plate") {
      setLevels((prev) => {
        const next = JSON.parse(JSON.stringify(prev));
        checkPuzzleSolved(currentLevelIndex, next);
        return next;
      });
      showNotification(`🔘 Stepped on Pressure Plate: ${targetTile.label}`);
    }

    // 7. Next level portal
    if (targetTile.type === "portal_next") {
      if (currentLevelIndex + 1 < levels.length) {
        const nextIdx = currentLevelIndex + 1;
        setCurrentLevelIndex(nextIdx);
        const nextStart = levels[nextIdx].startPosition;
        setCharacter((prev) => prev ? { ...prev, position: { ...nextStart }, currentLevelIndex: nextIdx } : null);
        showNotification(`🌟 Teleported to: ${levels[nextIdx].title}!`);
        return;
      } else {
        showNotification(`🏆 VICTORY! You have completed all dungeon levels and mastered the CS Pioneer Realm!`);
        return;
      }
    }

    // Execute standard movement
    setCharacter((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        position: { x: targetX, y: targetY }
      };
    });

    // Sync lobby position if in a team
    if (lobby && character) {
      setLobby((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          members: prev.members.map((m) =>
            m.id === character.id ? { ...m, position: { x: targetX, y: targetY } } : m
          )
        };
      });
    }
  }, [
    character,
    activeChest,
    activeMonster,
    isLobbyModalOpen,
    isInventoryModalOpen,
    isSaveLoadModalOpen,
    currentLevel,
    currentLevelIndex,
    levels,
    lobby,
    checkPuzzleSolved,
    showNotification
  ]);

  // Keyboard navigation
  return { initialLevelIndex, levels, setLevels, currentLevelIndex, setCurrentLevelIndex, character, setCharacter, lobby, setLobby, activeChest, setActiveChest, activeMonster, setActiveMonster, activeNpcMessage, setActiveNpcMessage, isLobbyModalOpen, setIsLobbyModalOpen, isInventoryModalOpen, setIsInventoryModalOpen, isSaveLoadModalOpen, setIsSaveLoadModalOpen, isCharacterCreateOpen, setIsCharacterCreateOpen, gameNotification, setGameNotification, exploredTiles, setExploredTiles, currentLevel, showNotification, revealVision, createCharacter, addExperience, checkPuzzleSolved, movePlayer };
}

export type TileGameEngineState1State = ReturnType<typeof useTileGameEngineState1>;
