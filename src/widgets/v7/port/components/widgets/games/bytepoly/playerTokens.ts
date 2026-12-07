/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PlayerToken } from './types';

/** The original game's 8 classic-Monopoly-style player tokens. We use emoji
 * rather than the original's photographic token art (stock imagery whose
 * licensing we can't verify for redistribution), matched to the same names
 * and accent colours. */
export const PLAYER_TOKENS: PlayerToken[] = [
  { id: 'dog', name: 'Scottie Dog', emoji: '🐕', bgHex: '#f59e0b' },
  { id: 'roadster', name: 'Classic Roadster', emoji: '🏎️', bgHex: '#06b6d4' },
  { id: 'tophat', name: 'Vintage Top Hat', emoji: '🎩', bgHex: '#a855f7' },
  { id: 'robot', name: 'RoboByte', emoji: '🤖', bgHex: '#10b981' },
  { id: 'thimble', name: 'Silver Thimble', emoji: '🧵', bgHex: '#f43f5e' },
  { id: 'boot', name: 'Iron Boot', emoji: '👢', bgHex: '#ea580c' },
  { id: 'wheelbarrow', name: 'Wheelbarrow', emoji: '🛒', bgHex: '#3b82f6' },
  { id: 'cowboy', name: 'Wild Cowboy', emoji: '🤠', bgHex: '#ef4444' },
];

export function tokenFor(tokenId: string | undefined): PlayerToken {
  return PLAYER_TOKENS.find((t) => t.id === tokenId) || PLAYER_TOKENS[0];
}
