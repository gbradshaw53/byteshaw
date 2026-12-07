/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BoardTile, ColorGroup } from './types';

/** The authentic 40-tile BytePoly board (10 tiles per side, classic Monopoly
 * layout) — names, prices, rent schedules and CS notes recovered directly
 * from the original game's data, which survived minification intact even
 * though the UI code did not. GO is tile 0; DEBUG CELL (jail) is tile 10;
 * FREE WI-FI COMMONS (free parking) is tile 20; RUNTIME ERROR (go-to-jail)
 * is tile 30. */
export const BOARD_TILES: BoardTile[] = [
  { id: 0, name: 'START / REBOOT', kind: 'go', description: 'System restart point! Collect 200 Bits every time you pass or land here.', funFact: 'Rebooting clears temporary volatile RAM memory and reloads the OS kernel safely.', csCategory: 'System', icon: 'Power' },
  { id: 1, name: 'Keyboard & Mouse', kind: 'property', group: 'brown', price: 60, rent: [2, 10, 30, 90, 160, 250], chipCost: 50, description: 'Primary input devices allowing humans to feed letters, numbers, and coordinates into the computer.', funFact: 'Douglas Engelbart invented the computer mouse in 1964 out of wood with two metal wheels.', csCategory: 'Hardware', icon: 'Keyboard' },
  { id: 2, name: 'System Update', kind: 'chance', description: 'A surprise patch or software event! Draw a System Update card.', csCategory: 'System', icon: 'Sparkles' },
  { id: 3, name: 'Webcam & Mic', kind: 'property', group: 'brown', price: 60, rent: [4, 20, 60, 180, 320, 450], chipCost: 50, description: 'Multimedia input hardware capturing analog light and sound waves and digitizing them into binary samples.', funFact: 'The first webcam was created at Cambridge University in 1991 just to check if the coffee pot was full!', csCategory: 'Hardware', icon: 'Video' },
  { id: 4, name: 'Bandwidth Tax', kind: 'tax', taxAmount: 100, description: 'Excessive 4K video streaming consumed ISP allowance. Pay 100 Bits ISP penalty fee.', funFact: 'Bandwidth measures the maximum rate of data transfer across a network connection per second.', csCategory: 'Networks', icon: 'Receipt' },
  { id: 5, name: 'Ada Lovelace Station', shortName: 'Ada Lovelace', kind: 'station', price: 200, rent: [25, 50, 100, 200], description: 'Honoring Ada Lovelace (1815-1852), who wrote the first algorithm intended for Charles Babbage’s Mechanical Engine.', funFact: 'Ada envisioned computers doing more than just calculations, such as composing complex scientific music.', csCategory: 'Tech Pioneers', icon: 'Cpu' },
  { id: 6, name: 'RAM (Random Access)', shortName: 'RAM Memory', kind: 'property', group: 'light_blue', price: 100, rent: [6, 30, 90, 270, 400, 550], chipCost: 50, description: 'Super-fast, volatile primary memory holding currently open apps and data. Wipes completely on power down.', funFact: 'Data in RAM can be read in roughly 15 to 20 nanoseconds — thousands of times faster than hard drives!', csCategory: 'Hardware', icon: 'Layers' },
  { id: 7, name: 'Terminal Shell', kind: 'community_chest', description: 'Open-source community events and command-line scripts! Draw a Terminal Shell card.', csCategory: 'Software', icon: 'Terminal' },
  { id: 8, name: 'SSD Flash Storage', kind: 'property', group: 'light_blue', price: 100, rent: [6, 30, 90, 270, 400, 550], chipCost: 50, description: 'Non-volatile secondary storage using flash memory cells with no moving parts to keep files permanently.', funFact: 'Unlike old spinning HDDs, SSDs can withstand physical bumps and boot up laptops in under 5 seconds.', csCategory: 'Hardware', icon: 'HardDrive' },
  { id: 9, name: 'Central Processing Unit', shortName: 'CPU Processor', kind: 'property', group: 'light_blue', price: 120, rent: [8, 40, 100, 300, 450, 600], chipCost: 50, description: 'The brain of the computer executing billions of Fetch-Decode-Execute cycles every single second.', funFact: 'A modern CPU clocked at 3.5 GHz performs 3.5 billion cycles every second inside a silicon chip smaller than a coin!', csCategory: 'Hardware', icon: 'Cpu' },
  { id: 10, name: 'DEBUG CELL', kind: 'jail', description: 'Trapped in an infinite loop! Players here must roll doubles, pay 50 Bits, or answer a CS Debug Challenge to escape.', funFact: 'In 1947, Grace Hopper found an actual moth stuck inside the Mark II computer relay, coining the term "computer bug"!', csCategory: 'Programming', icon: 'Bug' },
  { id: 11, name: 'Binary Bit & Byte', kind: 'property', group: 'pink', price: 140, rent: [10, 50, 150, 450, 625, 750], chipCost: 100, description: 'The universal language of computers: 1s (high voltage) and 0s (low voltage). 8 bits = 1 byte.', funFact: 'One byte can store 256 different combinations (0 to 255), enough for a single letter of text.', csCategory: 'Data & Binary', icon: 'Binary' },
  { id: 12, name: 'Power Supply Unit', shortName: 'PSU Utility', kind: 'utility', price: 150, description: 'Converts alternating wall current (AC) into steady, safe direct current (DC) for delicate silicon components.', funFact: 'A power surge without a surge protector or good PSU can instantly fry motherboard capacitors.', csCategory: 'Hardware', icon: 'Zap' },
  { id: 13, name: 'ASCII Text Encoding', shortName: 'ASCII Codes', kind: 'property', group: 'pink', price: 140, rent: [10, 50, 150, 450, 625, 750], chipCost: 100, description: 'American Standard Code for Information Interchange: maps binary numbers 0-127 to English letters and symbols.', funFact: 'In ASCII, uppercase "A" is binary 01000001 (denary 65), and lowercase "a" is 97 (difference of 32)!', csCategory: 'Data & Binary', icon: 'Code2' },
  { id: 14, name: 'Logic Gates (AND/OR)', shortName: 'Logic Gates', kind: 'property', group: 'pink', price: 160, rent: [12, 60, 180, 500, 700, 900], chipCost: 100, description: 'Physical building blocks made of microscopic transistors performing Boolean logic: AND, OR, and NOT.', funFact: 'An AND gate only outputs 1 when BOTH inputs are 1. An OR gate outputs 1 if AT LEAST ONE input is 1.', csCategory: 'Data & Binary', icon: 'Split' },
  { id: 15, name: 'Alan Turing Express', shortName: 'Alan Turing', kind: 'station', price: 200, rent: [25, 50, 100, 200], description: 'Honoring Alan Turing (1912-1954), pioneer of computer science, artificial intelligence, and the Turing Machine.', funFact: 'Turing helped crack the Nazi Enigma cipher at Bletchley Park, saving millions of lives during World War II.', csCategory: 'Tech Pioneers', icon: 'Cpu' },
  { id: 16, name: 'Decomposition Hub', kind: 'property', group: 'orange', price: 180, rent: [14, 70, 200, 550, 750, 950], chipCost: 100, description: 'Key computational thinking skill: breaking a large, intimidating problem down into smaller, manageable sub-problems.', funFact: 'When programmers build a 3D game, they decompose it into physics, graphics, AI, and sound subsystems.', csCategory: 'Algorithms', icon: 'Boxes' },
  { id: 17, name: 'Terminal Shell', kind: 'community_chest', description: 'Open-source community events and command-line scripts! Draw a Terminal Shell card.', csCategory: 'Software', icon: 'Terminal' },
  { id: 18, name: 'Pattern Recognition', kind: 'property', group: 'orange', price: 180, rent: [14, 70, 200, 550, 750, 950], chipCost: 100, description: 'Looking for similarities, repeating trends, and common characteristics between different problems.', funFact: 'Facial recognition apps use pattern recognition to identify distances between eyes, nose, and jawlines.', csCategory: 'Algorithms', icon: 'Eye' },
  { id: 19, name: 'Algorithmic Thinking', kind: 'property', group: 'orange', price: 200, rent: [16, 80, 220, 600, 800, 1000], chipCost: 100, description: 'Developing precise, step-by-step instructions (recipes) that a machine can execute without ambiguity.', funFact: 'Algorithms are commonly planned using flowcharts with diamond decision shapes and rectangular process steps.', csCategory: 'Algorithms', icon: 'GitPullRequest' },
  { id: 20, name: 'FREE WI-FI COMMONS', kind: 'free_parking', description: 'Open-source community cafe! Rest your CPU and collect any accrued Bug Bounty fees.', funFact: 'Open source software like Linux, Python, and Chromium allows anyone to inspect and contribute code for free.', csCategory: 'Software', icon: 'Wifi' },
  { id: 21, name: 'Variables & Constants', kind: 'property', group: 'red', price: 220, rent: [18, 90, 250, 700, 875, 1050], chipCost: 150, description: 'Named memory containers in code holding data values. Variables can change; constants remain locked.', funFact: 'Common data types include integers (whole numbers), floats (decimals), strings (text), and booleans (true/false).', csCategory: 'Programming', icon: 'Variable' },
  { id: 22, name: 'System Update', kind: 'chance', description: 'A surprise patch or software event! Draw a System Update card.', csCategory: 'System', icon: 'Sparkles' },
  { id: 23, name: 'Selection (IF / ELSE)', kind: 'property', group: 'red', price: 220, rent: [18, 90, 250, 700, 875, 1050], chipCost: 150, description: 'Conditional decision-making allowing programs to branch into different paths based on whether a condition is true.', funFact: 'Example: IF score >= 50 THEN print("Pass") ELSE print("Revise and try again!")', csCategory: 'Programming', icon: 'GitBranch' },
  { id: 24, name: 'Loops & Iteration', kind: 'property', group: 'red', price: 240, rent: [20, 100, 300, 750, 925, 1100], chipCost: 150, description: 'Repeating a block of code multiple times without copy-pasting: FOR loops (fixed count) and WHILE loops (condition).', funFact: 'Writing a loop saves hundreds of lines of code and reduces human typographical errors.', csCategory: 'Programming', icon: 'Repeat' },
  { id: 25, name: 'Grace Hopper Junction', shortName: 'Grace Hopper', kind: 'station', price: 200, rent: [25, 50, 100, 200], description: 'Honoring Rear Admiral Grace Hopper (1906-1992), who developed the first compiler and created English-like code.', funFact: 'Hopper famously handed out 30cm pieces of wire to show military generals how far light travels in one nanosecond!', csCategory: 'Tech Pioneers', icon: 'Cpu' },
  { id: 26, name: 'Functions & Methods', kind: 'property', group: 'yellow', price: 260, rent: [22, 110, 330, 800, 975, 1150], chipCost: 150, description: 'Reusable blocks of code that take parameters, perform a calculation or action, and return a result.', funFact: 'In Python, we declare a function using the keyword "def", e.g., def calculate_area(w, h): return w * h.', csCategory: 'Software', icon: 'Puzzle' },
  { id: 27, name: 'Compilers & Interpreters', kind: 'property', group: 'yellow', price: 260, rent: [22, 110, 330, 800, 975, 1150], chipCost: 150, description: 'Translators converting human-readable high-level code (Python, Java) into raw machine binary (0s and 1s).', funFact: 'Compilers translate the whole program at once before running; interpreters translate line by line as it runs.', csCategory: 'Software', icon: 'FileCode' },
  { id: 28, name: 'Fiber-Optic Backbone', shortName: 'Fiber Cable', kind: 'utility', price: 150, description: 'Ultra-fast data transmission cabling sending pulses of laser light through flexible glass fibers at near the speed of light.', funFact: 'Submarine fiber-optic cables on the ocean floor carry over 95% of all transcontinental internet traffic!', csCategory: 'Networks', icon: 'Globe' },
  { id: 29, name: 'Python Studio', kind: 'property', group: 'yellow', price: 280, rent: [24, 120, 360, 850, 1025, 1200], chipCost: 150, description: 'One of the world’s most popular programming languages: readable syntax, great for robotics, web, and AI.', funFact: 'Python was named after the comedy show "Monty Python’s Flying Circus", not the slithering snake!', csCategory: 'Software', icon: 'TerminalSquare' },
  { id: 30, name: 'RUNTIME ERROR', kind: 'go_to_jail', description: 'Unhandled null pointer exception! Crash! Go directly to Debug Cell. Do not pass START, do not collect 200 Bits.', funFact: 'A runtime error happens while a program is running (like dividing by zero), unlike syntax errors found earlier.', csCategory: 'Programming', icon: 'AlertTriangle' },
  { id: 31, name: 'Local Area Network', shortName: 'LAN Network', kind: 'property', group: 'green', price: 300, rent: [26, 130, 390, 900, 1100, 1275], chipCost: 200, description: 'A computer network spanning a small geographical area, such as your school building, classroom, or home.', funFact: 'Most school LANs connect devices using Ethernet cables or wireless Wi-Fi routers through a central switch.', csCategory: 'Networks', icon: 'Network' },
  { id: 32, name: 'Routers & Packets', kind: 'property', group: 'green', price: 300, rent: [26, 130, 390, 900, 1100, 1275], chipCost: 200, description: 'Hardware directing data packets across different networks using IP addresses to find the optimal pathway.', funFact: 'When you view a photo online, it is sliced into hundreds of tiny packets that travel different routes and reassemble!', csCategory: 'Networks', icon: 'Router' },
  { id: 33, name: 'Terminal Shell', kind: 'community_chest', description: 'Open-source community events and command-line scripts! Draw a Terminal Shell card.', csCategory: 'Software', icon: 'Terminal' },
  { id: 34, name: 'Cloud Data Center', kind: 'property', group: 'green', price: 320, rent: [28, 150, 450, 1000, 1200, 1400], chipCost: 200, description: 'Massive warehouses packed with thousands of servers providing on-demand storage, computing power, and backups.', funFact: '"The Cloud" is not floating in the sky — it is physical hardware in climate-controlled centers all around the globe!', csCategory: 'Networks', icon: 'Cloud' },
  { id: 35, name: 'Tim Berners-Lee Gateway', shortName: 'Berners-Lee', kind: 'station', price: 200, rent: [25, 50, 100, 200], description: 'Honoring Sir Tim Berners-Lee, who invented the World Wide Web in 1989, including HTML, HTTP, and URLs.', funFact: 'Sir Tim made the World Wide Web free and open for everyone in the world without patenting it or charging royalties.', csCategory: 'Tech Pioneers', icon: 'Globe' },
  { id: 36, name: 'System Update', kind: 'chance', description: 'A surprise patch or software event! Draw a System Update card.', csCategory: 'System', icon: 'Sparkles' },
  { id: 37, name: 'Firewall & Encryption', shortName: 'Firewall Vault', kind: 'property', group: 'dark_blue', price: 350, rent: [35, 175, 500, 1100, 1300, 1500], chipCost: 200, description: 'Defensive barrier monitoring network traffic and cryptographic algorithms scrambling private text into ciphertext.', funFact: 'Without encryption, anyone on the same public Wi-Fi could read your passwords and messages in plain text!', csCategory: 'Cyber Security', icon: 'Shield' },
  { id: 38, name: 'Bug Bounty Fine', kind: 'tax', taxAmount: 75, description: 'Security breach detected! Pay 75 Bits to hire an ethical hacker and patch the vulnerability.', funFact: 'A "Zero-Day" is a flaw that software creators have had 0 days to fix because it was discovered by attackers first.', csCategory: 'Cyber Security', icon: 'ShieldAlert' },
  { id: 39, name: 'Cyber Defense Center', shortName: 'Cyber Defense', kind: 'property', group: 'dark_blue', price: 400, rent: [50, 200, 600, 1400, 1700, 2000], chipCost: 200, description: 'State-of-the-art cybersecurity headquarters protecting critical digital infrastructure from phishing and malware.', funFact: 'Using Two-Factor Authentication (2FA) blocks over 99% of automated account takeover attacks!', csCategory: 'Cyber Security', icon: 'Lock' },
];

export const BOARD_SIZE = BOARD_TILES.length;

export const GROUP_LABELS: Record<ColorGroup, string> = {
  brown: 'Hardware (Peripherals)',
  light_blue: 'Hardware (Core)',
  pink: 'Data & Binary',
  orange: 'Algorithms',
  red: 'Programming',
  yellow: 'Software',
  green: 'Networks',
  dark_blue: 'Cyber Security',
};

export const GROUP_COLORS: Record<ColorGroup, { bg: string; text: string; border: string }> = {
  brown: { bg: 'bg-amber-900', text: 'text-amber-100', border: 'border-amber-700' },
  light_blue: { bg: 'bg-sky-400', text: 'text-sky-950', border: 'border-sky-300' },
  pink: { bg: 'bg-fuchsia-500', text: 'text-fuchsia-50', border: 'border-fuchsia-400' },
  orange: { bg: 'bg-orange-500', text: 'text-orange-50', border: 'border-orange-400' },
  red: { bg: 'bg-red-600', text: 'text-red-50', border: 'border-red-500' },
  yellow: { bg: 'bg-yellow-400', text: 'text-yellow-950', border: 'border-yellow-300' },
  green: { bg: 'bg-emerald-500', text: 'text-emerald-50', border: 'border-emerald-400' },
  dark_blue: { bg: 'bg-blue-800', text: 'text-blue-50', border: 'border-blue-600' },
};

// ---- Game constants, recovered from the original build's config defaults ----
export const STARTING_BITS = 1500;
export const GO_BONUS = 200;
export const DEBUG_CELL_FINE = 50;
export const DEBUG_CELL_MAX_TURNS = 3;
export const QUIZ_DISCOUNT_PERCENT = 20;
export const MAX_DOUBLES_BEFORE_SEGFAULT = 3;
export const DEFAULT_MAX_ROUNDS = 15;
export const MAX_LOG_ENTRIES = 60;
export const MAX_UPGRADE_TIER = 5; // 4 "chips" + 1 "mainframe"
