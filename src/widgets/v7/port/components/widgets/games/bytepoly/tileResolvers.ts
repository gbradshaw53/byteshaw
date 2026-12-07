/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BoardTile, GameState, PlayerState } from './types';

/** Pure rent-maths helpers, split out of gameReducer.ts to keep that file
 * under the project's file-size limit. Mirrors classic Monopoly rules:
 * property rent doubles on an unimproved full colour set, station rent
 * scales with how many stations the owner holds, utility rent is a dice
 * multiplier. */

export function isOwnable(tile: BoardTile): boolean {
  return tile.kind === 'property' || tile.kind === 'station' || tile.kind === 'utility';
}

export function tileOwner(state: GameState, tileId: number): PlayerState | undefined {
  return state.players.find((p) => p.ownedTileIds.includes(tileId));
}

function ownedCountOfKind(state: GameState, owner: PlayerState, kind: 'station' | 'utility'): number {
  return owner.ownedTileIds.filter((id) => state.board.find((t) => t.id === id)?.kind === kind).length;
}

export function rentFor(state: GameState, tile: BoardTile, owner: PlayerState): number {
  if (tile.kind === 'property') {
    const tier = owner.tileUpgradeTiers[tile.id] || 0;
    if (tier > 0) return tile.rent?.[tier] ?? 0;
    const groupTiles = state.board.filter((t) => t.group === tile.group);
    const ownsWholeGroup = groupTiles.every((t) => owner.ownedTileIds.includes(t.id));
    const base = tile.rent?.[0] ?? 0;
    return ownsWholeGroup ? base * 2 : base;
  }
  if (tile.kind === 'station') {
    const count = ownedCountOfKind(state, owner, 'station');
    return tile.rent?.[Math.min(count, 4) - 1] ?? 0;
  }
  if (tile.kind === 'utility') {
    const count = ownedCountOfKind(state, owner, 'utility');
    const diceSum = state.lastRoll ? state.lastRoll[0] + state.lastRoll[1] : 0;
    return diceSum * (count >= 2 ? 10 : 4);
  }
  return 0;
}

/** Total Bits a player has sunk into "chip"/"mainframe" upgrades across all
 * their properties — used by the "Microchip Maintenance" repairs card. */
export function repairsCost(player: PlayerState, perChip: number, perMainframe: number): number {
  let chips = 0;
  let mainframes = 0;
  for (const tier of Object.values(player.tileUpgradeTiers)) {
    if (tier === 5) mainframes += 1;
    else if (tier >= 1) chips += tier;
  }
  return chips * perChip + mainframes * perMainframe;
}
