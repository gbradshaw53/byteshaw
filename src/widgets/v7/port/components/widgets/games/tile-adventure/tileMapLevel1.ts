/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DungeonLevel, MapTile, MonsterEntity } from "./types";
import { CS_LOOT_ITEMS } from "./csGirlsQuizBank";
import { createGrid } from "./tileMapGridUtils";

// -------------------------------------------------------------------------------------------------
// LEVEL 1: Ada's Analytical Engines (28 x 20 Scrolling Labyrinth)
// -------------------------------------------------------------------------------------------------
export function generateLevel1(): DungeonLevel {
  const width = 28;
  const height = 20;
  const tiles = createGrid(width, height);

  // Room dividing walls
  // Central horizontal corridor
  for (let x = 1; x < width - 1; x++) {
    tiles[9][x] = { type: "wall", isWalkable: false };
  }
  // Openings in corridor
  tiles[9][5] = { type: "floor", isWalkable: true };
  tiles[9][22] = { type: "floor", isWalkable: true };

  // Vertical room dividers in top half
  for (let y = 1; y < 9; y++) {
    tiles[y][10] = { type: "wall", isWalkable: false };
    tiles[y][18] = { type: "wall", isWalkable: false };
  }
  tiles[4][10] = { type: "floor", isWalkable: true };
  tiles[4][18] = { type: "floor", isWalkable: true };

  // Bottom half dividers (Vault & Boss chamber)
  for (let y = 10; y < height - 1; y++) {
    tiles[y][14] = { type: "wall", isWalkable: false };
  }
  // Locked door to the Great Analytical Chamber at (14, 15)
  tiles[15][14] = {
    type: "door_locked",
    id: "door_level1_main",
    label: "Logic Gate Portal",
    isWalkable: false,
    requiresKey: "binary_puzzle_1"
  };

  // Binary Switches in Top Wing chambers
  tiles[3][4] = {
    type: "binary_switch",
    id: "switch_l1_a",
    label: "Bit Switch A (Input 1)",
    isWalkable: true,
    binaryValue: 0,
    puzzleTargetId: "puzzle_l1_binary"
  };

  tiles[3][23] = {
    type: "binary_switch",
    id: "switch_l1_b",
    label: "Bit Switch B (Input 2)",
    isWalkable: true,
    binaryValue: 0,
    puzzleTargetId: "puzzle_l1_binary"
  };

  // Chests in secret alcoves
  tiles[2][14] = {
    type: "chest",
    id: "chest_l1_1",
    label: "Lovelace Inscribed Chest",
    isWalkable: false,
    chestRewardId: "lovelace_quill"
  };

  tiles[17][3] = {
    type: "chest",
    id: "chest_l1_2",
    label: "Syntax Buffer Chest",
    isWalkable: false,
    chestRewardId: "healing_syntax_potion"
  };

  // Exit Portal in the far East Chamber (24, 16)
  tiles[16][24] = {
    type: "portal_next",
    id: "portal_l1_exit",
    label: "To Compiler Caverns",
    isWalkable: true
  };

  // Mentor Ada Lovelace hologram at (4, 15)
  tiles[15][4] = {
    type: "npc_mentor",
    id: "npc_ada",
    label: "Ada Lovelace",
    isWalkable: false,
    npcId: "ada_lovelace",
    description: "Welcome, Pioneer! Toggle both Bit Switches in the North Chambers to state '1' to open the Logic Gate!"
  };

  const monsters: MonsterEntity[] = [
    {
      id: "monster_l1_1",
      name: "Null Pointer Goblin",
      avatar: "👾",
      title: "Memory Dereference Pest",
      level: 1,
      hp: 60,
      maxHp: 60,
      attack: 12,
      defense: 6,
      xpReward: 40,
      coinReward: 20,
      itemDrop: CS_LOOT_ITEMS[4],
      description: "A wild bug that panics when attempting to dereference unallocated addresses.",
      csTopic: "Memory Management & Pointers",
      weakness: "Logic Spell",
      attacks: [
        { name: "Segmentation Fault", damage: 14, description: "Throws an unhandled memory fault." },
        { name: "Null Spike", damage: 9, description: "Stabs with an empty memory reference." }
      ]
    },
    {
      id: "monster_l1_2",
      name: "Infinite Loop Viper",
      avatar: "🐍",
      title: "Unbounded Iteration Serpent",
      level: 2,
      hp: 85,
      maxHp: 85,
      attack: 16,
      defense: 8,
      xpReward: 60,
      coinReward: 35,
      itemDrop: CS_LOOT_ITEMS[0],
      description: "Trapped in a 'while (true)' loop without a break condition.",
      csTopic: "Iteration & Termination",
      weakness: "Loop Breaker",
      attacks: [
        { name: "Loop Freeze", damage: 18, description: "Consumes CPU cycles to slow down your reactions." },
        { name: "Cycle Fang", damage: 12, description: "Repeatedly bites in rapid succession." }
      ]
    }
  ];

  // Monster positions on map
  tiles[5][14] = { type: "monster", monsterId: "monster_l1_1", isWalkable: false };
  tiles[15][19] = { type: "monster", monsterId: "monster_l1_2", isWalkable: false };

  return {
    levelIndex: 0,
    title: "Level 1: Ada's Analytical Engines",
    subtitle: "Master binary bit switches, explore the engine corridors, and defeat memory dereference bugs.",
    curriculumTheme: "Binary Representation, Logic Gates & Computational Sequences",
    pioneerPatron: "Ada Lovelace",
    patronBio: "Recognised as the world's first computer programmer for publishing the first algorithm intended for Charles Babbage's Analytical Engine in 1843.",
    patronAvatar: "👩‍💻",
    themeColor: "from-amber-600 to-rose-700",
    accentBorder: "border-amber-500",
    width,
    height,
    startPosition: { x: 3, y: 15 },
    exitPosition: { x: 24, y: 16 },
    tiles,
    monsters,
    chests: [
      {
        id: "chest_l1_1",
        position: { x: 14, y: 2 },
        quizQuestionId: "q_bin_01",
        itemReward: CS_LOOT_ITEMS[0],
        isOpened: false
      },
      {
        id: "chest_l1_2",
        position: { x: 3, y: 17 },
        quizQuestionId: "q_hex_02",
        itemReward: CS_LOOT_ITEMS[4],
        isOpened: false
      }
    ],
    puzzles: [
      {
        id: "puzzle_l1_binary",
        type: "binary_switch_array",
        title: "AND Gate Calibration",
        description: "Both Bit Switch A and Bit Switch B must be toggled to state '1' to energise the Logic Gate Portal.",
        solutionTarget: { switch_l1_a: 1, switch_l1_b: 1 },
        targetDoorPosition: { x: 14, y: 15 },
        isSolved: false
      }
    ]
  };
}
