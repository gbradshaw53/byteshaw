/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SystemCard } from './types';

/** "System Update" deck (the Chance equivalent) — text and effects recovered
 * directly from the original game's data. */
export const SYSTEM_UPDATE_CARDS: SystemCard[] = [
  { id: 'c1', title: 'Code Refactoring', text: 'You optimized an algorithm from O(N^2) to O(log N)! Server costs plummeted. Collect 100 Bits.', csConcept: 'Algorithmic Efficiency', action: { type: 'bits', amount: 100 } },
  { id: 'c2', title: 'Hotfix Deployment', text: 'Advance directly to START / REBOOT! Collect 200 Bits.', csConcept: 'System Bootstrapping', action: { type: 'move_to', targetIndex: 0 } },
  { id: 'c3', title: 'DDoS Attack Mitigated', text: 'Distributed Denial of Service flooded your server! Pay 50 Bits for cloud traffic filtering.', csConcept: 'Cyber Security (DDoS)', action: { type: 'bits', amount: -50 } },
  { id: 'c4', title: 'Take the Alan Turing Express', text: 'Board the Alan Turing Express train at Station 15. If you pass START, collect 200 Bits.', csConcept: 'Turing Machines & History', action: { type: 'move_to', targetIndex: 15 } },
  { id: 'c5', title: 'Infinite Recursion', text: 'Missing base case in your recursive function! Stack Overflow. Go directly to DEBUG CELL.', csConcept: 'Debugging & Recursion', action: { type: 'go_to_jail' } },
  { id: 'c6', title: 'Git Merge Conflict Resolved', text: 'Safely resolved conflicts without losing any code. You earned a 50 Bit pull-request bonus!', csConcept: 'Version Control', action: { type: 'bits', amount: 50 } },
  { id: 'c7', title: 'Microchip Maintenance', text: 'Thermal paste dried up! Pay 25 Bits for each Microchip and 100 Bits for each Mainframe.', csConcept: 'Hardware Maintenance', action: { type: 'repairs', perChip: 25, perMainframe: 100 } },
  { id: 'c8', title: 'Patch Released (Escape Debug)', text: 'Zero-Day Patch verified! Keep this card to get out of DEBUG CELL for free or use when needed.', csConcept: 'Software Patching', action: { type: 'get_out_of_jail' } },
  { id: 'c9', title: 'Fast Forward: Python Studio', text: 'Advance to Python Scripting Studio (Tile 29). If you pass START, collect 200 Bits.', csConcept: 'High-Level Languages', action: { type: 'move_to', targetIndex: 29 } },
  { id: 'c10', title: 'Binary Search Leap', text: 'Divided search range in half! Move forward 3 spaces.', csConcept: 'Binary Search Algorithm', action: { type: 'move_spaces', spaces: 3 } },
  { id: 'c11', title: 'Phishing Warning Quiz', text: 'You spotted an email with a suspicious link and misspelled domain! Answer a CS question for 75 Bits bonus.', csConcept: 'Cyber Security (Phishing)', action: { type: 'quiz', bonusBits: 75 } },
  { id: 'c12', title: 'CPU Overclocking Success', text: 'Liquid cooling installed successfully. Benchmark prize awarded: collect 150 Bits.', csConcept: 'Clock Speed & Hertz', action: { type: 'bits', amount: 150 } },
];

/** "Terminal Shell" deck (the Community Chest equivalent). */
export const TERMINAL_SHELL_CARDS: SystemCard[] = [
  { id: 'ch1', title: 'School Hackathon 1st Place', text: 'Your team built an awesome educational game in Python! Collect 150 Bits prize money.', csConcept: 'Software Development', action: { type: 'bits', amount: 150 } },
  { id: 'ch2', title: 'Open-Source Bug Bounty', text: 'You found an off-by-one error in a popular library! Collect 50 Bits from every other player.', csConcept: 'Open-Source Bug Bounty', action: { type: 'collect_from_players', amount: 50 } },
  { id: 'ch3', title: 'Corrupted USB Drive', text: 'You pulled out the USB flash drive without clicking "Eject Safely". Pay 50 Bits for recovery tool.', csConcept: 'Storage & Data Integrity', action: { type: 'bits', amount: -50 } },
  { id: 'ch4', title: 'Cloud Storage Subscription', text: 'Cloud backup auto-renewed for your photos and code repos. Pay 50 Bits.', csConcept: 'Cloud Storage', action: { type: 'bits', amount: -50 } },
  { id: 'ch5', title: 'Debug Token (Escape Cell)', text: 'Clean Unit Test Suite passed! This card gets you out of DEBUG CELL free.', csConcept: 'Automated Testing', action: { type: 'get_out_of_jail' } },
  { id: 'ch6', title: 'Turing Award Recognition', text: 'Your computational thinking paper was published! Collect 100 Bits.', csConcept: 'Computational Thinking', action: { type: 'bits', amount: 100 } },
  { id: 'ch7', title: 'Uncaught Exception in Production', text: 'Divided by zero in the live checkout cart! Go directly to DEBUG CELL.', csConcept: 'Runtime Errors', action: { type: 'go_to_jail' } },
  { id: 'ch8', title: 'Raspberry Pi Maker Fair', text: 'Sold your retro mini-arcade console at the school tech fair. Collect 100 Bits.', csConcept: 'Embedded Systems', action: { type: 'bits', amount: 100 } },
  { id: 'ch9', title: 'Bandwidth Upgrade Rebate', text: 'Government fiber voucher arrived in your inbox. Collect 50 Bits.', csConcept: 'Fiber Optic Networks', action: { type: 'bits', amount: 50 } },
  { id: 'ch10', title: 'Syntax Check Quiz', text: 'Teacher offers extra credit in Computer Science! Answer this KS3 question for 60 Bits.', csConcept: 'Python Syntax', action: { type: 'quiz', bonusBits: 60 } },
  { id: 'ch11', title: 'Anti-Virus License Renewal', text: 'Annual malware definitions database update. Pay 30 Bits.', csConcept: 'Malware & Antivirus', action: { type: 'bits', amount: -30 } },
  { id: 'ch12', title: 'Return to START / REBOOT', text: 'Clean cold boot cycle requested. Move directly to START and collect 200 Bits.', csConcept: 'System Bootstrapping', action: { type: 'move_to', targetIndex: 0 } },
];

export function drawRandomCard(deck: 'chance' | 'community_chest'): SystemCard {
  const pool = deck === 'chance' ? SYSTEM_UPDATE_CARDS : TERMINAL_SHELL_CARDS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function findCard(cardId: string): SystemCard | undefined {
  return SYSTEM_UPDATE_CARDS.find((c) => c.id === cardId) || TERMINAL_SHELL_CARDS.find((c) => c.id === cardId);
}
