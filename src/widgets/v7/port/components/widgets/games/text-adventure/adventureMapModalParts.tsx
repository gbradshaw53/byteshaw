// Split out of AdventureMapModal.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Compass,
  MapPin,
  X,
  Cpu,
  Radio,
  Layers,
  Database,
  ShieldAlert,
  Sparkles,
  Lock,
  CheckCircle2,
  Navigation,
  ArrowRight,
  Route,
  Zap,
  Crosshair,
  Radar,
  Scan,
  EyeOff,
  Eye
} from 'lucide-react';
import { CharacterProfile, TextAdventureData, StoryLogEntry } from './types';


export interface AdventureMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  adventureData: TextAdventureData;
  character: CharacterProfile;
  currentChapterId: string;
  locationName: string;
  storyLog?: StoryLogEntry[];
  onTravelAction: (actionText: string) => void;
}

export interface SectorInfo {
  id: string;
  weekNumber: number;
  title: string;
  subTitle: string;
  curriculumTheme: string;
  icon: typeof Cpu;
  color: string;
  accentBorder: string;
  glowColor: string;
  bgGradient: string;
  description: string;
  chambers: {
    name: string;
    description: string;
    challenge: string;
    unlocked: boolean;
  }[];
  guardian: string;
}

export const SECTOR_TOPOLOGY: SectorInfo[] = [
  {
    id: 'ch-week1',
    weekNumber: 1,
    title: 'Silicon Gates',
    subTitle: 'Hardware & Logic Architecture',
    curriculumTheme: 'Boolean Logic (AND, OR, NOT, XOR), ALU & Accumulator',
    icon: Cpu,
    color: 'text-amber-400',
    accentBorder: 'border-amber-500/50',
    glowColor: 'shadow-amber-500/20',
    bgGradient: 'from-amber-950/40 to-slate-900/90',
    description: 'The foundation layer of the Mainframe. Towering silicone monoliths pulse with binary clock signals and high-voltage logic gates.',
    guardian: 'ALU-9000 Logic Sentinel',
    chambers: [
      { name: 'Silicon Core Chamber', description: 'The glowing heart where clock cycles originate.', challenge: 'Transistor calibration', unlocked: true },
      { name: 'Logic Gate Crossroads', description: 'Crossroads divided by giant AND, OR, and XOR forcefields.', challenge: 'Boolean gate puzzle', unlocked: true },
      { name: 'ALU Accumulator Vault', description: 'High-speed storage calculating arithmetic operations.', challenge: 'Register balancing', unlocked: true },
      { name: 'Bus Conduit Alpha', description: 'A rushing stream of 64-bit parallel data buses.', challenge: 'Bus synchronization', unlocked: true }
    ]
  },
  {
    id: 'ch-week2',
    weekNumber: 2,
    title: 'Packet Highway',
    subTitle: 'Network Protocols & Routing',
    curriculumTheme: 'TCP/IP, Subnet Masks, DNS Resolution & Firewalls',
    icon: Radio,
    color: 'text-cyan-400',
    accentBorder: 'border-cyan-500/50',
    glowColor: 'shadow-cyan-500/20',
    bgGradient: 'from-cyan-950/40 to-slate-900/90',
    description: 'A neon-illuminated expressway of light where data packets zip across fiber channels between distributed subnet nodes.',
    guardian: 'Hydraware DDoS Behemoth',
    chambers: [
      { name: 'Subnet Gateway Node', description: 'The boundary station filtering IP addresses.', challenge: 'IP CIDR routing', unlocked: true },
      { name: 'DNS Resolution Chamber', description: 'Crystalline archive translating domain names to IP addresses.', challenge: 'Cache poisoning cleanse', unlocked: true },
      { name: 'TCP Handshake Sanctum', description: 'Synchronized chamber requiring 3-way SYN-ACK alignment.', challenge: 'Three-way handshake', unlocked: true },
      { name: 'Firewall Perimeter', description: 'Thermal perimeter blocking unauthorized protocol ports.', challenge: 'Port rule configuration', unlocked: true }
    ]
  },
  {
    id: 'ch-week3',
    weekNumber: 3,
    title: 'Memory Heap',
    subTitle: 'Data Structures & Binary Search Trees',
    curriculumTheme: 'Stack, Heap Allocation, BST Traversal & Graph Nodes',
    icon: Layers,
    color: 'text-purple-400',
    accentBorder: 'border-purple-500/50',
    glowColor: 'shadow-purple-500/20',
    bgGradient: 'from-purple-950/40 to-slate-900/90',
    description: 'A boundless crystalline library of balanced binary trees, heap allocators, and pointer matrices suspended in deep cyberspace.',
    guardian: 'NullPointer Phantom & Stack Leviathan',
    chambers: [
      { name: 'Binary Tree Grove', description: 'A labyrinth of root nodes branching left (smaller) and right (larger).', challenge: 'In-order traversal', unlocked: true },
      { name: 'Call Stack Citadel', description: 'Tower of LIFO frames that crumble if overloaded.', challenge: 'Recursion depth limit', unlocked: true },
      { name: 'Dynamic Heap Reservoir', description: 'Liquid memory pools allocating byte blocks dynamically.', challenge: 'Garbage collection cycle', unlocked: true },
      { name: 'Hash Map Matrix', description: 'O(1) indexed chambers connected through modulus algorithms.', challenge: 'Collision resolution', unlocked: true }
    ]
  },
  {
    id: 'ch-week4',
    weekNumber: 4,
    title: 'AI Core Sanctum',
    subTitle: 'Algorithmic Synthesis & Neural Nexus',
    curriculumTheme: 'Decomposition, Search Optimization (Al & Dijkstra), Neural Weights',
    icon: Database,
    color: 'text-emerald-400',
    accentBorder: 'border-emerald-500/50',
    glowColor: 'shadow-emerald-500/20',
    bgGradient: 'from-emerald-950/40 to-slate-900/90',
    description: 'The highest echelon of the digital realm. Synaptic matrices and hyper-parameters converge around the autonomous neural processor.',
    guardian: 'NEXUS-PRIME Autonomous Core',
    chambers: [
      { name: 'Neural Weight Chamber', description: 'Billions of floating-point neurons calculating loss functions.', challenge: 'Gradient descent optimization', unlocked: true },
      { name: 'Heuristic Search Labyrinth', description: 'Multi-dimensional maze navigated using A* pathfinding.', challenge: 'Shortest path derivation', unlocked: true },
      { name: 'Algorithmic Singularity', description: 'The nexus where code writes code in real-time.', challenge: 'Decomposition synthesis', unlocked: true },
      { name: 'Sanctum Vault', description: 'The chamber holding the prime decryption key.', challenge: 'Final mainframe reboot', unlocked: true }
    ]
  }
];

