/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TileType =
  | "floor"
  | "wall"
  | "door_locked"
  | "door_open"
  | "pressure_plate"
  | "binary_switch"
  | "chest"
  | "chest_open"
  | "monster"
  | "trap"
  | "portal_next"
  | "portal_prev"
  | "terminal"
  | "npc_mentor"
  | "void";

export interface TileMapPosition {
  x: number;
  y: number;
}

export interface MapTile {
  type: TileType;
  id?: string;
  label?: string;
  color?: string;
  isWalkable: boolean;
  requiresKey?: string;
  binaryValue?: number; // 0 or 1 for binary switches
  puzzleTargetId?: string; // id of door or mechanism it triggers
  chestRewardId?: string;
  monsterId?: string;
  npcId?: string;
  description?: string;
}

export interface CharacterClass {
  id: string;
  name: string;
  pioneerMentor: string;
  title: string;
  description: string;
  avatar: string;
  badge: string;
  baseHp: number;
  baseMp: number;
  stats: {
    logic: number;
    speed: number;
    defense: number;
    hacking: number;
  };
  startingSpell: string;
  startingWeapon: string;
}

export interface AdventureItem {
  id: string;
  name: string;
  type: "weapon" | "armor" | "accessory" | "potion" | "key" | "cipher_scroll";
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  description: string;
  icon: string;
  value: number;
  statsBonus?: {
    attack?: number;
    defense?: number;
    logic?: number;
    hp?: number;
    mp?: number;
  };
  healAmount?: number;
  manaAmount?: number;
  isEquipped?: boolean;
}

export interface CharacterProfile {
  id: string;
  name: string;
  studentId?: string;
  classId: string;
  className: string;
  pioneerMentor: string;
  avatar: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  coins: number;
  stats: {
    logic: number;
    speed: number;
    defense: number;
    hacking: number;
  };
  equipped: {
    weapon?: AdventureItem | null;
    armor?: AdventureItem | null;
    accessory?: AdventureItem | null;
  };
  inventory: AdventureItem[];
  inventoryCapacity: number;
  position: TileMapPosition;
  currentLevelIndex: number;
  solvedPuzzleIds: string[];
  openedChestIds: string[];
  defeatedMonsterIds: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  studentId?: string;
  avatar: string;
  className: string;
  level: number;
  hp: number;
  maxHp: number;
  position: TileMapPosition;
  currentLevelIndex: number;
  isLeader: boolean;
  isReady: boolean;
  lastPing?: { x: number; y: number; text: string; timestamp: number };
}

export interface TeamLobby {
  teamId: string;
  teamCode: string;
  teamName: string;
  leaderId: string;
  members: TeamMember[];
  maxMembers: number; // 4
  createdAt: number;
  activeLevelIndex: number;
  yearGroupId?: string;
}

export interface MonsterEntity {
  id: string;
  name: string;
  avatar: string;
  title: string;
  level: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  xpReward: number;
  coinReward: number;
  itemDrop?: AdventureItem;
  description: string;
  csTopic: string;
  weakness: string; // e.g. "Logic Spell", "Loop Breaker"
  attacks: { name: string; damage: number; description: string }[];
}

export interface CsQuizQuestion {
  id: string;
  topic: string;
  difficulty: "foundation" | "intermediate" | "advanced";
  question: string;
  codeSnippet?: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  pioneerHint: {
    mentorName: string;
    mentorAvatar: string;
    hintText: string;
  };
  xpReward: number;
  coinReward: number;
}

export interface DungeonLevel {
  levelIndex: number;
  title: string;
  subtitle: string;
  curriculumTheme: string;
  pioneerPatron: string;
  patronBio: string;
  patronAvatar: string;
  themeColor: string;
  accentBorder: string;
  width: number;
  height: number;
  startPosition: TileMapPosition;
  exitPosition: TileMapPosition;
  tiles: MapTile[][];
  monsters: MonsterEntity[];
  chests: {
    id: string;
    position: TileMapPosition;
    quizQuestionId: string;
    itemReward: AdventureItem;
    isOpened: boolean;
  }[];
  puzzles: {
    id: string;
    type: "dual_pressure_plate" | "binary_switch_array" | "cipher_terminal";
    title: string;
    description: string;
    solutionTarget: any;
    targetDoorPosition: TileMapPosition;
    isSolved: boolean;
  }[];
}

export interface TileSaveSlot {
  slotNumber: number;
  saveTimestamp: string;
  character: CharacterProfile;
  teamMembers?: TeamMember[];
  currentLevelIndex: number;
  levelTitle: string;
}

export interface TileAdventureData {
  title: string;
  subtitle: string;
  targetYearGroup?: string;
  currentLevelIndex?: number;
  allowMultiplayer?: boolean;
}
