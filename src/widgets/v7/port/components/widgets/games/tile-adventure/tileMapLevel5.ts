/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DungeonLevel, MapTile, MonsterEntity } from "./types";
import { CS_LOOT_ITEMS } from "./csGirlsQuizBank";
import { createGrid } from "./tileMapGridUtils";

// -------------------------------------------------------------------------------------------------
// LEVEL 5: Radia's Algorithmic Citadel (28 x 20 Scrolling Labyrinth)
// -------------------------------------------------------------------------------------------------
export function generateLevel5(): DungeonLevel {
  const width = 28;
  const height = 20;
  const tiles = createGrid(width, height);

  // Spanning tree network bridge layout
  for (let x = 4; x < 24; x++) {
    tiles[4][x] = { type: "wall", isWalkable: false };
    tiles[15][x] = { type: "wall", isWalkable: false };
  }
  for (let y = 4; y < 16; y++) {
    tiles[y][4] = { type: "wall", isWalkable: false };
    tiles[y][23] = { type: "wall", isWalkable: false };
  }

  // Doors
  tiles[10][4] = { type: "floor", isWalkable: true };
  tiles[10][23] = {
    type: "door_locked",
    id: "door_citadel_vault",
    label: "Root Bridge Gateway",
    isWalkable: false,
    requiresKey: "stp_puzzle_5"
  };

  // 3 Multi-switch conduits representing Spanning Tree loop elimination
  tiles[7][8] = {
    type: "binary_switch",
    id: "switch_stp_1",
    label: "Node A Bridge",
    isWalkable: true,
    binaryValue: 0,
    puzzleTargetId: "puzzle_l5_stp"
  };

  tiles[10][8] = {
    type: "binary_switch",
    id: "switch_stp_2",
    label: "Node B Bridge",
    isWalkable: true,
    binaryValue: 0,
    puzzleTargetId: "puzzle_l5_stp"
  };

  tiles[13][8] = {
    type: "binary_switch",
    id: "switch_stp_3",
    label: "Node C Bridge",
    isWalkable: true,
    binaryValue: 0,
    puzzleTargetId: "puzzle_l5_stp"
  };

  // Boss Monster: The Broadcast Storm Titan
  const monsters: MonsterEntity[] = [
    {
      id: "monster_boss_l5",
      name: "Broadcast Storm Titan",
      avatar: "⚡🐉",
      title: "Infinite Loop Ethernet Destroyer",
      level: 8,
      hp: 320,
      maxHp: 320,
      attack: 45,
      defense: 26,
      xpReward: 350,
      coinReward: 250,
      itemDrop: CS_LOOT_ITEMS[7],
      description: "A terrifying behemoth created when redundant network paths create continuous packet loops, blinding all switches.",
      csTopic: "Spanning Tree Protocol (STP) & Network Topologies",
      weakness: "Spanning Tree Loop Purge",
      attacks: [
        { name: "Broadcast Flood", damage: 45, description: "Unleashes multi-gigabit storm of redundant frames." },
        { name: "Switch Port Jammer", damage: 35, description: "Clogs collision domains with malformed ARP packets." },
        { name: "Packet Collision Shock", damage: 50, description: "Massive burst that stuns the entire party." }
      ]
    }
  ];

  tiles[10][15] = { type: "monster", monsterId: "monster_boss_l5", isWalkable: false };

  // Final chests
  tiles[7][19] = {
    type: "chest",
    id: "chest_l5_1",
    label: "STP Algorithmic Tree",
    isWalkable: false,
    chestRewardId: "stp_compass"
  };

  tiles[13][19] = {
    type: "chest",
    id: "chest_l5_2",
    label: "Lamarr Cipher Vault",
    isWalkable: false,
    chestRewardId: "spread_spectrum_tuner"
  };

  // Victory Core
  tiles[10][25] = {
    type: "portal_next",
    id: "portal_l5_exit",
    label: "Algorithm Master Core",
    isWalkable: true
  };

  return {
    levelIndex: 4,
    title: "Level 5: Radia's Algorithmic Citadel",
    subtitle: "Defeat the Broadcast Storm Titan and restore network integrity to the world!",
    curriculumTheme: "Networking, Routing Algorithms, STP & Cryptography",
    pioneerPatron: "Radia Perlman & Hedy Lamarr",
    patronBio: "Radia Perlman invented the Spanning Tree Protocol (STP) that enabled modern Ethernet; Hedy Lamarr invented frequency-hopping spread spectrum, the foundation of modern Wi-Fi, GPS, and Bluetooth.",
    patronAvatar: "🌐✨",
    themeColor: "from-emerald-700 via-teal-800 to-slate-950",
    accentBorder: "border-teal-400",
    width,
    height,
    startPosition: { x: 2, y: 10 },
    exitPosition: { x: 25, y: 10 },
    tiles,
    monsters,
    chests: [
      {
        id: "chest_l5_1",
        position: { x: 19, y: 7 },
        quizQuestionId: "q_sec_07",
        itemReward: CS_LOOT_ITEMS[3],
        isOpened: false
      },
      {
        id: "chest_l5_2",
        position: { x: 19, y: 13 },
        quizQuestionId: "q_sql_08",
        itemReward: CS_LOOT_ITEMS[7],
        isOpened: false
      }
    ],
    puzzles: [
      {
        id: "puzzle_l5_stp",
        type: "binary_switch_array",
        title: "Spanning Tree Bridge Configuration",
        description: "Set Node A and Node C to '1' (Active) and Node B to '0' (Blocked) to break the loop cycle without losing connectivity.",
        solutionTarget: { switch_stp_1: 1, switch_stp_2: 0, switch_stp_3: 1 },
        targetDoorPosition: { x: 23, y: 10 },
        isSolved: false
      }
    ]
  };
}
