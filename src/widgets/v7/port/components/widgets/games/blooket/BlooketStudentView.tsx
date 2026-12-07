/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Users, Check, X as XIcon, Gamepad2, PartyPopper, Coins, Flame, Sparkles } from 'lucide-react';
import { auth } from '../../../../lib/firebase';
import {
  BlooketSession, BlooketMyState, getActiveBlooketSessionForMyYearGroup, joinBlooketSession,
  getBlooketSession, getMyBlooketState, submitMyBlooketAnswer, buyBlooketItem,
} from './blooketApi';
import { BlooketLeaderboard } from './BlooketLeaderboard';
import { ANSWER_STYLES, AnswerShapeIcon } from './blooketAnswerStyles';
import { MODE_THEMES } from './blooketModeThemes';
import { playBlooketSound, playBlooketModeSound } from './blooketSounds';

/** The student side — no join code at all: this polls for whatever's live
 * for the student's OWN year group and auto-joins it. Once the quiz is
 * actually 'playing', it switches to the self-paced loop: fetch MY
 * current question (never anyone else's, never the shared index), answer
 * it, and either get pulled straight into the 5s Cafe mini-game (correct)
 * or shown a brief "Incorrect" moment before another question (wrong).
 * This is deliberately TWO separate polling rhythms: a slow one (2.5s)
 * just to track the session's overall status (lobby/playing/ended), and a
 * fast one driven by this student's own actions/countdown once playing,
 * since those move much quicker than the host-paced model ever did. */
export function BlooketStudentView() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionMeta, setSessionMeta] = useState<BlooketSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [myState, setMyState] = useState<BlooketMyState | null>(null);
  const [incorrectFlash, setIncorrectFlash] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [minigameRemainingMs, setMinigameRemainingMs] = useState(0);
  const [justEarned, setJustEarned] = useState<number | null>(null);
  const lastJoinedSessionId = useRef<string | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const sessionMetaRef = useRef<BlooketSession | null>(null);
  const myUid = auth?.currentUser?.uid;

  useEffect(() => { sessionIdRef.current = sessionId; }, [sessionId]);
  useEffect(() => { sessionMetaRef.current = sessionMeta; }, [sessionMeta]);

  // The slow discovery/status poll — finds a live session for this
  // student's year group, auto-joins it, and once joined, keeps checking
  // that EXACT session by id (not the discovery lookup) so an "ended"
  // transition is still seen even after it stops being newly-joinable.
  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        const found = await getActiveBlooketSessionForMyYearGroup();
        if (cancelled) return;
        if (found) {
          setSessionId(found.id);
          setSessionMeta(found);
          if (myUid && !found.players[myUid] && lastJoinedSessionId.current !== found.id) {
            lastJoinedSessionId.current = found.id;
            const joined = await joinBlooketSession(found.id);
            if (!cancelled) setSessionMeta(joined);
          }
        } else if (sessionIdRef.current) {
          if (sessionMetaRef.current?.status === 'ended') {
            setSessionId(null);
            setSessionMeta(null);
          } else {
            try {
              const fresh = await getBlooketSession(sessionIdRef.current);
              if (!cancelled) setSessionMeta(fresh);
            } catch {
              setSessionId(null);
              setSessionMeta(null);
            }
          }
        }
      } catch { /* keep showing the last good state */ } finally {
        if (!cancelled) setLoading(false);
      }
    };
    poll();
    const interval = setInterval(poll, 2500);
    return () => { cancelled = true; clearInterval(interval); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyMyState(state: BlooketMyState) {
    setMyState(state);
    if (state.phase === 'minigame' && state.minigame) {
      const deadline = new Date(state.minigame.startedAt).getTime() + state.minigame.durationMs;
      setMinigameRemainingMs(Math.max(0, deadline - Date.now()));
    }
  }

  // Fetch my own state once the quiz goes live.
  useEffect(() => {
    if (!sessionId || sessionMeta?.status !== 'playing') return;
    let cancelled = false;
    (async () => {
      try {
        const state = await getMyBlooketState(sessionId);
        if (!cancelled) applyMyState(state);
      } catch { /* the slow poll will retry status next tick */ }
    })();
    return () => { cancelled = true; };
  }, [sessionId, sessionMeta?.status]);

  // Drives the 5s Cafe countdown and automatically pulls back into
  // trivia the moment it ends (re-fetching, since the server — not this
  // local clock — is what actually decides the transition happened).
  useEffect(() => {
    if (!myState || myState.phase !== 'minigame' || !myState.minigame || !sessionId) return;
    const deadline = new Date(myState.minigame.startedAt).getTime() + myState.minigame.durationMs;
    const tick = () => setMinigameRemainingMs(Math.max(0, deadline - Date.now()));
    tick();
    const interval = setInterval(tick, 100);
    const timeout = setTimeout(async () => {
      try {
        const fresh = await getMyBlooketState(sessionId);
        applyMyState(fresh);
      } catch { /* next slow poll will keep things honest */ }
    }, Math.max(0, deadline - Date.now()) + 150);
    return () => { clearInterval(interval); clearTimeout(timeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myState?.phase, myState?.minigame?.startedAt, sessionId]);

  const handleAnswer = async (optionIndex: number) => {
    if (!sessionId || !myState?.question || submitting) return;
    setSubmitting(true);
    try {
      const result = await submitMyBlooketAnswer(sessionId, myState.question.id, optionIndex);
      if (result.isCorrect) {
        playBlooketSound('correct');
        if (result.minigame) setTimeout(() => playBlooketModeSound(result.minigame!.gameMode), 350);
        setJustEarned(result.tokensAwarded ?? null);
        setTimeout(() => setJustEarned(null), 2200);
        setMyState((prev) => (prev ? { ...prev, phase: 'minigame', tokens: result.tokens, streak: result.streak, question: null, minigame: result.minigame || null } : prev));
        if (result.minigame) {
          const deadline = new Date(result.minigame.startedAt).getTime() + result.minigame.durationMs;
          setMinigameRemainingMs(Math.max(0, deadline - Date.now()));
        }
      } else {
        playBlooketSound('incorrect');
        setIncorrectFlash(true);
        setTimeout(() => {
          setIncorrectFlash(false);
          setMyState((prev) => (prev ? { ...prev, phase: 'trivia', tokens: result.tokens, streak: 0, question: result.question || null, minigame: null } : prev));
        }, 1300);
      }
    } catch { /* leave as-is, they can retry */ } finally {
      setSubmitting(false);
    }
  };

  const handleBuy = async (itemId: string, cost: number) => {
    if (!sessionId || !myState || myState.tokens < cost || buyingId) return;
    setBuyingId(itemId);
    try {
      const result = await buyBlooketItem(sessionId, itemId);
      playBlooketSound('purchase');
      setMyState((prev) => (prev ? { ...prev, tokens: result.tokens, minigame: prev.minigame ? { ...prev.minigame, purchases: result.purchases } : prev.minigame } : prev));
    } catch { /* tokens just won't have moved — they can try another item */ } finally {
      setBuyingId(null);
    }
  };

  if (loading) {
    return <div className="p-10 flex items-center justify-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin" /></div>;
  }

  if (!sessionMeta || sessionMeta.status === 'ended') {
    return (
      <div className="p-5 space-y-4">
        {sessionMeta?.status === 'ended' ? (
          <div className="p-5 rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20 space-y-3">
            <h3 className="text-base font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5"><PartyPopper className="w-5 h-5" /> Final Results — {sessionMeta.quizTitle}</h3>
            <BlooketLeaderboard players={sessionMeta.players} highlightUid={myUid} />
          </div>
        ) : (
          <div className="p-10 flex flex-col items-center gap-2.5 text-center text-slate-400">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-fuchsia-100 dark:from-indigo-950 dark:to-fuchsia-950 flex items-center justify-center">
              <Gamepad2 className="w-7 h-7 text-indigo-400" />
            </div>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400">No live quiz right now</p>
            <p className="text-xs text-slate-400">Ask your teacher to start one — you'll join automatically!</p>
          </div>
        )}
      </div>
    );
  }

  if (sessionMeta.status === 'lobby') {
    const playerCount = Object.keys(sessionMeta.players).length;
    return (
      <div className="p-8 flex flex-col items-center gap-3 text-center bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 dark:from-indigo-950/40 dark:via-slate-950 dark:to-fuchsia-950/20">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 animate-pulse">
          <Check className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">You're in — {sessionMeta.quizTitle}</h3>
        <p className="text-xs text-slate-400">Waiting for your teacher to start the quiz…</p>
        <p className="flex items-center gap-1.5 text-sm font-black text-indigo-600 dark:text-indigo-400"><Users className="w-4 h-4" /> {playerCount} player{playerCount === 1 ? '' : 's'} joined</p>
      </div>
    );
  }

  // --- Playing: self-paced trivia <-> Cafe mini-game loop ---
  const tokenPill = (
    <div className="flex items-center justify-between px-1">
      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{sessionMeta.quizTitle}</p>
      <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-black">
        <Coins className="w-3.5 h-3.5" /> {(myState?.tokens ?? 0).toLocaleString()}
      </span>
    </div>
  );

  if (!myState) {
    return <div className="p-10 flex items-center justify-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin" /></div>;
  }

  if (incorrectFlash) {
    return (
      <div className="p-5">
        {tokenPill}
        <div className="mt-4 p-8 rounded-3xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 flex flex-col items-center gap-2 text-center">
          <XIcon className="w-10 h-10 text-rose-500" />
          <h3 className="text-xl font-black text-rose-700 dark:text-rose-300">Incorrect</h3>
          <p className="text-xs text-rose-500 dark:text-rose-400">Next question coming up…</p>
        </div>
      </div>
    );
  }

  if (myState.phase === 'trivia' && myState.question) {
    const q = myState.question;
    return (
      <div className="p-5 space-y-4">
        {tokenPill}
        {myState.streak >= 2 && (
          <p className="flex items-center justify-center gap-1 text-[11px] font-black text-orange-500"><Flame className="w-3.5 h-3.5" /> {myState.streak} in a row!</p>
        )}
        <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 text-center">{q.question}</h3>
        <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto">
          {q.options.map((opt, i) => {
            const style = ANSWER_STYLES[i];
            return (
              <button
                key={i}
                type="button"
                disabled={submitting}
                onClick={() => handleAnswer(i)}
                className={`flex items-center gap-2.5 px-4 py-5 rounded-2xl text-white text-sm font-black text-left shadow-md transition-all ${style.bg} ${submitting ? 'opacity-60' : 'hover:brightness-110 hover:scale-[1.02] cursor-pointer active:scale-95'}`}
              >
                <AnswerShapeIcon index={i} className="w-5 h-5 shrink-0" />
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Cafe mini-game: 5 seconds to spend Tokens before being pulled
  // back into another question. ---
  if (myState.phase === 'minigame' && myState.minigame) {
    const { shopItems, purchases, label, emoji, gameMode } = myState.minigame;
    const theme = MODE_THEMES[gameMode];
    const pct = Math.round((minigameRemainingMs / myState.minigame.durationMs) * 100);
    return (
      <div className="p-5 space-y-4">
        {tokenPill}
        {justEarned !== null && (
          <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-center py-2 text-sm font-black shadow-md animate-pulse">
            <Sparkles className="w-4 h-4 inline mr-1" /> Correct! +{justEarned} Tokens
          </div>
        )}
        <div className={`p-5 rounded-3xl border-2 ${theme.border} ${theme.bg} space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className={`text-base font-black ${theme.headerText}`}>{emoji} {label}</h3>
            <span className={`text-[11px] font-black ${theme.headerText}`}>{Math.ceil(minigameRemainingMs / 1000)}s left</span>
          </div>
          <div className="h-2 rounded-full bg-white/60 dark:bg-black/20 overflow-hidden">
            <div className={`h-full bg-gradient-to-r ${theme.barFrom} ${theme.barTo} transition-all duration-100 linear`} style={{ width: `${pct}%` }} />
          </div>
          <div className="grid grid-cols-1 gap-2">
            {shopItems.map((item) => {
              const owned = purchases[item.id] || 0;
              const affordable = myState.tokens >= item.cost;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!affordable || buyingId === item.id}
                  onClick={() => handleBuy(item.id, item.cost)}
                  className={`flex items-center justify-between gap-2 px-4 py-3 rounded-2xl border-2 text-left transition-all ${
                    affordable
                      ? `${theme.ring} bg-white dark:bg-slate-900 cursor-pointer active:scale-[0.98]`
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {item.label} {owned > 0 && <span className={theme.headerText}>×{owned}</span>}
                  </span>
                  <span className={`shrink-0 flex items-center gap-1 text-xs font-black ${theme.headerText}`}>
                    {buyingId === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Coins className="w-3.5 h-3.5" />} {item.cost}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="text-center text-xs font-bold text-slate-400 animate-pulse">Back to trivia in {Math.ceil(minigameRemainingMs / 1000)}s…</p>
      </div>
    );
  }

  return <div className="p-10 flex items-center justify-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin" /></div>;
}
