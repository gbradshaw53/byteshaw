/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DungeonLevel, MapTile, MonsterEntity } from "./types";
import { CS_LOOT_ITEMS } from "./csGirlsQuizBank";
import { createGrid } from "./tileMapGridUtils";

// -------------------------------------------------------------------------------------------------
// LEVEL 2: Hopper's Compiler Caverns (28 x 20 Scrolling Labyrinth)
// -------------------------------------------------------------------------------------------------
export function generateLevel2(): DungeonLevel {
  const width = 28;
  const height = 20;
  const tiles = createGrid(width, height);

  // Complex maze with server racks
  for (let y = 3; y < height - 3; y += 3) {
    for (let x = 3; x < width - 3; x++) {
      if ((y / 3) % 2 === 1 && x === width - 5) continue;
      if ((y / 3) % 2 === 0 && x === 5) continue;
      tiles[y][x] = { type: "wall", isWalkable: false };
    }
  }

  // Pressure plates requiring dual activation
  tiles[7][8] = {
    type: "pressure_plate",
    id: "plate_l2_1",
    label: "Source Code Plate",
    isWalkable: true,
    puzzleTargetId: "puzzle_l2_plates"
  };

  tiles[13][20] = {
    type: "pressure_plate",
    id: "plate_l2_2",
    label: "Machine Code Plate",
    isWalkable: true,
    puzzleTargetId: "puzzle_l2_plates"
  };

  // Locked gate at (14, 15)
  tiles[15][14] = {
    type: "door_locked",
    id: "door_level2_compiler",
    label: "High-Level Compiler Gate",
    isWalkable: false,
    requiresKey: "plate_puzzle_2"
  };

  // Chests
  tiles[2][24] = {
    type: "chest",
    id: "chest_l2_1",
    label: "Grace's Moth Vault",
    isWalkable: false,
    chestRewardId: "nanosecond_wand"
  };

  tiles[10][24] = {
    type: "chest",
    id: "chest_l2_2",
    label: "COBOL Record Chest",
    isWalkable: false,
    chestRewardId: "mana_ram_potion"
  };

  // Monsters
  const monsters: MonsterEntity[] = [
    {
      id: "monster_l2_1",
      name: "First Hardware Moth",
      avatar: "🦋",
      title: "Relay 70 Short-Circuiter",
      level: 3,
      hp: 110,
      maxHp: 110,
      attack: 20,
      defense: 12,
      xpReward: 80,
      coinReward: 45,
      itemDrop: CS_LOOT_ITEMS[1],
      description: "The historic moth found stuck in Mark II Relay #70 in 1947 by Grace Hopper's team.",
      csTopic: "Compilers & Hardware Debugging",
      weakness: "Compiler Vanguard",
      attacks: [
        { name: "Relay Jam", damage: 22, description: "Flutters into vacuum tubes causing electrical spikes." },
        { name: "Syntax Mismatch", damage: 15, description: "Scrambles operand datatypes." }
      ]
    },
    {
      id: "monster_l2_2",
      name: "Stack Overflow Golem",
      avatar: "🗿",
      title: "Call-Stack Exhaustion Behemoth",
      level: 4,
      hp: 140,
      maxHp: 140,
      attack: 24,
      defense: 15,
      xpReward: 100,
      coinReward: 60,
      itemDrop: CS_LOOT_ITEMS[5],
      description: "Grown out of control from uncontained recursive function invocations.",
      csTopic: "Call Stacks & Recursion",
      weakness: "Base Case Spell",
      attacks: [
        { name: "Stack Smashing", damage: 28, description: "Overwrites return address pointers." },
        { name: "Memory Thrash", damage: 18, description: "Forces excessive page swapping." }
      ]
    }
  ];

  tiles[7][15] = { type: "monster", monsterId: "monster_l2_1", isWalkable: false };
  tiles[16][8] = { type: "monster", monsterId: "monster_l2_2", isWalkable: false };

  // Exit
  tiles[17][24] = {
    type: "portal_next",
    id: "portal_l2_exit",
    label: "To Apollo Core",
    isWalkable: true
  };

  return {
    levelIndex: 1,
    title: "Level 2: Hopper's Compiler Caverns",
    subtitle: "Bridge the gap between human source code and machine bytecode.",
    curriculumTheme: "Compilers, Translators & Hardware Debugging",
    pioneerPatron: "Rear Admiral Grace Hopper",
    patronBio: "Pioneered computer programming languages, created the first compiler (A-0), and led the design of COBOL so computers could understand plain English instructions.",
    patronAvatar: "🎖️",
    themeColor: "from-blue-700 to-indigo-900",
    accentBorder: "border-blue-500",
    width,
    height,
    startPosition: { x: 3, y: 2 },
    exitPosition: { x: 24, y: 17 },
    tiles,
    monsters,
    chests: [
      {
        id: "chest_l2_1",
        position: { x: 24, y: 2 },
        quizQuestionId: "q_logic_03",
        itemReward: CS_LOOT_ITEMS[1],
        isOpened: false
      },
      {
        id: "chest_l2_2",
        position: { x: 24, y: 10 },
        quizQuestionId: "q_cpu_04",
        itemReward: CS_LOOT_ITEMS[5],
        isOpened: false
      }
    ],
    puzzles: [
      {
        id: "puzzle_l2_plates",
        type: "dual_pressure_plate",
        title: "Dual-Stage Compilation Synchroniser",
        description: "Step onto both the Source Code and Machine Code pressure plates to de-compile the barrier!",
        solutionTarget: { plate_l2_1: true, plate_l2_2: true },
        targetDoorPosition: { x: 14, y: 15 },
        isSolved: false
      }
    ]
  };
}
