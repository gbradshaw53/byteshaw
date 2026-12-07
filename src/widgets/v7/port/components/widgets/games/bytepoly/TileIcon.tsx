/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  AlertTriangle, Binary, Boxes, Bug, Cloud, Code2, Cpu, Eye, FileCode, GitBranch,
  GitPullRequest, Globe, HardDrive, Keyboard, Layers, Lock, Network, Power, Puzzle,
  Receipt, Repeat, Router, Shield, ShieldAlert, Sparkles, Split, Terminal,
  TerminalSquare, Variable, Video, Wifi, Zap, HelpCircle, LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  AlertTriangle, Binary, Boxes, Bug, Cloud, Code2, Cpu, Eye, FileCode, GitBranch,
  GitPullRequest, Globe, HardDrive, Keyboard, Layers, Lock, Network, Power, Puzzle,
  Receipt, Repeat, Router, Shield, ShieldAlert, Sparkles, Split, Terminal,
  TerminalSquare, Variable, Video, Wifi, Zap,
};

/** Renders the lucide-react icon named on a BoardTile/SystemCard — the names
 * are the originals recovered from the game's data, so this is just a
 * lookup with a safe fallback for anything unrecognized. */
export function TileIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] || HelpCircle;
  return <Icon className={className} />;
}
