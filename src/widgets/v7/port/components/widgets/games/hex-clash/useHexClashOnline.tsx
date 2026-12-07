// Split out of HexClashBlock.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Swords, Maximize2, Users, Wifi, Copy, X, UserPlus, LogOut } from 'lucide-react';
import { auth } from '../../../../lib/firebase';
import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { HEX_CLASH_GAME_HTML } from './hexClashGameHtml';
import { type RosterEntry, type HcSession, type HcPlayer, authFetch } from './HexClashBlock';

export function useHexClashOnline({ onExitToMenu, initialCode }: { onExitToMenu: () => void; initialCode: string | null }) {
  const [session, setSession] = useState<HcSession | null>(null);
  const [players, setPlayers] = useState<HcPlayer[]>([]);
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [joinCodeInput, setJoinCodeInput] = useState(initialCode || '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const myUid = auth.currentUser?.uid || '';
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const sessionIdRef = useRef<string | null>(null);
  const matchStartedRef = useRef(false);

  const isHost = session?.hostUid === myUid;

  const loadRoster = useCallback(async () => {
    try {
      const res = await authFetch('/api/hex-clash-sessions/roster');
      if (res.ok) setRoster(await res.json());
    } catch { /* roster is a nice-to-have for inviting; failing quietly is fine */ }
  }, []);

  const createMatch = async () => {
    setBusy(true); setError(null);
    try {
      const res = await authFetch('/api/hex-clash-sessions', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to start a match.');
      setSession(data.session);
      sessionIdRef.current = data.session.id;
      loadRoster();
    } catch (e: any) {
      setError(e.message || 'Failed to start a match.');
    } finally {
      setBusy(false);
    }
  };

  const joinMatch = async (code: string) => {
    if (!code.trim()) return;
    setBusy(true); setError(null);
    try {
      const res = await authFetch('/api/hex-clash-sessions/join', { method: 'POST', body: JSON.stringify({ code }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to join that match.');
      setSession(data.session);
      sessionIdRef.current = data.session.id;
    } catch (e: any) {
      setError(e.message || 'Failed to join that match.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (initialCode) joinMatch(initialCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const invitePlayer = async (targetUid: string) => {
    if (!sessionIdRef.current) return;
    authFetch(`/api/hex-clash-sessions/${sessionIdRef.current}/invite`, {
      method: 'POST', body: JSON.stringify({ targetUid }),
    }).catch(() => null);
  };

  const startMatch = async () => {
    if (!sessionIdRef.current) return;
    await authFetch(`/api/hex-clash-sessions/${sessionIdRef.current}`, {
      method: 'PATCH', body: JSON.stringify({ status: 'active' }),
    }).catch(() => null);
  };

  const leaveOrEnd = async () => {
    if (!sessionIdRef.current) return;
    if (isHost) {
      await authFetch(`/api/hex-clash-sessions/${sessionIdRef.current}`, { method: 'DELETE' }).catch(() => null);
    } else {
      await authFetch(`/api/hex-clash-sessions/${sessionIdRef.current}/leave`, { method: 'DELETE' }).catch(() => null);
    }
    onExitToMenu();
  };

  // Main poll loop, once a session exists — 400ms is a compromise between
  // "feels live" and not hammering Firestore; see hexClashSessionRoutes.ts's
  // doc comment for why this app polls here instead of using realtime
  // listeners. Also the ONLY place that relays postMessage traffic between
  // this client's iframe and the server, in both directions.
  useEffect(() => {
    if (!session) return;
    let cancelled = false;

    const tick = async () => {
      try {
        const res = await authFetch(`/api/hex-clash-sessions/${session.id}/state`);
        if (!res.ok || cancelled) return;
        const data = await res.json();
        setSession(data.session);
        setPlayers(data.players || []);

        const iframeWin = iframeRef.current?.contentWindow;
        if (!iframeWin) return;

        if (data.session.status === 'active' && !matchStartedRef.current) {
          matchStartedRef.current = true;
          iframeWin.postMessage({
            type: 'hexclash_init',
            network: {
              isHost,
              myUid,
              players: (data.players || []).map((p: HcPlayer) => ({ uid: p.uid, name: p.name })),
            },
          }, '*');
        }

        if (isHost) {
          // Feed the host's simulation everyone else's latest input.
          (data.players || []).forEach((p: HcPlayer) => {
            if (p.uid !== myUid && p.input) {
              iframeWin.postMessage({ type: 'hexclash_peer_input', uid: p.uid, input: p.input }, '*');
            }
          });
        } else {
          // Feed this guest's renderer everyone's latest host-simulated state.
          const states: Record<string, any> = {};
          (data.players || []).forEach((p: HcPlayer) => { if (p.state) states[p.uid] = p.state; });
          iframeWin.postMessage({
            type: 'hexclash_snapshot', states,
            timeLeft: data.session.timeLeft, matchOver: data.session.matchOver, winnerName: data.session.winnerName,
            pendingQuiz: data.session.pendingQuiz || null,
          }, '*');
        }
      } catch {
        // A missed poll tick just tries again — the next one catches up.
      }
    };

    tick();
    const timer = setInterval(tick, 400);
    return () => { cancelled = true; clearInterval(timer); };
  }, [session?.id, session?.status, isHost, myUid]);

  // Relays the iframe's own outgoing traffic to the server — a guest's
  // input, or the host's authoritative state broadcast / match-over call.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const msg = e.data;
      if (!msg || typeof msg !== 'object' || !sessionIdRef.current) return;
      if (msg.type === 'hexclash_input') {
        authFetch(`/api/hex-clash-sessions/${sessionIdRef.current}/input`, {
          method: 'PUT', body: JSON.stringify({ input: msg.input }),
        }).catch(() => null);
      } else if (msg.type === 'hexclash_broadcast') {
        authFetch(`/api/hex-clash-sessions/${sessionIdRef.current}/states`, {
          method: 'PUT', body: JSON.stringify({ states: msg.states }),
        }).catch(() => null);
        if (typeof msg.timeLeft === 'number' || 'pendingQuiz' in msg) {
          authFetch(`/api/hex-clash-sessions/${sessionIdRef.current}`, {
            method: 'PATCH', body: JSON.stringify({ timeLeft: msg.timeLeft, pendingQuiz: msg.pendingQuiz }),
          }).catch(() => null);
        }
      } else if (msg.type === 'hexclash_matchover') {
        authFetch(`/api/hex-clash-sessions/${sessionIdRef.current}`, {
          method: 'PATCH', body: JSON.stringify({ status: 'ended', matchOver: true, winnerName: msg.winnerName }),
        }).catch(() => null);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => () => {
    // Best-effort cleanup if this component unmounts mid-match (e.g. the
    // teacher/student navigates away) — not guaranteed to fire on a hard
    // tab close, same limitation every poll-based session in this app has.
    if (sessionIdRef.current) {
      const path = isHost
        ? `/api/hex-clash-sessions/${sessionIdRef.current}`
        : `/api/hex-clash-sessions/${sessionIdRef.current}/leave`;
      authFetch(path, { method: 'DELETE' }).catch(() => null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { onExitToMenu, initialCode, session, setSession, players, setPlayers, roster, setRoster, joinCodeInput, setJoinCodeInput, error, setError, busy, setBusy, myUid, iframeRef, sessionIdRef, matchStartedRef, isHost, loadRoster, createMatch, joinMatch, invitePlayer, startMatch, leaveOrEnd };
}

export type HexClashOnlineState = ReturnType<typeof useHexClashOnline>;
