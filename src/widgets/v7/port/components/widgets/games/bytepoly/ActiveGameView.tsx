/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GraduationCap, KeyRound } from 'lucide-react';
import { BytePolyBoardView } from './BytePolyBoardView';
import { PlayerHud } from './PlayerHud';
import { EventLogPanel } from './EventLogPanel';
import { TileDetailModal } from './TileDetailModal';
import { SystemCardModal } from './SystemCardModal';
import { QuizModal } from './QuizModal';
import { PropertyInfoModal } from './PropertyInfoModal';
import { GameOverModal } from './GameOverModal';
import { DEBUG_CELL_FINE, MAX_UPGRADE_TIER } from './boardData';
import { sound } from './soundEffects';
import { useTokenHopAnimation } from './useTokenHopAnimation';
import { GameAction, GameState } from './types';

interface ActiveGameViewProps {
  game: GameState;
  myId: string;
  dispatch: (action: GameAction) => void;
  onPlayAgain: () => void;
  playAgainLabel: string;
}

const ROLL_ANIMATION_MS = 650;

/** The actual board-game screen (board, HUD, log, decision modals, end-game
 * overlay) — shared verbatim by single-player (useByteGameEngine.ts) and
 * online multiplayer (useByteGameMultiplayer.ts), since both ultimately
 * expose the exact same GameState/dispatch(action) shape. */
export function ActiveGameView({ game, myId, dispatch, onPlayAgain, playAgainLabel }: ActiveGameViewProps) {
  const [isRolling, setIsRolling] = useState(false);
  const [selectedTileId, setSelectedTileId] = useState<number | null>(null);
  const me = game.players.find((p) => p.id === myId);
  const isMyTurn = game.status === 'active' && game.turnOrder[game.currentTurnIndex] === myId;
  const { displayPositions, hoppingIds } = useTokenHopAnimation(game);
  const activeId = game.turnOrder[game.currentTurnIndex];
  const isActivePlayerHopping = hoppingIds.has(activeId);

  const handleRollDice = () => {
    if (isRolling) return;
    setIsRolling(true);
    sound.playDiceRoll();
    setTimeout(() => {
      dispatch({ type: 'roll_dice' });
      setIsRolling(false);
    }, ROLL_ANIMATION_MS);
  };

  const selectedTile = selectedTileId !== null ? game.board.find((t) => t.id === selectedTileId) : null;
  const selectedOwner = selectedTile ? game.players.find((p) => p.ownedTileIds.includes(selectedTile.id)) : undefined;

  let canUpgrade = false;
  let upgradeBlockedReason: string | null = null;
  if (selectedTile && selectedTile.kind === 'property' && selectedTile.group && me && selectedOwner?.id === me.id) {
    const groupTileIds = game.board.filter((t) => t.group === selectedTile.group).map((t) => t.id);
    const ownsWholeGroup = groupTileIds.every((id) => me.ownedTileIds.includes(id));
    const currentTier = me.tileUpgradeTiers[selectedTile.id] || 0;
    const canAfford = me.bits >= (selectedTile.chipCost || 0);
    if (!isMyTurn || game.turnPhase !== 'post_roll') upgradeBlockedReason = "You can only upgrade during your own turn, after rolling.";
    else if (!ownsWholeGroup) upgradeBlockedReason = 'You need to own every tile in this colour group first.';
    else if (currentTier >= MAX_UPGRADE_TIER) upgradeBlockedReason = 'Already fully upgraded.';
    else if (!canAfford) upgradeBlockedReason = `You need ${selectedTile.chipCost} Bits to upgrade.`;
    else canUpgrade = true;
  }

  return (
    <div className="p-4 space-y-4">
      <PlayerHud game={game} onSelectTile={setSelectedTileId} />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
        <BytePolyBoardView game={game} onRollDice={handleRollDice} isMyTurn={isMyTurn} isRolling={isRolling} selectedTileId={selectedTileId} onSelectTile={setSelectedTileId} displayPositions={displayPositions} />
        <div className="flex flex-col gap-3">
          <EventLogPanel game={game} />
          {isMyTurn && game.turnPhase === 'post_roll' && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'end_turn' })}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm cursor-pointer transition-colors"
            >
              End Turn
            </button>
          )}
          {isMyTurn && me?.inDebugCell && game.turnPhase === 'pre_roll' && (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => dispatch({ type: 'pay_debug_cell_fine' })}
                className="w-full px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer transition-colors"
              >
                Pay {DEBUG_CELL_FINE}-Bit Fine to Leave
              </button>
              {me.getOutOfDebugCellCards > 0 && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'use_debug_cell_card' })}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5" /> Use Debug Token ({me.getOutOfDebugCellCards})
                </button>
              )}
              <button
                type="button"
                onClick={() => dispatch({ type: 'attempt_debug_escape_quiz' })}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-700 bg-emerald-950/40 hover:bg-emerald-950/70 text-emerald-300 font-bold text-xs cursor-pointer transition-colors"
              >
                <GraduationCap className="w-3.5 h-3.5" /> Answer a Debug Challenge to Escape Free
              </button>
            </div>
          )}
        </div>
      </div>

      {isMyTurn && !isActivePlayerHopping && game.turnPhase === 'awaiting_buy_decision' && me && (
        <TileDetailModal
          tile={game.board[me.position]}
          player={me}
          onBuy={() => { sound.playPurchase(); dispatch({ type: 'buy_current_tile' }); }}
          onBuyWithQuiz={() => dispatch({ type: 'buy_current_tile_with_quiz' })}
          onDecline={() => dispatch({ type: 'decline_buy' })}
        />
      )}

      {isMyTurn && !isActivePlayerHopping && game.turnPhase === 'awaiting_card_ack' && game.pendingCardId && (
        <SystemCardModal cardId={game.pendingCardId} onAcknowledge={() => dispatch({ type: 'acknowledge_card' })} />
      )}

      {isMyTurn && !isActivePlayerHopping && game.turnPhase === 'awaiting_quiz' && game.pendingQuiz && (
        <QuizModal pendingQuiz={game.pendingQuiz} onAnswer={(optionIndex) => dispatch({ type: 'answer_quiz', optionIndex })} />
      )}

      {selectedTile && !(isMyTurn && game.turnPhase === 'awaiting_buy_decision' && me && selectedTile.id === game.board[me.position].id) && (
        <PropertyInfoModal
          tile={selectedTile}
          owner={selectedOwner}
          viewer={me}
          canUpgrade={canUpgrade}
          upgradeBlockedReason={upgradeBlockedReason}
          onUpgrade={() => { sound.playPurchase(); dispatch({ type: 'upgrade_tile', tileId: selectedTile.id }); }}
          onClose={() => setSelectedTileId(null)}
        />
      )}

      {game.status === 'ended' && <GameOverModal game={game} onPlayAgain={onPlayAgain} playAgainLabel={playAgainLabel} />}
    </div>
  );
}
