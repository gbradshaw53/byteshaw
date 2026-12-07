/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { getAuthInstance } from '../../../../utils/firebaseClient';
import { BOARD_TILES, DEFAULT_MAX_ROUNDS, STARTING_BITS } from './boardData';
import { applyAction, createInitialGameState, createPlayer } from './gameReducer';
import { decideBotAction } from './botAi';
import { PLAYER_TOKENS } from './playerTokens';
import { GameAction, GameState, TurnPhase } from './types';
import {
  BytePolyPlayerDoc, BytePolyRosterEntry, BytePolyInvite,
  createBytePolySession, joinBytePolySession, getBytePolyRoster, getMyBytePolyInvites,
  inviteBytePolyClassmate, dismissBytePolyInvite, getBytePolySessionState, pushBytePolyState,
  submitBytePolyAction, leaveBytePolySession, endBytePolySession,
} from './bytePolySessionApi';

const POLL_IDLE_MS = 3500;
const POLL_MY_TURN_MS = 5000; // still polls slowly even on my own turn, in case I open this on a second tab
let botCounter = 0;

function toGameState(session: any, playerDocs: BytePolyPlayerDoc[]): GameState {
  const sorted = [...playerDocs].sort((a, b) => a.slotIndex - b.slotIndex);
  return {
    board: BOARD_TILES,
    players: sorted.map((d) => ({
      id: d.uid,
      name: d.name,
      isBot: !!d.isBot,
      botPersona: d.botPersona,
      tokenId: d.tokenId || PLAYER_TOKENS[d.slotIndex % PLAYER_TOKENS.length].id,
      bits: d.bits ?? STARTING_BITS,
      position: d.position ?? 0,
      ownedTileIds: d.ownedTileIds ?? [],
      tileUpgradeTiers: d.tileUpgradeTiers ?? {},
      inDebugCell: !!d.inDebugCell,
      debugCellTurnsLeft: d.debugCellTurnsLeft ?? 0,
      getOutOfDebugCellCards: d.getOutOfDebugCellCards ?? 0,
      isBankrupt: !!d.isBankrupt,
      consecutiveDoubles: d.consecutiveDoubles ?? 0,
    })),
    turnOrder: session.turnOrder || [],
    currentTurnIndex: session.currentTurnIndex || 0,
    round: session.round || 1,
    maxRounds: session.maxRounds || DEFAULT_MAX_ROUNDS,
    lastRoll: session.lastRoll || null,
    bountyPot: session.bountyPot || 0,
    status: session.status || 'lobby',
    winnerId: session.winnerId || null,
    turnPhase: (session.turnPhase || 'pre_roll') as TurnPhase,
    pendingCardId: session.pendingCardId || null,
    pendingQuiz: session.pendingQuiz || null,
    log: session.log || [],
  };
}

function toWireFormat(state: GameState, existingDocs: BytePolyPlayerDoc[]) {
  const sessionMeta = {
    status: state.status, turnOrder: state.turnOrder, currentTurnIndex: state.currentTurnIndex,
    round: state.round, maxRounds: state.maxRounds, lastRoll: state.lastRoll, bountyPot: state.bountyPot,
    winnerId: state.winnerId, turnPhase: state.turnPhase, pendingCardId: state.pendingCardId,
    pendingQuiz: state.pendingQuiz, log: state.log,
  };
  const players: BytePolyPlayerDoc[] = state.players.map((p, i) => {
    const existing = existingDocs.find((d) => d.uid === p.id);
    return {
      uid: p.id, name: p.name, isHost: existing?.isHost ?? false, isBot: p.isBot, botPersona: p.botPersona,
      slotIndex: existing?.slotIndex ?? i, pendingAction: null, tokenId: p.tokenId,
      bits: p.bits, position: p.position, ownedTileIds: p.ownedTileIds, tileUpgradeTiers: p.tileUpgradeTiers,
      inDebugCell: p.inDebugCell, debugCellTurnsLeft: p.debugCellTurnsLeft, getOutOfDebugCellCards: p.getOutOfDebugCellCards,
      isBankrupt: p.isBankrupt, consecutiveDoubles: p.consecutiveDoubles,
    };
  });
  return { sessionMeta, players };
}

/** Online multiplayer — polling REST + Firestore (no realtime listeners
 * anywhere in this codebase, see the project plan), host-authoritative:
 * only the host's browser ever calls the shared reducer, everyone else
 * just submits an action and polls for the result. Lobby state (joining,
 * inviting, adding bots) and in-game state share the same session/player
 * docs the whole way through — "starting" the game is just the host
 * pushing an initialised GameState over the lobby's player list. */
export function useByteGameMultiplayer() {
  const [myUid, setMyUid] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionMeta, setSessionMeta] = useState<any | null>(null);
  const [playerDocs, setPlayerDocs] = useState<BytePolyPlayerDoc[]>([]);
  const [roster, setRoster] = useState<BytePolyRosterEntry[]>([]);
  const [invites, setInvites] = useState<BytePolyInvite[]>([]);
  const [error, setError] = useState<string | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resolvingRef = useRef(false);

  useEffect(() => {
    const unsub = getAuthInstance()?.onAuthStateChanged?.((u) => setMyUid(u?.uid || null));
    return () => unsub && unsub();
  }, []);

  const isHost = !!sessionMeta && sessionMeta.hostUid === myUid;
  const game = sessionMeta ? toGameState(sessionMeta, playerDocs) : null;

  const refreshRoster = useCallback(async () => {
    try { setRoster(await getBytePolyRoster()); } catch { /* best-effort */ }
  }, []);

  const refreshInvites = useCallback(async () => {
    try { setInvites(await getMyBytePolyInvites()); } catch { /* best-effort */ }
  }, []);

  const dismissInvite = useCallback(async (inviteId: string) => {
    setInvites((prev) => prev.filter((i) => i.id !== inviteId));
    try { await dismissBytePolyInvite(inviteId); } catch { /* best-effort */ }
  }, []);

  const createGame = useCallback(async () => {
    setError(null);
    try {
      const session = await createBytePolySession();
      setSessionId(session.id);
      setSessionMeta(session);
      setPlayerDocs([{ uid: session.hostUid, name: session.hostName, isHost: true, isBot: false, slotIndex: 0, pendingAction: null, tokenId: 'dog' }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create a game.');
    }
  }, []);

  const joinGame = useCallback(async (code: string) => {
    setError(null);
    try {
      const session = await joinBytePolySession(code);
      setSessionId(session.id);
      setSessionMeta(session);
      const { players } = await getBytePolySessionState(session.id);
      setPlayerDocs(players);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join that game.');
    }
  }, []);

  const inviteClassmate = useCallback(async (targetUid: string) => {
    if (!sessionId) return;
    try { await inviteBytePolyClassmate(sessionId, targetUid); } catch (err) { setError(err instanceof Error ? err.message : 'Could not send that invite.'); }
  }, [sessionId]);

  const addBot = useCallback(async () => {
    if (!sessionId || !isHost) return;
    botCounter += 1;
    const personas: Array<{ persona: 'ada' | 'turing' | 'hopper' | 'berners_lee'; tokenId: string }> = [
      { persona: 'ada', tokenId: 'roadster' }, { persona: 'turing', tokenId: 'tophat' },
      { persona: 'hopper', tokenId: 'robot' }, { persona: 'berners_lee', tokenId: 'wheelbarrow' },
    ];
    const { persona, tokenId } = personas[(playerDocs.filter((p) => p.isBot).length) % personas.length];
    const botId = `bot-${Date.now()}-${botCounter}`;
    const botDoc: BytePolyPlayerDoc = { uid: botId, name: `${persona[0].toUpperCase()}${persona.slice(1).replace('_', ' ')} Bot`, isHost: false, isBot: true, botPersona: persona, slotIndex: playerDocs.length, pendingAction: null, tokenId };
    const nextDocs = [...playerDocs, botDoc];
    setPlayerDocs(nextDocs);
    try { await pushBytePolyState(sessionId, { status: 'lobby' }, nextDocs); } catch { /* next poll reconciles */ }
  }, [sessionId, isHost, playerDocs]);

  const startGame = useCallback(async () => {
    if (!sessionId || !isHost || playerDocs.length < 2) return;
    const initialPlayers = playerDocs
      .sort((a, b) => a.slotIndex - b.slotIndex)
      .map((d, i) => createPlayer(d.uid, d.name, !!d.isBot, d.tokenId || PLAYER_TOKENS[i % PLAYER_TOKENS.length].id, d.botPersona));
    const initialState = createInitialGameState(initialPlayers);
    const { sessionMeta: meta, players } = toWireFormat(initialState, playerDocs);
    setSessionMeta((prev: any) => ({ ...prev, ...meta, status: 'active' }));
    setPlayerDocs(players);
    try { await pushBytePolyState(sessionId, meta, players); } catch (err) { setError(err instanceof Error ? err.message : 'Could not start the game.'); }
  }, [sessionId, isHost, playerDocs]);

  const leaveGame = useCallback(async () => {
    if (sessionId) { try { await leaveBytePolySession(sessionId); } catch { /* best-effort */ } }
    setSessionId(null); setSessionMeta(null); setPlayerDocs([]);
  }, [sessionId]);

  const endGame = useCallback(async () => {
    if (sessionId) { try { await endBytePolySession(sessionId); } catch { /* best-effort */ } }
    setSessionId(null); setSessionMeta(null); setPlayerDocs([]);
  }, [sessionId]);

  // The host's own resolver: runs the shared reducer for whichever seat is
  // currently active, the moment that seat has something to resolve (its
  // own locally-dispatched action, a bot's decision, or a remote player's
  // polled-in pendingAction) — see dispatch() below for the human-host case.
  const resolveIfReady = useCallback(async (state: GameState, docs: BytePolyPlayerDoc[]) => {
    if (resolvingRef.current || !sessionId || state.status !== 'active') return;
    const activeId = state.turnOrder[state.currentTurnIndex];
    const activePlayer = state.players.find((p) => p.id === activeId);
    if (!activePlayer) return;

    let action: GameAction | null = null;
    if (activePlayer.isBot) {
      action = decideBotAction(state, activeId);
    } else if (activeId !== myUid) {
      const doc = docs.find((d) => d.uid === activeId);
      action = doc?.pendingAction || null;
    } else {
      return; // the host's own human turn — handled by dispatch(), not here
    }
    if (!action) return;

    resolvingRef.current = true;
    try {
      const nextState = applyAction(state, activeId, action);
      const { sessionMeta: meta, players } = toWireFormat(nextState, docs);
      setSessionMeta((prev: any) => ({ ...prev, ...meta }));
      setPlayerDocs(players);
      await pushBytePolyState(sessionId, meta, players);
    } finally {
      resolvingRef.current = false;
    }
  }, [sessionId, myUid]);

  // Poll loop — idle backoff rather than a fast fixed tick, since this is
  // turn-based (see the project plan for why this differs from Hex Clash's
  // 400ms physics tick).
  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    const poll = async () => {
      try {
        const { session, players } = await getBytePolySessionState(sessionId);
        if (cancelled) return;
        setSessionMeta(session);
        setPlayerDocs(players);
        if (isHost) {
          await resolveIfReady(toGameState(session, players), players);
        }
      } catch { /* a dropped poll just retries next interval */ }
      if (!cancelled) {
        const delay = sessionMeta?.status === 'active' ? POLL_MY_TURN_MS : POLL_IDLE_MS;
        pollTimerRef.current = setTimeout(poll, delay);
      }
    };

    pollTimerRef.current = setTimeout(poll, 300);
    return () => {
      cancelled = true;
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, isHost]);

  // What the local human player calls to take their own turn action.
  const dispatch = useCallback((action: GameAction) => {
    if (!game || !sessionId || !myUid) return;
    const activeId = game.turnOrder[game.currentTurnIndex];
    if (activeId !== myUid) return;

    if (isHost) {
      const nextState = applyAction(game, myUid, action);
      const { sessionMeta: meta, players } = toWireFormat(nextState, playerDocs);
      setSessionMeta((prev: any) => ({ ...prev, ...meta }));
      setPlayerDocs(players);
      void pushBytePolyState(sessionId, meta, players);
    } else {
      void submitBytePolyAction(sessionId, action);
    }
  }, [game, sessionId, myUid, isHost, playerDocs]);

  return {
    myUid, sessionId, session: sessionMeta, playerDocs, game, isHost, error,
    roster, invites, refreshRoster, refreshInvites, dismissInvite,
    createGame, joinGame, inviteClassmate, addBot, startGame, leaveGame, endGame, dispatch,
  };
}
