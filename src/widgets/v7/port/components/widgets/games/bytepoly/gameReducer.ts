/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BOARD_TILES, BOARD_SIZE, DEBUG_CELL_FINE, DEBUG_CELL_MAX_TURNS, GO_BONUS, STARTING_BITS, MAX_DOUBLES_BEFORE_SEGFAULT, MAX_LOG_ENTRIES, MAX_UPGRADE_TIER, QUIZ_DISCOUNT_PERCENT, DEFAULT_MAX_ROUNDS } from './boardData';
import { drawRandomCard, findCard } from './cardDecks';
import { drawRandomQuizQuestion, findQuizQuestion } from './quizBank';
import { isOwnable, tileOwner, rentFor, repairsCost } from './tileResolvers';
import { GameAction, GameState, PlayerState, BoardTile, UpgradeTier } from './types';

/** Pure, deterministic-apart-from-dice-rolls game logic — the single source
 * of truth for both the single-player engine (useByteGameEngine.ts) and the
 * multiplayer host's turn resolver (useByteGameMultiplayer.ts). Mortgaging
 * and trading remain out of scope for this pass (see the project plan). */

const DEBUG_CELL_TILE_ID = BOARD_TILES.find((t) => t.kind === 'jail')!.id;

export function createPlayer(id: string, name: string, isBot: boolean, tokenId: string, botPersona?: PlayerState['botPersona']): PlayerState {
  return {
    id, name, isBot, botPersona, tokenId,
    bits: STARTING_BITS,
    position: 0,
    ownedTileIds: [],
    tileUpgradeTiers: {},
    inDebugCell: false,
    debugCellTurnsLeft: 0,
    getOutOfDebugCellCards: 0,
    isBankrupt: false,
    consecutiveDoubles: 0,
  };
}

export function createInitialGameState(players: PlayerState[], maxRounds = DEFAULT_MAX_ROUNDS): GameState {
  return {
    board: BOARD_TILES, players, turnOrder: players.map((p) => p.id), currentTurnIndex: 0,
    round: 1, maxRounds, lastRoll: null, bountyPot: 0, status: 'active', winnerId: null,
    turnPhase: 'pre_roll', pendingCardId: null, pendingQuiz: null, log: [],
  };
}

function addLog(state: GameState, playerId: string, message: string): GameState {
  const entry = { id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, round: state.round, turnPlayerId: playerId, message, at: Date.now() };
  return { ...state, log: [entry, ...state.log].slice(0, MAX_LOG_ENTRIES) };
}

function netWorth(state: GameState, player: PlayerState): number {
  const propertyValue = player.ownedTileIds.reduce((sum, tileId) => {
    const tile = state.board.find((t) => t.id === tileId);
    const tier = player.tileUpgradeTiers[tileId] || 0;
    const upgradeSpend = tile?.chipCost ? tile.chipCost * tier : 0;
    return sum + (tile?.price || 0) + upgradeSpend;
  }, 0);
  return player.bits + propertyValue;
}

function activePlayer(state: GameState): PlayerState {
  const id = state.turnOrder[state.currentTurnIndex];
  const player = state.players.find((p) => p.id === id);
  if (!player) throw new Error(`BytePoly: active player '${id}' not found`);
  return player;
}

function updatePlayer(state: GameState, playerId: string, patch: Partial<PlayerState>): GameState {
  return { ...state, players: state.players.map((p) => (p.id === playerId ? { ...p, ...patch } : p)) };
}

/** Deducts `amount` from a player's Bits. If they can't cover it (no
 * mortgaging/liquidation in this pass), they go bankrupt immediately: their
 * tiles return to the bank and they drop out of the turn rotation, but stay
 * visible in `players` for the final standings. */
function chargePlayer(state: GameState, playerId: string, amount: number, reason: string): GameState {
  const player = state.players.find((p) => p.id === playerId)!;
  if (player.bits >= amount) return updatePlayer(state, playerId, { bits: player.bits - amount });
  let next = updatePlayer(state, playerId, { bits: 0, isBankrupt: true, ownedTileIds: [], tileUpgradeTiers: {} });
  next = addLog(next, playerId, `${player.name} went bankrupt (${reason}) — their Hardware Assets return to the bank.`);
  return checkForGameEnd(next);
}

function creditPlayer(state: GameState, playerId: string, amount: number): GameState {
  const player = state.players.find((p) => p.id === playerId)!;
  return updatePlayer(state, playerId, { bits: player.bits + amount });
}

function checkForGameEnd(state: GameState): GameState {
  const solvent = state.players.filter((p) => !p.isBankrupt);
  if (solvent.length <= 1 && state.status === 'active') return { ...state, status: 'ended', winnerId: solvent[0]?.id || null };
  return state;
}

function moveToDebugCell(state: GameState, playerId: string, reason: string): GameState {
  let next = updatePlayer(state, playerId, { position: DEBUG_CELL_TILE_ID, inDebugCell: true, debugCellTurnsLeft: DEBUG_CELL_MAX_TURNS, consecutiveDoubles: 0 });
  const player = next.players.find((p) => p.id === playerId)!;
  return addLog(next, playerId, `${player.name} ${reason} and was sent to the Debug Cell.`);
}

/** Moves a player forward by `steps` tiles (wrapping the board), granting
 * the GO bonus once if they passed or landed on it. */
function movePlayer(state: GameState, playerId: string, steps: number): { state: GameState; landedTile: BoardTile } {
  const player = state.players.find((p) => p.id === playerId)!;
  const newPosition = (player.position + steps) % BOARD_SIZE;
  const passedGo = newPosition < player.position || newPosition === 0;
  let next = updatePlayer(state, playerId, { position: newPosition });
  if (passedGo) {
    next = creditPlayer(next, playerId, GO_BONUS);
    next = addLog(next, playerId, `${player.name} passed GO and collected ${GO_BONUS} Bits.`);
  }
  return { state: next, landedTile: state.board[newPosition] };
}

function resolveLandedTile(state: GameState, playerId: string, tile: BoardTile): GameState {
  const player = state.players.find((p) => p.id === playerId)!;

  if (isOwnable(tile)) {
    const owner = tileOwner(state, tile.id);
    if (!owner) {
      const canAfford = player.bits >= (tile.price || 0);
      return { ...state, turnPhase: canAfford ? 'awaiting_buy_decision' : 'post_roll' };
    }
    if (owner.id === playerId) return { ...state, turnPhase: 'post_roll' };
    const rent = rentFor(state, tile, owner);
    let next = chargePlayer(state, playerId, rent, `rent on ${tile.name}`);
    if (!next.players.find((p) => p.id === playerId)!.isBankrupt) {
      next = creditPlayer(next, owner.id, rent);
      next = addLog(next, playerId, `${player.name} paid ${rent} Bits rent to ${owner.name} for ${tile.name}.`);
    }
    return { ...next, turnPhase: 'post_roll' };
  }

  if (tile.kind === 'chance' || tile.kind === 'community_chest') {
    const card = drawRandomCard(tile.kind === 'chance' ? 'chance' : 'community_chest');
    return { ...state, turnPhase: 'awaiting_card_ack', pendingCardId: card.id };
  }

  if (tile.kind === 'go_to_jail') {
    return { ...moveToDebugCell(state, playerId, 'crashed with a runtime error'), turnPhase: 'post_roll' };
  }

  if (tile.kind === 'free_parking') {
    const pot = state.bountyPot;
    let next = creditPlayer(state, playerId, pot);
    next = addLog(next, playerId, `${player.name} connected to Free Wi-Fi and collected the ${pot}-Bit Bounty Pot.`);
    return { ...next, bountyPot: 0, turnPhase: 'post_roll' };
  }

  if (tile.kind === 'tax') {
    const amount = tile.taxAmount || 0;
    let next = chargePlayer(state, playerId, amount, tile.name);
    if (!next.players.find((p) => p.id === playerId)!.isBankrupt) {
      next = addLog(next, playerId, `${player.name} paid ${amount} Bits (${tile.name}) — added to the Bounty Pot.`);
    }
    return { ...next, bountyPot: next.bountyPot + amount, turnPhase: 'post_roll' };
  }

  // 'go' and 'jail' (just visiting) tiles need nothing further.
  return { ...state, turnPhase: 'post_roll' };
}

/** After a buy/decline/card-ack settles, doubles grant the SAME player
 * another roll (classic Monopoly rule) unless that would be their 3rd
 * consecutive double, which is handled separately in handleRollDice. */
function settleAfterDecision(state: GameState): GameState {
  const player = activePlayer(state);
  const isDouble = state.lastRoll !== null && state.lastRoll[0] === state.lastRoll[1];
  if (isDouble && player.consecutiveDoubles < MAX_DOUBLES_BEFORE_SEGFAULT) {
    return { ...state, turnPhase: 'pre_roll', pendingCardId: null, pendingQuiz: null };
  }
  return { ...state, turnPhase: 'post_roll', pendingCardId: null, pendingQuiz: null };
}

function handleRollDice(state: GameState): GameState {
  const player = activePlayer(state);
  const d1 = 1 + Math.floor(Math.random() * 6);
  const d2 = 1 + Math.floor(Math.random() * 6);
  const isDouble = d1 === d2;
  let next: GameState = { ...state, lastRoll: [d1, d2] };

  if (player.inDebugCell) {
    if (isDouble) {
      next = updatePlayer(next, player.id, { inDebugCell: false, debugCellTurnsLeft: 0 });
      next = addLog(next, player.id, `${player.name} rolled doubles and escaped the Debug Cell!`);
      const moved = movePlayer(next, player.id, d1 + d2);
      return { ...resolveLandedTile(moved.state, player.id, moved.landedTile) };
    }
    const turnsLeft = player.debugCellTurnsLeft - 1;
    if (turnsLeft <= 0) {
      next = updatePlayer(next, player.id, { inDebugCell: false, debugCellTurnsLeft: 0 });
      next = addLog(next, player.id, `${player.name} served their sentence and left the Debug Cell.`);
      const moved = movePlayer(next, player.id, d1 + d2);
      return resolveLandedTile(moved.state, player.id, moved.landedTile);
    }
    next = updatePlayer(next, player.id, { debugCellTurnsLeft: turnsLeft });
    next = addLog(next, player.id, `${player.name} is still in the Debug Cell (${turnsLeft} turn${turnsLeft === 1 ? '' : 's'} left).`);
    return { ...next, turnPhase: 'post_roll' };
  }

  const nextDoubles = isDouble ? player.consecutiveDoubles + 1 : 0;
  next = updatePlayer(next, player.id, { consecutiveDoubles: nextDoubles });

  if (isDouble && nextDoubles >= MAX_DOUBLES_BEFORE_SEGFAULT) {
    next = moveToDebugCell(next, player.id, 'rolled three doubles in a row');
    return { ...next, turnPhase: 'post_roll' };
  }

  const moved = movePlayer(next, player.id, d1 + d2);
  return resolveLandedTile(moved.state, player.id, moved.landedTile);
}

function handleBuyCurrentTile(state: GameState): GameState {
  const player = activePlayer(state);
  const tile = state.board[player.position];
  if (!isOwnable(tile) || tileOwner(state, tile.id)) return state;
  let next = chargePlayer(state, player.id, tile.price || 0, `buying ${tile.name}`);
  const stillSolvent = next.players.find((p) => p.id === player.id)!;
  if (!stillSolvent.isBankrupt) {
    next = updatePlayer(next, player.id, { ownedTileIds: [...stillSolvent.ownedTileIds, tile.id] });
    next = addLog(next, player.id, `${player.name} bought ${tile.name} for ${tile.price} Bits.`);
  }
  return settleAfterDecision(next);
}

function handleBuyCurrentTileWithQuiz(state: GameState): GameState {
  if (state.turnPhase !== 'awaiting_buy_decision') return state;
  const player = activePlayer(state);
  const tile = state.board[player.position];
  if (!isOwnable(tile) || tileOwner(state, tile.id)) return state;
  const question = drawRandomQuizQuestion();
  return { ...state, turnPhase: 'awaiting_quiz', pendingQuiz: { questionId: question.id, context: 'buy', tileId: tile.id } };
}

function handleDeclineBuy(state: GameState): GameState {
  const player = activePlayer(state);
  const tile = state.board[player.position];
  const next = addLog(state, player.id, `${player.name} declined to buy ${tile.name}.`);
  return settleAfterDecision(next);
}

function handleAcknowledgeCard(state: GameState): GameState {
  const player = activePlayer(state);
  const card = findCard(state.pendingCardId || '');
  if (!card) return settleAfterDecision(state);
  const action = card.action;
  let next = state;

  if (action.type === 'bits') {
    next = action.amount >= 0 ? creditPlayer(next, player.id, action.amount) : chargePlayer(next, player.id, -action.amount, card.title);
    next = addLog(next, player.id, card.text);
    return settleAfterDecision(next);
  }
  if (action.type === 'move_to' || action.type === 'move_spaces') {
    const steps = action.type === 'move_to' ? (action.targetIndex - player.position + BOARD_SIZE) % BOARD_SIZE : action.spaces;
    next = addLog(next, player.id, card.text);
    const moved = movePlayer({ ...next, pendingCardId: null }, player.id, steps);
    const resolved = resolveLandedTile(moved.state, player.id, moved.landedTile);
    return resolved.turnPhase === 'awaiting_buy_decision' || resolved.turnPhase === 'awaiting_card_ack' ? resolved : settleAfterDecision(resolved);
  }
  if (action.type === 'go_to_jail') {
    next = addLog(next, player.id, card.text);
    next = moveToDebugCell(next, player.id, 'drew a System Interrupt');
    return { ...next, turnPhase: 'post_roll', pendingCardId: null, pendingQuiz: null };
  }
  if (action.type === 'get_out_of_jail') {
    next = updatePlayer(next, player.id, { getOutOfDebugCellCards: player.getOutOfDebugCellCards + 1 });
    next = addLog(next, player.id, card.text);
    return settleAfterDecision(next);
  }
  if (action.type === 'collect_from_players') {
    const others = next.players.filter((p) => p.id !== player.id && !p.isBankrupt);
    for (const other of others) {
      next = chargePlayer(next, other.id, action.amount, `Bug Bounty payout to ${player.name}`);
      next = creditPlayer(next, player.id, action.amount);
    }
    next = addLog(next, player.id, card.text);
    return settleAfterDecision(next);
  }
  if (action.type === 'repairs') {
    const amount = repairsCost(player, action.perChip, action.perMainframe);
    next = amount > 0 ? chargePlayer(next, player.id, amount, card.title) : next;
    next = addLog(next, player.id, `${card.text} (${amount} Bits total).`);
    return settleAfterDecision(next);
  }
  // action.type === 'quiz'
  const question = drawRandomQuizQuestion();
  next = addLog(next, player.id, card.text);
  return { ...next, turnPhase: 'awaiting_quiz', pendingCardId: null, pendingQuiz: { questionId: question.id, context: 'card', bonusBits: action.bonusBits } };
}

function handleAnswerQuiz(state: GameState, optionIndex: number): GameState {
  if (state.turnPhase !== 'awaiting_quiz' || !state.pendingQuiz) return state;
  const player = activePlayer(state);
  const { questionId, context, tileId, bonusBits } = state.pendingQuiz;
  const question = findQuizQuestion(questionId);
  const correct = !!question && question.correctIndex === optionIndex;
  let next: GameState = { ...state, pendingQuiz: null };

  if (context === 'card') {
    next = correct ? creditPlayer(next, player.id, bonusBits || 0) : next;
    next = addLog(next, player.id, correct ? `${player.name} answered correctly and earned ${bonusBits} bonus Bits!` : `${player.name} answered incorrectly — no bonus this time.`);
    return settleAfterDecision(next);
  }
  if (context === 'debug_escape') {
    if (correct) {
      next = updatePlayer(next, player.id, { inDebugCell: false, debugCellTurnsLeft: 0 });
      next = addLog(next, player.id, `${player.name} answered a Debug Challenge correctly and escaped for free!`);
    } else {
      next = addLog(next, player.id, `${player.name} answered the Debug Challenge incorrectly and stays in the Debug Cell.`);
    }
    return { ...next, turnPhase: 'post_roll' };
  }
  // context === 'buy'
  const tile = state.board.find((t) => t.id === tileId)!;
  const price = tile.price || 0;
  const finalPrice = correct ? Math.round(price * (1 - QUIZ_DISCOUNT_PERCENT / 100)) : price;
  next = chargePlayer(next, player.id, finalPrice, `buying ${tile.name}`);
  if (!next.players.find((p) => p.id === player.id)!.isBankrupt) {
    next = updatePlayer(next, player.id, { ownedTileIds: [...next.players.find((p) => p.id === player.id)!.ownedTileIds, tile.id] });
    next = addLog(next, player.id, correct
      ? `${player.name} answered correctly and bought ${tile.name} for a discounted ${finalPrice} Bits!`
      : `${player.name} answered incorrectly — bought ${tile.name} at the standard ${finalPrice} Bits.`);
  }
  return settleAfterDecision(next);
}

function handlePayDebugCellFine(state: GameState): GameState {
  const player = activePlayer(state);
  if (!player.inDebugCell || state.turnPhase !== 'pre_roll') return state;
  let next = chargePlayer(state, player.id, DEBUG_CELL_FINE, 'Debug Cell fine');
  if (!next.players.find((p) => p.id === player.id)!.isBankrupt) {
    next = updatePlayer(next, player.id, { inDebugCell: false, debugCellTurnsLeft: 0 });
    next = addLog(next, player.id, `${player.name} paid the ${DEBUG_CELL_FINE}-Bit fine and left the Debug Cell.`);
  }
  return next;
}

function handleUseDebugCellCard(state: GameState): GameState {
  const player = activePlayer(state);
  if (!player.inDebugCell || player.getOutOfDebugCellCards <= 0 || state.turnPhase !== 'pre_roll') return state;
  let next = updatePlayer(state, player.id, { inDebugCell: false, debugCellTurnsLeft: 0, getOutOfDebugCellCards: player.getOutOfDebugCellCards - 1 });
  return addLog(next, player.id, `${player.name} used a Debug Token to escape the Debug Cell for free.`);
}

function handleAttemptDebugEscapeQuiz(state: GameState): GameState {
  const player = activePlayer(state);
  if (!player.inDebugCell || state.turnPhase !== 'pre_roll') return state;
  const question = drawRandomQuizQuestion();
  return { ...state, turnPhase: 'awaiting_quiz', pendingQuiz: { questionId: question.id, context: 'debug_escape' } };
}

function handleUpgradeTile(state: GameState, tileId: number): GameState {
  const player = activePlayer(state);
  if (state.turnPhase !== 'post_roll' || !player.ownedTileIds.includes(tileId)) return state;
  const tile = state.board.find((t) => t.id === tileId);
  if (!tile || tile.kind !== 'property' || !tile.group) return state;

  const groupTileIds = state.board.filter((t) => t.group === tile.group).map((t) => t.id);
  const ownsWholeGroup = groupTileIds.every((id) => player.ownedTileIds.includes(id));
  const currentTier = player.tileUpgradeTiers[tileId] || 0;
  if (!ownsWholeGroup || currentTier >= MAX_UPGRADE_TIER || player.bits < (tile.chipCost || 0)) return state;

  let next = chargePlayer(state, player.id, tile.chipCost || 0, `upgrading ${tile.name}`);
  if (!next.players.find((p) => p.id === player.id)!.isBankrupt) {
    const nextTier = (currentTier + 1) as UpgradeTier;
    next = updatePlayer(next, player.id, { tileUpgradeTiers: { ...player.tileUpgradeTiers, [tileId]: nextTier } });
    next = addLog(next, player.id, `${player.name} upgraded ${tile.name} to ${nextTier === 5 ? 'a Mainframe' : `${nextTier} chip${nextTier === 1 ? '' : 's'}`}.`);
  }
  return next;
}

function handleEndTurn(state: GameState): GameState {
  if (state.turnPhase !== 'post_roll') return state;
  let next = { ...state, lastRoll: null };

  const solventOrder = next.turnOrder.filter((id) => !next.players.find((p) => p.id === id)!.isBankrupt);
  if (solventOrder.length <= 1) return checkForGameEnd(next);

  let idx = next.currentTurnIndex;
  let wrapped = false;
  do {
    idx = (idx + 1) % next.turnOrder.length;
    if (idx <= next.currentTurnIndex) wrapped = true;
  } while (next.players.find((p) => p.id === next.turnOrder[idx])!.isBankrupt);

  if (wrapped) next = { ...next, round: next.round + 1 };
  next = { ...next, currentTurnIndex: idx, turnPhase: 'pre_roll' };
  next = updatePlayer(next, next.turnOrder[idx], { consecutiveDoubles: 0 });

  if (next.round > next.maxRounds) {
    const ranked = [...next.players].filter((p) => !p.isBankrupt).sort((a, b) => netWorth(next, b) - netWorth(next, a));
    next = { ...next, status: 'ended', winnerId: ranked[0]?.id || null };
  }
  return next;
}

export function applyAction(state: GameState, actorId: string, action: GameAction): GameState {
  if (state.status !== 'active') return state;
  if (actorId !== activePlayer(state).id) return state; // not this player's turn

  switch (action.type) {
    case 'roll_dice': return state.turnPhase === 'pre_roll' ? handleRollDice(state) : state;
    case 'buy_current_tile': return state.turnPhase === 'awaiting_buy_decision' ? handleBuyCurrentTile(state) : state;
    case 'buy_current_tile_with_quiz': return handleBuyCurrentTileWithQuiz(state);
    case 'decline_buy': return state.turnPhase === 'awaiting_buy_decision' ? handleDeclineBuy(state) : state;
    case 'answer_quiz': return handleAnswerQuiz(state, action.optionIndex);
    case 'acknowledge_card': return state.turnPhase === 'awaiting_card_ack' ? handleAcknowledgeCard(state) : state;
    case 'pay_debug_cell_fine': return handlePayDebugCellFine(state);
    case 'use_debug_cell_card': return handleUseDebugCellCard(state);
    case 'attempt_debug_escape_quiz': return handleAttemptDebugEscapeQuiz(state);
    case 'upgrade_tile': return handleUpgradeTile(state, action.tileId);
    case 'end_turn': return handleEndTurn(state);
    default: return state;
  }
}

export { netWorth };
