/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Swords, Maximize2, Users, Wifi, Copy, X, UserPlus, LogOut } from 'lucide-react';
import { auth } from '../../../../lib/firebase';
import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { HEX_CLASH_GAME_HTML } from './hexClashGameHtml';
import { useHexClashOnline } from './useHexClashOnline';

export interface HexClashBlockProps {
  isFullscreen?: boolean;
  setIsFullscreen?: (val: boolean) => void;
}

export interface RosterEntry { id: string; name: string; }
export interface HcInvite { id: string; fromName: string; sessionId: string; code: string; createdAt: string; }
export interface HcSession {
  id: string; code: string; hostUid: string; hostName: string;
  status: 'lobby' | 'active' | 'ended'; timeLeft: number; matchOver: boolean; winnerName: string | null;
  // Set by the host while a bonus quiz is being answered by a specific
  // player — relayed straight through from/to the iframe's own
  // hexclash_broadcast/hexclash_snapshot messages, see hexClashGameHtml.ts.
  pendingQuiz: { forUid: string; question: unknown; quizId: number } | null;
}
export interface HcPlayer { uid: string; name: string; isHost: boolean; slotIndex: number; input: any; state: any; }

export function getSchoolId(): string {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school';
}

export async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getFreshIdToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-school-id': getSchoolId(),
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return fetch(path, { ...options, headers });
}

/**
 * Renders the Hex Clash fighting game inside a sandboxed iframe (srcDoc) —
 * see hexClashGameHtml.ts for why this isn't ported into React. This
 * component's own job is everything AROUND that: the "invite a classmate"
 * lobby (real year-group roster, real invite delivery, a join code) and,
 * once a networked match is live, bridging postMessage traffic between the
 * iframe and this app's own server — see hexClashSessionRoutes.ts's doc
 * comment for the polling model this follows (same one Whiteboard/Mind Map
 * Sessions already use: no realtime listeners, short-interval polling).
 * The already-working same-screen local mode (hotseat, up to 4 players on
 * one keyboard) is untouched and offered as its own top-level choice.
 */
export function HexClashBlock({ isFullscreen, setIsFullscreen }: HexClashBlockProps) {
  const [mode, setMode] = useState<'menu' | 'local' | 'online'>('menu');
  const [invites, setInvites] = useState<HcInvite[]>([]);

  // Poll for incoming invites whenever this widget is mounted at all (even
  // the small non-fullscreen launch card) — a real invite needs somewhere
  // to actually surface, and this is the one place in the app that knows
  // how to act on one. A student who never has this widget open won't see
  // it until they do; see hexClashGameHtml.ts's networked-match doc
  // comment for the same "no realtime listeners" tradeoff elsewhere here.
  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await authFetch('/api/hex-clash-invites/mine');
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) setInvites(data);
      } catch {
        // A missed poll just tries again next interval — no need to surface it.
      }
    };
    poll();
    const timer = setInterval(poll, 5000);
    return () => { cancelled = true; clearInterval(timer); };
  }, []);

  const dismissInvite = async (id: string) => {
    setInvites((prev) => prev.filter((i) => i.id !== id));
    authFetch(`/api/hex-clash-invites/${id}`, { method: 'DELETE' }).catch(() => null);
  };

  const [acceptedCode, setAcceptedCode] = useState<string | null>(null);
  const acceptInvite = (invite: HcInvite) => {
    setAcceptedCode(invite.code);
    setMode('online');
    setIsFullscreen?.(true);
    dismissInvite(invite.id);
  };

  if (!isFullscreen) {
    return (
      <div className="bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 border border-cyan-500/30 rounded-2xl p-6 text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center">
          <Swords className="w-7 h-7 text-cyan-300" />
        </div>
        <h3 className="text-sm font-black text-white uppercase tracking-wider">Hex Clash</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          A 3D computer-scientist fighting game — battle classmates live from their own computers, or share one screen for a quick local match. Needs Full Screen to play.
        </p>
        {invites.length > 0 && (
          <div className="max-w-sm mx-auto space-y-1.5 text-left">
            {invites.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between gap-2 bg-cyan-950/40 border border-cyan-700/50 rounded-xl px-3 py-2">
                <span className="text-[11px] text-cyan-200"><strong>{inv.fromName}</strong> invited you to Hex Clash</span>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => acceptInvite(inv)} className="px-2 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-[10px] font-bold cursor-pointer">Join</button>
                  <button type="button" onClick={() => dismissInvite(inv.id)} className="p-1 text-slate-400 hover:text-white cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setIsFullscreen?.(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-black cursor-pointer shadow-lg shadow-cyan-950/30 transition-all"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          Launch Full Screen
        </button>
      </div>
    );
  }

  if (mode === 'menu') {
    return (
      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center gap-6 p-6 text-center">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-1">Hex Clash</h2>
          <p className="text-xs text-slate-400">Choose how you want to play.</p>
        </div>
        {invites.length > 0 && (
          <div className="w-full max-w-sm space-y-1.5">
            {invites.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between gap-2 bg-cyan-950/40 border border-cyan-700/50 rounded-xl px-3 py-2">
                <span className="text-[11px] text-cyan-200"><strong>{inv.fromName}</strong> invited you to a match</span>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => acceptInvite(inv)} className="px-2 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-[10px] font-bold cursor-pointer">Join</button>
                  <button type="button" onClick={() => dismissInvite(inv.id)} className="p-1 text-slate-400 hover:text-white cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => setMode('online')}
            className="flex items-center gap-2 px-5 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-sm font-black cursor-pointer shadow-lg"
          >
            <Wifi className="w-4 h-4" /> Play Online — Invite Classmates
          </button>
          <button
            type="button"
            onClick={() => setMode('local')}
            className="flex items-center gap-2 px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-black cursor-pointer border border-slate-700"
          >
            <Users className="w-4 h-4" /> Play Locally — Same Screen
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'local') {
    return <iframe title="Hex Clash" srcDoc={HEX_CLASH_GAME_HTML} className="w-full h-full border-0" sandbox="allow-scripts" />;
  }

  return <HexClashOnline onExitToMenu={() => setMode('menu')} initialCode={acceptedCode} />;
}

/** The "Play Online" flow: create-or-join a match, invite real classmates
 * from the caller's own year group, wait in a lobby, then a live match
 * bridging the iframe's postMessage traffic to the polling endpoints. */
function HexClashOnline({ onExitToMenu, initialCode }: { onExitToMenu: () => void; initialCode: string | null }) {
  const s = useHexClashOnline({ onExitToMenu, initialCode });
  const { session, players, roster, joinCodeInput, setJoinCodeInput, error, busy, iframeRef, isHost, createMatch, joinMatch, invitePlayer, startMatch, leaveOrEnd } = s;
  if (session && (session.status === 'active' || session.status === 'ended')) {
    // Kept mounted through 'ended' too — the KO/winner screen is the
    // game's own overlay inside the iframe (same one the local mode
    // shows), not something this wrapper renders. Only an explicit exit
    // from here (there's no in-iframe way back to this lobby for a
    // networked match, unlike local mode's own Rematch button) returns to
    // the menu — a rematch means starting a fresh match/session, not
    // reusing this one.
    return (
      <div className="relative w-full h-full">
        <iframe
          ref={iframeRef}
          title="Hex Clash Online"
          srcDoc={HEX_CLASH_GAME_HTML}
          className="w-full h-full border-0"
          sandbox="allow-scripts"
        />
        {session.status === 'ended' && (
          <button
            type="button"
            onClick={leaveOrEnd}
            className="absolute top-4 left-4 z-10 px-3 py-1.5 bg-slate-900/90 border border-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Back to Menu
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-slate-950 flex flex-col items-center justify-center p-6 text-center gap-5 overflow-y-auto">
      <button type="button" onClick={onExitToMenu} className="absolute top-4 left-4 text-slate-400 hover:text-white text-xs flex items-center gap-1 cursor-pointer">
        <X className="w-3.5 h-3.5" /> Back
      </button>

      {!session ? (
        <div className="w-full max-w-sm space-y-4">
          <h2 className="text-lg font-black text-white uppercase tracking-widest">Play Online</h2>
          <button
            type="button" disabled={busy} onClick={createMatch}
            className="w-full px-4 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-sm font-black cursor-pointer"
          >
            Start a New Match
          </button>
          <div className="flex items-center gap-2 text-slate-500 text-[10px] uppercase tracking-wider">
            <div className="flex-1 h-px bg-slate-800" />or join one<div className="flex-1 h-px bg-slate-800" />
          </div>
          <div className="flex gap-2">
            <input
              type="text" value={joinCodeInput} onChange={(e) => setJoinCodeInput(e.target.value)}
              placeholder="CODE" maxLength={6}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-center text-sm font-mono font-bold text-cyan-300 uppercase focus:outline-none focus:border-cyan-500"
            />
            <button
              type="button" disabled={busy} onClick={() => joinMatch(joinCodeInput)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Join
            </button>
          </div>
          {error && <p className="text-rose-400 text-xs">{error}</p>}
        </div>
      ) : (
        <div className="w-full max-w-md space-y-4">
          <h2 className="text-lg font-black text-white uppercase tracking-widest">Lobby</h2>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <span className="text-[10px] text-slate-500 font-mono uppercase">Match Code</span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-2xl font-black text-amber-400 font-mono tracking-widest">{session.code}</span>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(session.code)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer" title="Copy code"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-left">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Players ({players.length}/4)</span>
            <div className="space-y-1.5 mt-2">
              {players.map((p) => (
                <div key={p.uid} className="flex items-center gap-2 text-sm text-white">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                  {p.name} {p.isHost && <span className="text-[9px] text-amber-400 font-bold uppercase">Host</span>}
                </div>
              ))}
            </div>
          </div>

          {isHost && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-left">
              <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1.5"><UserPlus className="w-3.5 h-3.5" /> Invite from your Year Group</span>
              <div className="space-y-1.5 mt-2 max-h-40 overflow-y-auto">
                {roster.length === 0 ? (
                  <p className="text-xs text-slate-500">No other students found in your year group.</p>
                ) : roster.map((r) => {
                  const alreadyIn = players.some((p) => p.uid === r.id);
                  return (
                    <div key={r.id} className="flex items-center justify-between text-xs text-slate-200">
                      <span>{r.name}</span>
                      <button
                        type="button" disabled={alreadyIn || players.length >= 4}
                        onClick={() => invitePlayer(r.id)}
                        className="px-2 py-1 bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                      >
                        {alreadyIn ? 'In match' : 'Invite'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-2">
            {isHost && (
              <button
                type="button" disabled={players.length < 2}
                onClick={startMatch}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 rounded-xl text-xs font-black cursor-pointer"
              >
                Start Match ({players.length}/4)
              </button>
            )}
            <button type="button" onClick={leaveOrEnd} className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5">
              <LogOut className="w-3.5 h-3.5" /> {isHost ? 'End Match' : 'Leave'}
            </button>
          </div>
          {!isHost && <p className="text-[11px] text-slate-500">Waiting for the host to start the match…</p>}
        </div>
      )}
    </div>
  );
}
