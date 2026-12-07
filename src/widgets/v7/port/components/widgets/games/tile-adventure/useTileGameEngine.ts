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

const STORAGE_KEY_CHAR = "compshaw_cs_girls_tile_char_v1";
const STORAGE_KEY_LOBBY = "compshaw_cs_girls_tile_lobby_v1";
const STORAGE_KEY_SAVES = "compshaw_cs_girls_tile_saves_v1";

export function useTileGameEngine(initialLevelIndex = 0) {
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
