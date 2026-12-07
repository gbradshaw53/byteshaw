export type GameTheme = 'quantum_cpu' | 'computing' | 'fantasy' | 'pirate' | 'dragon' | 'cyberpunk' | 'space';
export type SfxMode = 'arcade' | 'scifi';

export interface AvatarOption {
  id: string;
  name: string;
  icon: string;
  title: string;
  color: string;
}

export interface HouseGuild {
  id: string;
  name: string;
  icon: string;
  motto: string;
  color: string;
  borderColor: string;
}

export const GUILDS: HouseGuild[] = [
  { id: 'turing', name: 'House Turing', icon: '🤖', motto: 'Algorithms & Artificial Intelligence', color: 'from-cyan-600 to-blue-800', borderColor: 'border-cyan-400' },
  { id: 'lovelace', name: 'House Lovelace', icon: '💻', motto: 'Software Engineering & Logic', color: 'from-purple-600 to-pink-800', borderColor: 'border-purple-400' },
  { id: 'hopper', name: 'House Hopper', icon: '🚀', motto: 'Systems, Compilers & Hardware', color: 'from-amber-600 to-orange-800', borderColor: 'border-amber-400' },
  { id: 'hamilton', name: 'House Hamilton', icon: '⚡', motto: 'Cybersecurity, Networks & Data', color: 'from-emerald-600 to-teal-800', borderColor: 'border-emerald-400' },
];

export const AVATARS: AvatarOption[] = [
  { id: 'robot', name: 'Cyber Bot', icon: '🤖', title: 'AI & Algorithm Assistant', color: 'from-cyan-500 to-blue-600' },
  { id: 'ninja', name: 'Cyber Ninja', icon: '🥷', title: 'Stealth Code Operator', color: 'from-slate-700 to-slate-900' },
  { id: 'knight', name: 'Pixel Knight', icon: '⚔️', title: 'Logic Fortress Defender', color: 'from-amber-500 to-red-600' },
  { id: 'archon', name: 'Quantum Archon', icon: '🔮', title: 'Deep Systems Master', color: 'from-purple-500 to-pink-600' },
  { id: 'wizard', name: 'Syntax Wizard', icon: '🧙‍♂️', title: 'Master Code Spellcaster', color: 'from-purple-500 to-indigo-600' },
  { id: 'astronaut', name: 'Cosmo Explorer', icon: '🚀', title: 'Deep Space Systems Pilot', color: 'from-sky-400 to-indigo-600' },
];

export interface MapStageNode {
  id: string;
  yearId: string;
  yearNum: string;
  realmTitle: string;
  groupTitle: string;
  title: string;
  color: 'blue' | 'gold' | 'boss' | 'citadel';
  items: string[];
  type: 'main' | 'branch' | 'boss' | 'citadel';
  badgeTag?: string;
  itemKey: string;
  parentId?: string;
}

export interface TreasureChestObject {
  id: string;
  yearNum: string;
  xPercent: number;
  yPixel: number;
  bonusXp: number;
  isBranchBonus?: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  desc: string;
  icon: string;
  unlocked: boolean;
  progress: string;
}

export interface BossQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const SPEED_RUN_QUESTIONS: BossQuestion[] = [
  { question: 'What does CPU stand for?', options: ['Central Processing Unit', 'Computer Power Unit', 'Core Programming Utility', 'Central Pattern User'], answer: 0, explanation: 'CPU is the brain of the computer that fetches, decodes, and executes instructions.' },
  { question: 'Which data type represents text in Python?', options: ['Integer (int)', 'Boolean (bool)', 'String (str)', 'Float (float)'], answer: 2, explanation: 'Strings (str) store sequences of text characters enclosed in quotes.' },
  { question: 'What is an algorithm?', options: ['A hardware chip', 'A step-by-step set of instructions to solve a problem', 'A type of virus', 'A monitor screen resolution'], answer: 1, explanation: 'An algorithm is an ordered sequence of logical steps used to solve a computational task.' },
  { question: 'Which logic gate outputs 1 ONLY when BOTH inputs are 1?', options: ['OR Gate', 'NOT Gate', 'AND Gate', 'XOR Gate'], answer: 2, explanation: 'An AND gate requires all inputs to be True (1) for the output to be True (1).' },
  { question: 'What is the main difference between RAM and ROM?', options: ['RAM is volatile; ROM is non-volatile', 'ROM loses data when power turns off', 'RAM stores permanent startup instructions', 'RAM is slower than hard drives'], answer: 0, explanation: 'RAM is volatile memory (temporary), while ROM is non-volatile (permanent).' },
  { question: 'What protocol secures web communication using encryption?', options: ['HTTP', 'FTP', 'HTTPS', 'SMTP'], answer: 2, explanation: 'HTTPS (HyperText Transfer Protocol Secure) encrypts communication using TLS/SSL.' },
  { question: 'How many bits are in a single Byte?', options: ['4 bits', '8 bits', '16 bits', '32 bits'], answer: 1, explanation: '1 Byte consists of 8 binary bits (0s and 1s).' },
];

export const BOSS_QUESTIONS_BY_YEAR: Record<string, BossQuestion[]> = {
  '7': SPEED_RUN_QUESTIONS.slice(0, 3),
  '8': SPEED_RUN_QUESTIONS.slice(3, 5),
  '9': SPEED_RUN_QUESTIONS.slice(5, 7),
  'default': SPEED_RUN_QUESTIONS
};
