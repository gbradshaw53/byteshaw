/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DungeonLevel, MapTile, MonsterEntity } from "./types";
import { CS_LOOT_ITEMS } from "./csGirlsQuizBank";
import { createGrid } from "./tileMapGridUtils";

// -------------------------------------------------------------------------------------------------
// LEVEL 4: Katherine's Orbital Trajectory (28 x 20 Scrolling Labyrinth)
// -------------------------------------------------------------------------------------------------
export function generateLevel4(): DungeonLevel {
  const width = 28;
  const height = 20;
  const tiles = createGrid(width, height);

  // Geometric pillars and calculation tracks
  for (let x = 5; x < 23; x += 4) {
    for (let y = 4; y < 16; y += 4) {
      tiles[y][x] = { type: "wall", isWalkable: false };
    }
  }

  // Dual Binary switches for coordinate alignment
  tiles[3][13] = {
    type: "binary_switch",
    id: "switch_l4_lat",
    label: "Latitude Parity Switch",
    isWalkable: true,
    binaryValue: 0,
    puzzleTargetId: "puzzle_l4_trajectory"
  };

  tiles[16][13] = {
    type: "binary_switch",
    id: "switch_l4_long",
    label: "Longitude Parity Switch",
    isWalkable: true,
    binaryValue: 0,
    puzzleTargetId: "puzzle_l4_trajectory"
  };

  // Trajectory airlock
  tiles[10][21] = {
    type: "door_locked",
    id: "door_orbital_gate",
    label: "Orbital Insertion Gate",
    isWalkable: false,
    requiresKey: "trajectory_puzzle_4"
  };

  // Chests
  tiles[3][3] = {
    type: "chest",
    id: "chest_l4_1",
    label: "Euler Trajectory Tables",
    isWalkable: false,
    chestRewardId: "quantum_firewall_armor"
  };

  tiles[16][3] = {
    type: "chest",
    id: "chest_l4_2",
    label: "Celestial Nav Cache",
    isWalkable: false,
    chestRewardId: "mana_ram_potion"
  };

  // Monster
  const monsters: MonsterEntity[] = [
    {
      id: "monster_l4_1",
      name: "Floating-Point Drift Phantom",
      avatar: "👻",
      title: "Precision Truncation Hazard",
      level: 6,
      hp: 200,
      maxHp: 200,
      attack: 36,
      defense: 20,
      xpReward: 180,
      coinReward: 100,
      itemDrop: CS_LOOT_ITEMS[6],
      description: "Accumulates rounding errors in 32-bit floating point calculations until orbital re-entry fails.",
      csTopic: "Floating-Point Precision & Numerical Accuracy",
      weakness: "Orbital Navigator",
      attacks: [
        { name: "Mantissa Truncate", damage: 38, description: "Cuts off precision bits to destabilise trajectory." },
        { name: "Rounding Divergence", damage: 28, description: "Cascades compounding math inaccuracies." }
      ]
    }
  ];

  tiles[10][17] = { type: "monster", monsterId: "monster_l4_1", isWalkable: false };

  // Exit
  tiles[10][24] = {
    type: "portal_next",
    id: "portal_l4_exit",
    label: "To Radia's Citadel",
    isWalkable: true
  };

  return {
    levelIndex: 3,
    title: "Level 4: Katherine's Orbital Trajectory",
    subtitle: "Calculate precision paths and eliminate floating point truncation drift.",
    curriculumTheme: "Numerical Representation, Real Numbers & Computational Algorithms",
    pioneerPatron: "Katherine Johnson",
    patronBio: "Legendary NASA mathematician whose calculations of orbital mechanics were critical to the success of John Glenn's orbit and the Apollo 11 moon flights.",
    patronAvatar: "🛰️",
    themeColor: "from-purple-800 to-slate-950",
    accentBorder: "border-purple-500",
    width,
    height,
    startPosition: { x: 3, y: 10 },
    exitPosition: { x: 24, y: 10 },
    tiles,
    monsters,
    chests: [
      {
        id: "chest_l4_1",
        position: { x: 3, y: 3 },
        quizQuestionId: "q_time_09",
        itemReward: CS_LOOT_ITEMS[6],
        isOpened: false
      },
      {
        id: "chest_l4_2",
        position: { x: 3, y: 16 },
        quizQuestionId: "q_net_06",
        itemReward: CS_LOOT_ITEMS[5],
        isOpened: false
      }
    ],
    puzzles: [
      {
        id: "puzzle_l4_trajectory",
        type: "binary_switch_array",
        title: "Orbital Axis Alignment",
        description: "Set both Latitude and Longitude parity switches to '1' to calculate the safe atmospheric insertion vector.",
        solutionTarget: { switch_l4_lat: 1, switch_l4_long: 1 },
        targetDoorPosition: { x: 21, y: 10 },
        isSolved: false
      }
    ]
  };
}
