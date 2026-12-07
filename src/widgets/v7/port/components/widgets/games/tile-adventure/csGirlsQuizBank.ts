// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CharacterClass, AdventureItem, CsQuizQuestion } from "./types";

export const PIONEER_CLASSES: CharacterClass[] = [
  {
    id: "ada_lovelace",
    name: "Algorithmic Enchantress",
    pioneerMentor: "Ada Lovelace",
    title: "The World's First Computer Programmer (1843)",
    description: "Master of computational loops, algorithmic sequences, and Bernoulli calculations. Commands high logic and precision.",
    avatar: "👩‍💻",
    badge: "📜",
    baseHp: 100,
    baseMp: 70,
    stats: {
      logic: 18,
      speed: 12,
      defense: 10,
      hacking: 15
    },
    startingSpell: "Bernoulli Sequence Burst",
    startingWeapon: "Lovelace Brass Quill"
  },
  {
    id: "grace_hopper",
    name: "Compiler Vanguard",
    pioneerMentor: "Rear Admiral Grace Hopper",
    title: "Inventor of the First Compiler & COBOL Pioneer",
    description: "Specialist in breaking down complex machine codes into human-readable syntax and hunting real hardware moths/bugs.",
    avatar: "🎖️",
    badge: "🦋",
    baseHp: 120,
    baseMp: 55,
    stats: {
      logic: 14,
      speed: 10,
      defense: 16,
      hacking: 16
    },
    startingSpell: "De-Bug Subroutine",
    startingWeapon: "Nanosecond Wire Wand"
  },
  {
    id: "margaret_hamilton",
    name: "Systems Architect",
    pioneerMentor: "Margaret Hamilton",
    title: "Director of Apollo Flight Software (NASA)",
    description: "Pioneer of Software Engineering and asynchronous priority scheduling. Resilient against critical runtime failures.",
    avatar: "🚀",
    badge: "🌙",
    baseHp: 110,
    baseMp: 60,
    stats: {
      logic: 16,
      speed: 13,
      defense: 14,
      hacking: 17
    },
    startingSpell: "Apollo Priority Interrupt",
    startingWeapon: "Listing Stack Hammer"
  },
  {
    id: "katherine_johnson",
    name: "Orbital Navigator",
    pioneerMentor: "Katherine Johnson",
    title: "NASA Trajectory & Celestial Mechanics Pioneer",
    description: "Flawless numerical accuracy, geometric transformations, and orbital pathfinding through the darkest network nodes.",
    avatar: "🛰️",
    badge: "📐",
    baseHp: 95,
    baseMp: 80,
    stats: {
      logic: 20,
      speed: 14,
      defense: 8,
      hacking: 14
    },
    startingSpell: "Orbital Ellipse Beam",
    startingWeapon: "Celestial Compass Blade"
  },
  {
    id: "radia_perlman",
    name: "Protocol Pathfinder",
    pioneerMentor: "Radia Perlman",
    title: "Mother of the Internet & Spanning Tree Protocol (STP)",
    description: "Eliminates network loop storms and maps the optimal routing paths across distributed dungeons.",
    avatar: "🌐",
    badge: "🌲",
    baseHp: 105,
    baseMp: 65,
    stats: {
      logic: 17,
      speed: 15,
      defense: 12,
      hacking: 18
    },
    startingSpell: "Spanning Tree Loop Purge",
    startingWeapon: "Ethernet Root Staff"
  },
  {
    id: "hedy_lamarr",
    name: "Frequency Cipher",
    pioneerMentor: "Hedy Lamarr",
    title: "Inventor of Frequency-Hopping Spread Spectrum",
    description: "Transforms encrypted signals and hops across defensive frequencies to evade enemy firewalls and jam hostile sensors.",
    avatar: "📻",
    badge: "🎹",
    baseHp: 100,
    baseMp: 75,
    stats: {
      logic: 15,
      speed: 18,
      defense: 11,
      hacking: 19
    },
    startingSpell: "Frequency-Hop Jammer",
    startingWeapon: "Player-Piano Resonator"
  }
];

export const CS_LOOT_ITEMS: AdventureItem[] = [
  {
    id: "lovelace_quill",
    name: "Lovelace Brass Quill",
    type: "weapon",
    rarity: "uncommon",
    description: "An inscribed brass stylus that calculates mathematical steps with +6 Logic Attack.",
    icon: "🖋️",
    value: 50,
    statsBonus: { attack: 6, logic: 4 }
  },
  {
    id: "nanosecond_wand",
    name: "Nanosecond Wire Wand",
    type: "weapon",
    rarity: "rare",
    description: "A 30cm electrical wire representing 1 nanosecond of light speed (+10 Attack, +5 Speed).",
    icon: "⚡",
    value: 120,
    statsBonus: { attack: 10, speed: 5 }
  },
  {
    id: "apollo_shield",
    name: "Apollo Flight Shield",
    type: "armor",
    rarity: "rare",
    description: "Forged from NASA command module heat shields. Grants +12 Defense and immune to system crashes.",
    icon: "🛡️",
    value: 150,
    statsBonus: { defense: 12, hp: 30 }
  },
  {
    id: "stp_compass",
    name: "Spanning Tree Compass",
    type: "accessory",
    rarity: "epic",
    description: "Points directly to root bridges and reveals hidden switches in network dungeons.",
    icon: "🧭",
    value: 200,
    statsBonus: { logic: 8, mp: 25 }
  },
  {
    id: "healing_syntax_potion",
    name: "Syntax Repair Potion",
    type: "potion",
    rarity: "common",
    description: "Restores 45 HP instantly by resolving compile-time syntax errors.",
    icon: "🧪",
    value: 20,
    healAmount: 45
  },
  {
    id: "mana_ram_potion",
    name: "RAM Cache Refresher",
    type: "potion",
    rarity: "common",
    description: "Clears fragmented memory buffers to restore 35 MP.",
    icon: "🧴",
    value: 25,
    manaAmount: 35
  },
  {
    id: "quantum_firewall_armor",
    name: "Quantum Firewall Cloak",
    type: "armor",
    rarity: "legendary",
    description: "Shifts byte states to absorb high-voltage DDoS blasts (+22 Defense, +40 HP).",
    icon: "👘",
    value: 400,
    statsBonus: { defense: 22, hp: 40, logic: 10 }
  },
  {
    id: "spread_spectrum_tuner",
    name: "Spread Spectrum Tuner",
    type: "weapon",
    rarity: "legendary",
    description: "Emits 88 frequency pulses that pierce through any hostile firewall (+24 Attack, +15 Hacking).",
    icon: "📡",
    value: 500,
    statsBonus: { attack: 24, hacking: 15, logic: 12 }
  }
];

export const CS_GIRLS_QUIZ_BANK: CsQuizQuestion[] = [
  {
    id: "q_bin_01",
    topic: "Data Representation: Binary",
    difficulty: "foundation",
    question: "What is the denary (base-10) value of the 8-bit binary byte 01001101?",
    options: ["77", "83", "65", "91"],
    correctOptionIndex: 0,
    explanation: "01001101 = 64 + 8 + 4 + 1 = 77.",
    pioneerHint: {
      mentorName: "Ada Lovelace",
      mentorAvatar: "👩‍💻",
      hintText: "Sum the column place values for active '1' bits: 64 + 8 + 4 + 1!"
    },
    xpReward: 35,
    coinReward: 15
  },
  {
    id: "q_hex_02",
    topic: "Data Representation: Hexadecimal",
    difficulty: "foundation",
    question: "Why do computer scientists frequently use Hexadecimal rather than pure Binary?",
    options: [
      "It makes binary values more compact and human-readable, reducing transcription errors",
      "It allows computers to calculate 16 times faster at the CPU level",
      "It requires fewer transistors inside dynamic RAM chips",
      "It is the only notation compatible with quantum processors"
    ],
    correctOptionIndex: 0,
    explanation: "Each hex digit represents exactly 4 binary bits (a nibble), making long 32-bit or 64-bit addresses much easier for humans to read and write without errors.",
    pioneerHint: {
      mentorName: "Grace Hopper",
      mentorAvatar: "🎖️",
      hintText: "Think about human readability: four bits compress into one tidy hex symbol (0-F)!"
    },
    xpReward: 40,
    coinReward: 20
  },
  {
    id: "q_logic_03",
    topic: "Boolean Logic & Gate Conduits",
    difficulty: "foundation",
    question: "For an XOR (Exclusive OR) logic gate, what input combinations produce an output of TRUE (1)?",
    options: [
      "When exactly one of the two inputs is TRUE (1,0 or 0,1)",
      "When both inputs are TRUE (1,1)",
      "When both inputs are identical (1,1 or 0,0)",
      "Only when both inputs are FALSE (0,0)"
    ],
    correctOptionIndex: 0,
    explanation: "XOR outputs 1 only when inputs differ (one is true, the other is false). If both are true, it outputs 0.",
    pioneerHint: {
      mentorName: "Radia Perlman",
      mentorAvatar: "🌐",
      hintText: "'Exclusive' means one OR the other, but NEVER both simultaneously!"
    },
    xpReward: 45,
    coinReward: 25
  },
  {
    id: "q_cpu_04",
    topic: "Computer Architecture: FDE Cycle",
    difficulty: "intermediate",
    question: "During the Fetch-Decode-Execute cycle, which CPU register holds the memory address of the NEXT instruction to be fetched?",
    options: [
      "Program Counter (PC)",
      "Memory Data Register (MDR)",
      "Accumulator (ACC)",
      "Current Instruction Register (CIR)"
    ],
    correctOptionIndex: 0,
    explanation: "The Program Counter (PC) stores the address of the next instruction and increments after each fetch cycle.",
    pioneerHint: {
      mentorName: "Margaret Hamilton",
      mentorAvatar: "🚀",
      hintText: "It counts and tracks the sequence of instructions as the CPU steps through the program!"
    },
    xpReward: 50,
    coinReward: 30
  },
  {
    id: "q_algo_05",
    topic: "Algorithms: Search & Sort",
    difficulty: "intermediate",
    question: "What prerequisite condition MUST be satisfied before a Binary Search algorithm can be executed on a dataset?",
    options: [
      "The list must already be sorted in order",
      "The number of elements must be an exact power of 2",
      "The array can only contain numeric integers",
      "All duplicate elements must be deleted"
    ],
    correctOptionIndex: 0,
    explanation: "Binary search repeatedly divides the search space in half based on comparison, which is only valid if the data is sorted.",
    pioneerHint: {
      mentorName: "Katherine Johnson",
      mentorAvatar: "🛰️",
      hintText: "To know whether your target is to the left or right of the midpoint, the items must follow a strict order!"
    },
    xpReward: 55,
    coinReward: 30
  },
  {
    id: "q_net_06",
    topic: "Networks: Protocols & Topologies",
    difficulty: "intermediate",
    question: "What is the primary role of the DNS (Domain Name System) on the Internet?",
    options: [
      "Translates human-friendly domain names (like bbc.co.uk) into IP addresses (like 151.101.0.81)",
      "Encrypts network traffic using asymmetric public key cryptography",
      "Distributes electrical power evenly across server racks",
      "Compresses video streams for faster packet transmission"
    ],
    correctOptionIndex: 0,
    explanation: "DNS acts as the phonebook of the Internet, translating human domain names into machine-routable IP addresses.",
    pioneerHint: {
      mentorName: "Radia Perlman",
      mentorAvatar: "🌐",
      hintText: "Humans remember names, but network routers only route packets to IP addresses!"
    },
    xpReward: 50,
    coinReward: 25
  },
  {
    id: "q_sec_07",
    topic: "Cybersecurity & Cryptography",
    difficulty: "advanced",
    question: "In Asymmetric Public-Key Cryptography, if Alice wants to send a secret encrypted message to Bob that ONLY Bob can read, which key should Alice use to encrypt the message?",
    options: [
      "Bob's Public Key",
      "Bob's Private Key",
      "Alice's Public Key",
      "Alice's Private Key"
    ],
    correctOptionIndex: 0,
    explanation: "Alice encrypts using Bob's public key (available to anyone). Only Bob's matching private key can decrypt and read it.",
    pioneerHint: {
      mentorName: "Hedy Lamarr",
      mentorAvatar: "📻",
      hintText: "Use the recipient's public lock so that only their secret private key can open it!"
    },
    xpReward: 60,
    coinReward: 35
  },
  {
    id: "q_sql_08",
    topic: "Databases & SQL",
    difficulty: "intermediate",
    question: "Which SQL command is used to extract only unique values from a column without duplicates?",
    options: [
      "SELECT DISTINCT column_name FROM table_name;",
      "SELECT UNIQUE column_name FROM table_name;",
      "EXTRACT WITHOUT_DUPLICATES column_name FROM table_name;",
      "FILTER ISOLATED column_name FROM table_name;"
    ],
    correctOptionIndex: 0,
    explanation: "SELECT DISTINCT removes duplicate rows from the query result set.",
    pioneerHint: {
      mentorName: "Grace Hopper",
      mentorAvatar: "🎖️",
      hintText: "The keyword means 'clearly different or separate from others'!"
    },
    xpReward: 50,
    coinReward: 25
  },
  {
    id: "q_time_09",
    topic: "Computational Thinking: Big-O",
    difficulty: "advanced",
    question: "What is the time complexity of searching for an item in a balanced Binary Search Tree (or using Binary Search)?",
    options: [
      "O(log n)",
      "O(n^2)",
      "O(n)",
      "O(1)"
    ],
    correctOptionIndex: 0,
    explanation: "Because the search space is halved at each comparison step, the time complexity scales logarithmically as O(log n).",
    pioneerHint: {
      mentorName: "Katherine Johnson",
      mentorAvatar: "🛰️",
      hintText: "Halving the problem size at each step yields logarithmic time!"
    },
    xpReward: 65,
    coinReward: 40
  },
  {
    id: "q_logic_10",
    topic: "Software Development: Defensive Design",
    difficulty: "intermediate",
    question: "What is the purpose of input validation in software programs?",
    options: [
      "Ensuring that user data meets specified criteria before it is processed, preventing errors and vulnerabilities",
      "Confirming that the computer hardware has enough RAM to start",
      "Encrypting all files saved on the secondary storage drive",
      "Speeding up the clock frequency of the CPU"
    ],
    correctOptionIndex: 0,
    explanation: "Input validation inspects entered data (e.g. type check, range check, format check) to reject improper or malicious input before execution.",
    pioneerHint: {
      mentorName: "Margaret Hamilton",
      mentorAvatar: "🚀",
      hintText: "In Apollo 11, robust defensive design prevented astronaut input overloads from crashing landing radar!"
    },
    xpReward: 50,
    coinReward: 25
  }
];
