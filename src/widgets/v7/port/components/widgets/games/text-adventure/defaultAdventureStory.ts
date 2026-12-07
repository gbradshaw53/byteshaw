// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TextAdventureData, CharacterProfile, AdventureItem, QuestChapter } from './types';

export const STARTER_CLASSES: Array<{
  name: string;
  description: string;
  avatar: string;
  iconName: string;
  baseHp: number;
  baseMp: number;
  stats: { logic: number; agility: number; defense: number; intellect: number };
  starterItems: AdventureItem[];
}> = [
  {
    name: 'Cyber Hacker',
    description: 'A master of terminal exploits, network probes, and quick logical overrides.',
    avatar: '👨‍💻',
    iconName: 'Terminal',
    baseHp: 90,
    baseMp: 60,
    stats: { logic: 14, agility: 12, defense: 8, intellect: 10 },
    starterItems: [
      {
        id: 'item-hacker-weapon',
        name: 'Tactical Cyber Deck',
        type: 'weapon',
        rarity: 'uncommon',
        icon: 'Terminal',
        description: 'A tuned terminal unit capable of firing high-frequency logic bursts.',
        statsBonus: { attack: 4, logic: 2 },
        value: 40,
        lore: 'Custom assembled from overclocked server components.'
      },
      {
        id: 'item-hacker-armor',
        name: 'Insulated Faraday Hoodie',
        type: 'armor',
        rarity: 'common',
        icon: 'Shield',
        description: 'Shields the wearer from electromagnetic feedback and electric surges.',
        statsBonus: { defense: 3, hp: 10 },
        value: 25
      }
    ]
  },
  {
    name: 'Algorithm Mage',
    description: 'Wields the mystic powers of recursion, data structures, and computational math.',
    avatar: '🧙‍♂️',
    iconName: 'Sparkles',
    baseHp: 80,
    baseMp: 80,
    stats: { logic: 16, agility: 8, defense: 6, intellect: 14 },
    starterItems: [
      {
        id: 'item-mage-weapon',
        name: 'Staff of Binary Logic',
        type: 'weapon',
        rarity: 'uncommon',
        icon: 'Zap',
        description: 'Channels raw boolean streams into focused destructive calculations.',
        statsBonus: { attack: 5, logic: 3 },
        value: 45,
        lore: 'Etched with ancient binary runes from the first mainframe.'
      },
      {
        id: 'item-mage-spell',
        name: 'Recursion Loop Scroll',
        type: 'spell',
        rarity: 'rare',
        icon: 'RotateCcw',
        description: 'Traps hostile nodes in an infinite loop for 2 turns.',
        statsBonus: { logic: 2 },
        value: 50,
        usable: true
      }
    ]
  },
  {
    name: 'Hardware Knight',
    description: 'A stalwart defender equipped with silicon armor, cooling fans, and high durability.',
    avatar: '🛡️',
    iconName: 'Shield',
    baseHp: 120,
    baseMp: 40,
    stats: { logic: 8, agility: 8, defense: 14, intellect: 8 },
    starterItems: [
      {
        id: 'item-knight-weapon',
        name: 'Silicon Broadsword',
        type: 'weapon',
        rarity: 'uncommon',
        icon: 'Sword',
        description: 'A razor-sharp blade forged from reinforced wafer-grade silicon.',
        statsBonus: { attack: 6, defense: 1 },
        value: 45
      },
      {
        id: 'item-knight-armor',
        name: 'Liquid-Cooled Plate Armor',
        type: 'armor',
        rarity: 'rare',
        icon: 'ShieldAlert',
        description: 'Heavy duty alloy plates with integrated glycol heat-pipe dissipation.',
        statsBonus: { defense: 6, hp: 25 },
        value: 60
      }
    ]
  },
  {
    name: 'Data Whisperer',
    description: 'Balanced tactician specializing in database queries, AI synthesis, and rapid recovery.',
    avatar: '🤖',
    iconName: 'Cpu',
    baseHp: 100,
    baseMp: 60,
    stats: { logic: 12, agility: 10, defense: 10, intellect: 12 },
    starterItems: [
      {
        id: 'item-whisperer-weapon',
        name: 'Quantum Scanner Beacon',
        type: 'weapon',
        rarity: 'uncommon',
        icon: 'Radio',
        description: 'Emits pulse waves that identify weak points in hostile algorithms.',
        statsBonus: { attack: 4, logic: 2 },
        value: 40
      },
      {
        id: 'item-whisperer-item',
        name: 'Nanite Repair Injector',
        type: 'consumable',
        rarity: 'common',
        icon: 'Heart',
        description: 'Instantly restores 35 HP by deploying microscopic repair bots.',
        statsBonus: { hp: 35 },
        value: 20,
        usable: true,
        quantity: 2
      }
    ]
  }
];

export const DEFAULT_CHAPTERS: QuestChapter[] = [
  {
    id: 'chapter-1',
    weekNumber: 1,
    title: 'The Firewall Gates',
    subtitle: 'Week 1: Binary & Logic Perimeter',
    description: 'Infiltrate the perimeter sub-sector, solve the XOR logic gates, and bypass the Guardian Sentinels.',
    learningFocus: 'Logic Gates (AND, OR, NOT, XOR) & Binary Code',
    requiredLevel: 1,
    isCompleted: false,
    isUnlocked: true,
    bossName: 'Sentinel Proxy 0x01',
    rewardXp: 120,
    rewardCoins: 50,
    rewardItem: {
      id: 'reward-ch1',
      name: 'Firewall Bypass Keycard',
      type: 'key',
      rarity: 'rare',
      icon: 'KeyRound',
      description: 'Grants level 1 clearance through the security bulkheads.',
      statsBonus: { logic: 2 },
      value: 60
    }
  },
  {
    id: 'chapter-2',
    weekNumber: 2,
    title: 'The SQL Relational Dungeons',
    subtitle: 'Week 2: Database Depths & Table Corruption',
    description: 'Descend into the relational vaults, purge corrupted database records, and vanquish the Injection Serpent.',
    learningFocus: 'Databases, Primary Keys & SQL Operations',
    requiredLevel: 2,
    isCompleted: false,
    isUnlocked: false,
    bossName: 'The Injection Serpent',
    rewardXp: 180,
    rewardCoins: 80,
    rewardItem: {
      id: 'reward-ch2',
      name: 'Primary Key Amulet',
      type: 'artifact',
      rarity: 'epic',
      icon: 'Key',
      description: 'A radiant artifact that uniquely identifies and protects the bearer from data corruption.',
      statsBonus: { defense: 4, intellect: 3, hp: 20 },
      value: 120
    }
  },
  {
    id: 'chapter-3',
    weekNumber: 3,
    title: 'The Algorithm Abyss',
    subtitle: 'Week 3: Sorting Chasm & Search Mazes',
    description: 'Traverse the shifting divide-and-conquer canyon, solve binary search labyrinths, and survive the Glitch Sentinel.',
    learningFocus: 'Searching (Binary/Linear) & Sorting Algorithms',
    requiredLevel: 3,
    isCompleted: false,
    isUnlocked: false,
    bossName: 'The Glitch Overlord',
    rewardXp: 240,
    rewardCoins: 120,
    rewardItem: {
      id: 'reward-ch3',
      name: 'O(1) Constant Speed Boots',
      type: 'armor',
      rarity: 'epic',
      icon: 'Zap',
      description: 'Legendary cyber boots that allow instant zero-latency movement across data streams.',
      statsBonus: { agility: 5, defense: 3 },
      value: 160
    }
  },
  {
    id: 'chapter-4',
    weekNumber: 4,
    title: 'The Quantum Core',
    subtitle: 'Week 4: Neural Networks & Master AI',
    description: 'Reach the central mainframe node, decrypt the master neural network, and liberate the digital universe.',
    learningFocus: 'Artificial Intelligence, Cybersecurity & Encryption',
    requiredLevel: 4,
    isCompleted: false,
    isUnlocked: false,
    bossName: 'Master AI ARCHITECT-9',
    rewardXp: 350,
    rewardCoins: 200,
    rewardItem: {
      id: 'reward-ch4',
      name: 'Crown of the Quantum Architect',
      type: 'artifact',
      rarity: 'legendary',
      icon: 'Crown',
      description: 'The supreme artifact conferring total mastery over all mainframe systems.',
      statsBonus: { attack: 8, defense: 8, logic: 8, intellect: 8, hp: 50, mp: 50 },
      value: 300,
      lore: 'Forged in the heart of the first quantum cluster.'
    }
  }
];

export const DEFAULT_ADVENTURE_DATA: TextAdventureData = {
  title: 'The Silicon Odyssey: Chronicles of the Mainframe',
  subtitle: 'A Year 9 Interactive AI Quest through Computer Systems, Logic, and Code',
  theme: 'cyberpunk',
  settingDescription: 'A neon-drenched digital universe inside a vast quantum supercomputer where corrupt subroutines threaten to collapse the global network.',
  difficulty: 'normal',
  chapters: DEFAULT_CHAPTERS,
  currentChapterId: 'chapter-1',
  starterItems: [
    {
      id: 'item-start-potion',
      name: 'Nanite Repair Flask',
      type: 'consumable',
      rarity: 'common',
      icon: 'Heart',
      description: 'Restores 30 HP and stabilizes corrupted biological or cybernetic tissue.',
      value: 15,
      usable: true,
      quantity: 2
    },
    {
      id: 'item-start-energy',
      name: 'Overclock Battery',
      type: 'consumable',
      rarity: 'common',
      icon: 'Zap',
      description: 'Restores 25 Energy/MP instantly.',
      value: 15,
      usable: true,
      quantity: 1
    }
  ],
  starterCoins: 35,
  baseHp: 100,
  baseMp: 50,
  allowFreeText: true,
  diceSystemEnabled: true,
  autoSaveEnabled: true,
  soundEffectsEnabled: true
};

export function createInitialCharacter(name: string, classIndex = 0): CharacterProfile {
  const chosenClass = STARTER_CLASSES[classIndex] || STARTER_CLASSES[0];
  const mainHandItem = chosenClass.starterItems.find(i => i.type === 'weapon') || null;
  const armorItem = chosenClass.starterItems.find(i => i.type === 'armor') || null;

  const equipped = {
    mainHand: mainHandItem ? { ...mainHandItem, isEquipped: true } : null,
    offHand: null,
    armor: armorItem ? { ...armorItem, isEquipped: true } : null,
    accessory: null
  };

  const inventory: AdventureItem[] = [
    ...DEFAULT_ADVENTURE_DATA.starterItems.map(i => ({ ...i })),
    ...chosenClass.starterItems.filter(i => i !== mainHandItem && i !== armorItem)
  ];

  return {
    name: name.trim() || 'Explorer',
    avatar: chosenClass.avatar,
    className: chosenClass.name,
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    hp: chosenClass.baseHp,
    maxHp: chosenClass.baseHp,
    mp: chosenClass.baseMp,
    maxMp: chosenClass.baseMp,
    coins: DEFAULT_ADVENTURE_DATA.starterCoins,
    stats: { ...chosenClass.stats },
    equipped,
    inventory,
    inventoryCapacity: 16
  };
}
