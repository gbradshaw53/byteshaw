/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DungeonLevel, MapTile, MonsterEntity } from "./types";
import { CS_LOOT_ITEMS } from "./csGirlsQuizBank";
import { createGrid } from "./tileMapGridUtils";

// -------------------------------------------------------------------------------------------------
// LEVEL 3: Hamilton's Apollo Core (28 x 20 Scrolling Labyrinth)
// -------------------------------------------------------------------------------------------------
export function generateLevel3(): DungeonLevel {
  const width = 28;
  const height = 20;
  const tiles = createGrid(width, height);

  // Command module octagon center
  for (let x = 9; x <= 19; x++) {
    tiles[5][x] = { type: "wall", isWalkable: false };
    tiles[15][x] = { type: "wall", isWalkable: false };
  }
  for (let y = 5; y <= 15; y++) {
    tiles[y][9] = { type: "wall", isWalkable: false };
    tiles[y][19] = { type: "wall", isWalkable: false };
  }
  // Locked airlock into Apollo Core
  tiles[10][9] = {
    type: "door_locked",
    id: "door_apollo_west",
    label: "Priority Interrupt Airlock",
    isWalkable: false,
    requiresKey: "apollo_puzzle_3"
  };
  tiles[10][19] = { type: "floor", isWalkable: true };

  // Terminal at (4, 10)
  tiles[10][4] = {
    type: "terminal",
    id: "terminal_apollo_1202",
    label: "1202 Alarm Terminal",
    isWalkable: true,
    puzzleTargetId: "puzzle_l3_apollo"
  };

  // Chests
  tiles[3][3] = {
    type: "chest",
    id: "chest_l3_1",
    label: "Apollo Flight Specs",
    isWalkable: false,
    chestRewardId: "apollo_shield"
  };

  tiles[17][24] = {
    type: "chest",
    id: "chest_l3_2",
    label: "Lunar Guidance Cache",
    isWalkable: false,
    chestRewardId: "healing_syntax_potion"
  };

  // Monsters
  const monsters: MonsterEntity[] = [
    {
      id: "monster_l3_1",
      name: "1202 Radar Overload Demon",
      avatar: "🛰️",
      title: "Asynchronous Stealing Task",
      level: 5,
      hp: 170,
      maxHp: 170,
      attack: 30,
      defense: 18,
      xpReward: 140,
      coinReward: 80,
      itemDrop: CS_LOOT_ITEMS[2],
      description: "Floods the Apollo guidance computer with spurious rendezvous radar interrupts during lunar descent.",
      csTopic: "Priority Scheduling & Asynchronous Execution",
      weakness: "Priority Scheduling",
      attacks: [
        { name: "CPU Cycle Theft", damage: 32, description: "Starves critical guidance routines of processor bandwidth." },
        { name: "Memory Buffer Flood", damage: 24, description: "Fills priority queues with junk telemetry." }
      ]
    }
  ];

  tiles[10][14] = { type: "monster", monsterId: "monster_l3_1", isWalkable: false };

  // Exit
  tiles[10][16] = {
    type: "portal_next",
    id: "portal_l3_exit",
    label: "To Orbital Trajectory",
    isWalkable: true
  };

  return {
    levelIndex: 2,
    title: "Level 3: Hamilton's Apollo Core",
    subtitle: "Prevent 1202 alarm crashes and safeguard lunar descent flight software.",
    curriculumTheme: "Operating Systems, Priority Scheduling & Asynchronous Architecture",
    pioneerPatron: "Margaret Hamilton",
    patronBio: "Led the MIT team that developed the onboard flight software for NASA's Apollo missions. Coined the term 'Software Engineering' and designed asynchronous priority scheduling that saved the Apollo 11 Moon landing.",
    patronAvatar: "🚀",
    themeColor: "from-cyan-700 to-slate-900",
    accentBorder: "border-cyan-500",
    width,
    height,
    startPosition: { x: 3, y: 17 },
    exitPosition: { x: 16, y: 10 },
    tiles,
    monsters,
    chests: [
      {
        id: "chest_l3_1",
        position: { x: 3, y: 3 },
        quizQuestionId: "q_algo_05",
        itemReward: CS_LOOT_ITEMS[2],
        isOpened: false
      },
      {
        id: "chest_l3_2",
        position: { x: 24, y: 17 },
        quizQuestionId: "q_logic_10",
        itemReward: CS_LOOT_ITEMS[4],
        isOpened: false
      }
    ],
    puzzles: [
      {
        id: "puzzle_l3_apollo",
        type: "cipher_terminal",
        title: "1202 Alarm Priority Override",
        description: "Re-assign guidance tasks to Priority 1 to bypass the radar interrupt lock.",
        solutionTarget: { terminal_apollo_1202: "OVERRIDE" },
        targetDoorPosition: { x: 9, y: 10 },
        isSolved: false
      }
    ]
  };
}
