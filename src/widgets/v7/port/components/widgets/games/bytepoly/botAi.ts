/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DEBUG_CELL_FINE, MAX_UPGRADE_TIER } from './boardData';
import { isOwnable } from './tileResolvers';
import { GameAction, GameState, PlayerState } from './types';

/** A deliberately simple bot heuristic — shared by the single-player engine
 * (useByteGameEngine.ts) and the multiplayer host's bot-turn runner
 * (useByteGameMultiplayer.ts), so a bot behaves identically in both modes.
 * Keeps enough Bits in reserve to avoid going bankrupt on its own purchases,
 * and biases toward completing a colour group it's already invested in
 * rather than buying everything indiscriminately. */
const RESERVE_FLOOR = 200;
const BUY_CHANCE_WITHOUT_GROUP_PROGRESS = 0.7;

function findBot(state: GameState, botId: string): PlayerState {
  const bot = state.players.find((p) => p.id === botId);
  if (!bot) throw new Error(`BytePoly: bot '${botId}' not found`);
  return bot;
}

function decideBuy(state: GameState, bot: PlayerState): boolean {
  const tile = state.board[bot.position];
  if (!isOwnable(tile) || !tile.price) return false;
  if (bot.bits - tile.price < RESERVE_FLOOR) return false;
  if (tile.kind !== 'property') return true; // stations/utilities are always useful infrastructure
  const ownsOtherInGroup = tile.group ? bot.ownedTileIds.some((id) => state.board.find((t) => t.id === id)?.group === tile.group) : false;
  if (ownsOtherInGroup) return true;
  return Math.random() < BUY_CHANCE_WITHOUT_GROUP_PROGRESS;
}

function findUpgradeCandidate(state: GameState, bot: PlayerState): number | null {
  for (const tileId of bot.ownedTileIds) {
    const tile = state.board.find((t) => t.id === tileId);
    if (!tile || tile.kind !== 'property' || !tile.group || !tile.chipCost) continue;
    const groupTileIds = state.board.filter((t) => t.group === tile.group).map((t) => t.id);
    const ownsWholeGroup = groupTileIds.every((id) => bot.ownedTileIds.includes(id));
    const currentTier = bot.tileUpgradeTiers[tileId] || 0;
    if (ownsWholeGroup && currentTier < MAX_UPGRADE_TIER && bot.bits - tile.chipCost >= RESERVE_FLOOR) {
      return tileId;
    }
  }
  return null;
}

/** Returns the single next action a bot should take for whatever turnPhase
 * the game is currently in. Called repeatedly (once per phase transition)
 * until the bot's turn actually ends. */
export function decideBotAction(state: GameState, botId: string): GameAction {
  const bot = findBot(state, botId);

  switch (state.turnPhase) {
    case 'pre_roll':
      if (bot.inDebugCell && bot.getOutOfDebugCellCards > 0) return { type: 'use_debug_cell_card' };
      if (bot.inDebugCell && bot.bits > RESERVE_FLOOR + DEBUG_CELL_FINE) return { type: 'pay_debug_cell_fine' };
      return { type: 'roll_dice' };
    case 'awaiting_buy_decision':
      return decideBuy(state, bot) ? { type: 'buy_current_tile' } : { type: 'decline_buy' };
    case 'awaiting_card_ack':
      return { type: 'acknowledge_card' };
    case 'awaiting_quiz':
      return { type: 'answer_quiz', optionIndex: Math.floor(Math.random() * 4) };
    case 'post_roll': {
      const upgradeTileId = findUpgradeCandidate(state, bot);
      if (upgradeTileId !== null) return { type: 'upgrade_tile', tileId: upgradeTileId };
      return { type: 'end_turn' };
    }
    default:
      return { type: 'end_turn' };
  }
}

/** Whether an offered trade is worth a bot accepting — offered Bits value
 * must be at least 10% over the property's face price. Bots never INITIATE
 * trades in this pass (see the project plan); this is here so a future
 * trade-proposal UI has a ready heuristic to call. */
export function wouldBotAcceptTrade(propertyPrice: number, offeredBits: number): boolean {
  return offeredBits >= propertyPrice * 1.1;
}
