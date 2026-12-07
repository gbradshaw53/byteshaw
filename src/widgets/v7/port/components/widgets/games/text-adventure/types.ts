/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AdventureTheme = 'cyberpunk' | 'fantasy' | 'scifi' | 'retro_terminal';

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type ItemType = 'weapon' | 'armor' | 'consumable' | 'key' | 'artifact' | 'spell' | 'chip';

export interface AdventureItem {
  id: string;
  name: string;
  type: ItemType;
  description: string;
  icon: string; // Lucide icon name or emoji
  rarity: ItemRarity;
  statsBonus?: {
    attack?: number;
    defense?: number;
    logic?: number;
    hp?: number;
    mp?: number;
  };
  value: number;
  isEquipped?: boolean;
  usable?: boolean;
  quantity?: number;
  lore?: string;
}

export interface CharacterProfile {
  name: string;
  avatar: string; // Emoji or preset avatar ID
  className: string; // e.g. "Cyber Hacker", "Algorithm Mage", "Hardware Knight", "Data Whisperer"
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
    agility: number;
    defense: number;
    intellect: number;
  };
  equipped: {
    mainHand?: AdventureItem | null;
    offHand?: AdventureItem | null;
    armor?: AdventureItem | null;
    accessory?: AdventureItem | null;
  };
  inventory: AdventureItem[];
  inventoryCapacity: number;
}

export interface QuestChapter {
  id: string;
  weekNumber: number; // e.g. 1, 2, 3, 4
  title: string;
  subtitle: string;
  description: string;
  learningFocus: string; // e.g. "Binary Logic & Algorithms", "Cybersecurity & Firewalls"
  requiredLevel: number;
  isCompleted: boolean;
  isUnlocked: boolean;
  bossName?: string;
  rewardXp: number;
  rewardCoins: number;
  rewardItem?: AdventureItem;
}

export interface StoryLogEntry {
  id: string;
  timestamp: number;
  speaker: 'narrator' | 'player' | 'npc' | 'system';
  speakerName?: string;
  text: string;
  choices?: string[];
  diceRoll?: {
    skill: string;
    roll: number;
    target: number;
    success: boolean;
  };
  loot?: AdventureItem[];
  xpGained?: number;
  hpChange?: number;
  mpChange?: number;
  coinsChange?: number;
  locationName?: string;
  imageUrl?: string;
}

export interface SaveSlot {
  id: string;
  slotNumber: number;
  slotName: string;
  saveTimestamp: string;
  character: CharacterProfile;
  storyLog: StoryLogEntry[];
  currentChapterId: string;
  locationName: string;
  turnCount: number;
  weekNumber: number;
}

export interface TextAdventureData {
  title: string;
  subtitle: string;
  theme: AdventureTheme;
  settingDescription: string;
  difficulty: 'easy' | 'normal' | 'hard';
  customAiPrompt?: string;
  chapters: QuestChapter[];
  currentChapterId: string;
  starterItems: AdventureItem[];
  starterCoins: number;
  baseHp: number;
  baseMp: number;
  allowFreeText: boolean;
  diceSystemEnabled: boolean;
  autoSaveEnabled: boolean;
  soundEffectsEnabled: boolean;
}
