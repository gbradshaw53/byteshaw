/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { BOARD_SIZE } from './boardData';
import { applyAction, createInitialGameState, createPlayer, netWorth } from './gameReducer';
import { decideBotAction } from './botAi';
import { GameAction, GameState } from './types';

const BOT_TURN_DELAY_MS = 900;

/** A save from an earlier (24-tile) version of this board would otherwise
 * crash the moment a player's position moved past its shorter board array —
 * `state.board[newPosition]` going `undefined`. Rather than version-stamp
 * every save, just check the one thing that actually matters: the board
 * length matches what this build of the reducer expects. */
function isCompatibleSave(parsed: unknown): parsed is GameState {
  const g = parsed as GameState | null;
  return !!g && Array.isArray(g.players) && Array.isArray(g.board) && g.board.length === BOARD_SIZE;
}

function getUserKey(): string {
  const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
  return loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
}

const DEFAULT_BOTS: Array<{ name: string; persona: 'ada' | 'turing' | 'hopper' | 'berners_lee'; tokenId: string }> = [
  { name: 'Ada Bot', persona: 'ada', tokenId: 'roadster' },
  { name: 'Turing Bot', persona: 'turing', tokenId: 'tophat' },
  { name: 'Hopper Bot', persona: 'hopper', tokenId: 'robot' },
  { name: 'Berners-Lee Bot', persona: 'berners_lee', tokenId: 'wheelbarrow' },
];

function freshGame(humanName: string, botCount: number): GameState {
  const human = createPlayer('human', humanName || 'You', false, 'dog');
  const bots = DEFAULT_BOTS.slice(0, botCount).map((b, i) => createPlayer(`bot-${i + 1}`, b.name, true, b.tokenId, b.persona));
  return createInitialGameState([human, ...bots]);
}

/** Single-player (vs. bots) game engine — all state lives locally, persisted
 * per student + widget instance so leaving and coming back resumes the same
 * game. Bot turns run entirely client-side via decideBotAction, with a
 * short delay between each of a bot's actions so the event log reads as a
 * believable sequence rather than an instant jump. */
export function useByteGameEngine(blockId: string, humanName: string) {
  const storageKey = `cs_bytepoly_${blockId}_${getUserKey()}`;
  const [game, setGame] = useState<GameState | null>(() => {
    try {
      const saved = safeLocalStorageGet(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (isCompatibleSave(parsed)) return parsed;
        safeLocalStorageSet(storageKey, ''); // stale/incompatible shape — clear it rather than risk a crash later
      }
    } catch { /* corrupt/missing save — start fresh via the menu instead */ }
    return null;
  });
  const botTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (game) safeLocalStorageSet(storageKey, JSON.stringify(game));
  }, [game, storageKey]);

  const startNewGame = useCallback((botCount: number) => {
    setGame(freshGame(humanName, botCount));
  }, [humanName]);

  const dispatch = useCallback((action: GameAction) => {
    setGame((prev) => {
      if (!prev) return prev;
      const activeId = prev.turnOrder[prev.currentTurnIndex];
      if (activeId !== 'human') return prev; // not the human's turn — ignore stray clicks
      return applyAction(prev, 'human', action);
    });
  }, []);

  // Runs the active player's bot turn, one action at a time, so the UI/log
  // can actually show each step rather than resolving a whole turn in one
  // synchronous jump.
  useEffect(() => {
    if (botTimerRef.current) {
      clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    if (!game || game.status !== 'active') return;
    const activeId = game.turnOrder[game.currentTurnIndex];
    const activePlayer = game.players.find((p) => p.id === activeId);
    if (!activePlayer?.isBot) return;

    botTimerRef.current = setTimeout(() => {
      const action = decideBotAction(game, activeId);
      setGame((prev) => (prev ? applyAction(prev, activeId, action) : prev));
    }, BOT_TURN_DELAY_MS);

    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
    };
  }, [game]);

  const resetGame = useCallback(() => {
    setGame(null);
    try { safeLocalStorageSet(storageKey, ''); } catch { /* best-effort */ }
  }, [storageKey]);

  return { game, startNewGame, dispatch, resetGame, netWorth };
}
