/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TileKind = 'go' | 'property' | 'station' | 'utility' | 'chance' | 'community_chest' | 'tax' | 'jail' | 'free_parking' | 'go_to_jail';

export type ColorGroup = 'brown' | 'light_blue' | 'pink' | 'orange' | 'red' | 'yellow' | 'green' | 'dark_blue';

export interface BoardTile {
  id: number; // 0..39, board position, clockwise from GO
  kind: TileKind;
  name: string;
  shortName?: string;
  group?: ColorGroup; // only for 'property' tiles
  price?: number; // 'property' | 'station' | 'utility'
  /** 'property': [base, 1chip, 2chip, 3chip, 4chip, mainframe]. 'station': [1,2,3,4 owned]. */
  rent?: number[];
  chipCost?: number; // 'property' only
  taxAmount?: number; // 'tax' only
  description: string;
  funFact?: string;
  csCategory: string;
  icon: string; // lucide-react icon name
}

/** 0-4 = that many "chips" (houses); 5 = "mainframe" (hotel). */
export type UpgradeTier = 0 | 1 | 2 | 3 | 4 | 5;

export interface PlayerToken {
  id: string;
  name: string;
  emoji: string;
  bgHex: string;
}

export interface PlayerState {
  id: string; // real uid, or a synthetic 'bot-1'/'bot-2'/... id
  name: string;
  isBot: boolean;
  botPersona?: 'ada' | 'turing' | 'hopper' | 'berners_lee';
  tokenId: string;
  bits: number;
  position: number; // tile index, 0..39
  ownedTileIds: number[];
  tileUpgradeTiers: Record<number, UpgradeTier>;
  inDebugCell: boolean;
  debugCellTurnsLeft: number;
  getOutOfDebugCellCards: number;
  isBankrupt: boolean;
  consecutiveDoubles: number;
}

export interface LogEntry {
  id: string;
  round: number;
  turnPlayerId: string;
  message: string;
  at: number; // Date.now()
}

export type CardAction =
  | { type: 'bits'; amount: number }
  | { type: 'move_to'; targetIndex: number }
  | { type: 'move_spaces'; spaces: number }
  | { type: 'go_to_jail' }
  | { type: 'get_out_of_jail' }
  | { type: 'collect_from_players'; amount: number }
  | { type: 'repairs'; perChip: number; perMainframe: number }
  | { type: 'quiz'; bonusBits: number };

export interface SystemCard {
  id: string;
  title: string;
  text: string;
  csConcept: string;
  action: CardAction;
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type GameStatus = 'lobby' | 'active' | 'ended';

/** What the active player is allowed to do right now — the reducer refuses
 * any action that doesn't match the current phase, so e.g. 'end_turn'
 * can't skip past an unresolved buy decision or an unacknowledged card. */
export type TurnPhase = 'pre_roll' | 'awaiting_buy_decision' | 'awaiting_card_ack' | 'awaiting_quiz' | 'post_roll';

/** While turnPhase is 'awaiting_quiz': either a card-triggered bonus-Bits
 * question, or the optional answer-for-a-discount flow when buying a tile. */
export interface PendingQuiz {
  questionId: string;
  context: 'card' | 'buy' | 'debug_escape';
  bonusBits?: number; // 'card' context
  tileId?: number; // 'buy' context
}

export interface GameState {
  board: BoardTile[];
  players: PlayerState[];
  turnOrder: string[]; // player ids, fixed at game start
  currentTurnIndex: number;
  round: number; // increments once turnOrder wraps back to index 0
  maxRounds: number;
  lastRoll: [number, number] | null;
  bountyPot: number;
  status: GameStatus;
  winnerId: string | null;
  turnPhase: TurnPhase;
  /** Which card is currently showing, while turnPhase is 'awaiting_card_ack'. */
  pendingCardId: string | null;
  pendingQuiz: PendingQuiz | null;
  /** Most-recent-first; trimmed to MAX_LOG_ENTRIES by the reducer. */
  log: LogEntry[];
}

// ---- Actions the reducer accepts ----

export type GameAction =
  | { type: 'roll_dice' }
  | { type: 'buy_current_tile' }
  | { type: 'buy_current_tile_with_quiz' }
  | { type: 'decline_buy' }
  | { type: 'answer_quiz'; optionIndex: number }
  | { type: 'upgrade_tile'; tileId: number }
  | { type: 'acknowledge_card' }
  | { type: 'pay_debug_cell_fine' }
  | { type: 'use_debug_cell_card' }
  | { type: 'attempt_debug_escape_quiz' }
  | { type: 'end_turn' };

/** What a non-host multiplayer client actually sends over the network for its turn — the
 * host's browser is the only one that ever calls the reducer, see useByteGameMultiplayer.ts. */
export type PendingAction = GameAction;
