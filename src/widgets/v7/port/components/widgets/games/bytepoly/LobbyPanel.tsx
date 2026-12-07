/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Bot, Copy, Crown, LogOut, Play, UserPlus, Users } from 'lucide-react';
import { useByteGameMultiplayer } from './useByteGameMultiplayer';
import { PlayerPieceToken } from './PlayerPieceToken';
import { tokenFor } from './playerTokens';

interface LobbyPanelProps {
  mp: ReturnType<typeof useByteGameMultiplayer>;
  onBack: () => void;
}

/** Create-or-join screen plus the waiting room once in a session — roster-
 * based direct invites to year-group classmates, a shareable join code as
 * a fallback, host-only bot seats, and a Start button once there are at
 * least 2 players. */
export function LobbyPanel({ mp, onBack }: LobbyPanelProps) {
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!mp.sessionId) {
      mp.refreshRoster();
      mp.refreshInvites();
    }
    // Deliberately keyed on sessionId alone — refreshRoster/refreshInvites
    // are stable (useCallback with no deps in useByteGameMultiplayer.ts),
    // but depending on them here too would make this effect only as safe
    // as that identity staying stable forever; keying on sessionId alone
    // can never loop regardless of how those functions are implemented.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mp.sessionId]);

  const handleCopyCode = () => {
    if (!mp.session?.code) return;
    navigator.clipboard?.writeText(mp.session.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  if (!mp.sessionId) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onBack} className="text-xs text-slate-400 hover:text-white cursor-pointer">&larr; Back</button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={mp.createGame}
            className="flex flex-col items-center gap-2 p-5 rounded-xl border border-cyan-700 bg-cyan-950/30 hover:bg-cyan-950/60 cursor-pointer transition-colors"
          >
            <Users className="w-6 h-6 text-cyan-400" />
            <span className="text-sm font-bold text-white">Host a Game</span>
            <span className="text-[11px] text-slate-400">Invite classmates or share a code</span>
          </button>
          <div className="flex flex-col items-center gap-2 p-5 rounded-xl border border-slate-700 bg-slate-900">
            <span className="text-sm font-bold text-white">Join with a Code</span>
            <div className="flex items-center gap-2 w-full">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={6}
                placeholder="ABC123"
                className="flex-1 min-w-0 text-center tracking-widest font-mono bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-sm"
              />
              <button
                type="button"
                onClick={() => mp.joinGame(joinCode)}
                disabled={joinCode.length < 4}
                className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
              >
                Join
              </button>
            </div>
          </div>
        </div>

        {mp.invites.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Invites waiting for you</h4>
            {mp.invites.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between gap-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2">
                <span className="text-xs text-slate-300">{inv.fromName} invited you (code {inv.code})</span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => mp.joinGame(inv.code)} className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer">Join</button>
                  <button type="button" onClick={() => mp.dismissInvite(inv.id)} className="text-[11px] text-slate-500 hover:text-slate-300 cursor-pointer">Dismiss</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {mp.error && <p className="text-xs text-rose-400">{mp.error}</p>}
      </div>
    );
  }

  const players = [...mp.playerDocs].sort((a, b) => a.slotIndex - b.slotIndex);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Game Code</span>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black tracking-widest text-white font-mono">{mp.session?.code}</span>
            <button type="button" onClick={handleCopyCode} className="text-slate-400 hover:text-white cursor-pointer" title="Copy code">
              <Copy className="w-3.5 h-3.5" />
            </button>
            {copied && <span className="text-[10px] text-emerald-400">Copied!</span>}
          </div>
        </div>
        <button type="button" onClick={mp.leaveGame} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 cursor-pointer">
          <LogOut className="w-3.5 h-3.5" /> Leave
        </button>
      </div>

      <div className="space-y-1.5">
        {players.map((p) => (
          <div key={p.uid} className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2">
            <PlayerPieceToken token={tokenFor(p.tokenId)} size="sm" />
            {p.isHost ? <Crown className="w-3.5 h-3.5 text-amber-400" /> : p.isBot ? <Bot className="w-3.5 h-3.5 text-slate-400" /> : <Users className="w-3.5 h-3.5 text-slate-400" />}
            <span className="text-sm font-bold text-white">{p.name}</span>
            {p.isHost && <span className="text-[9px] uppercase tracking-wide text-amber-400 font-black">Host</span>}
          </div>
        ))}
      </div>

      {mp.isHost && (
        <div className="space-y-3 pt-2 border-t border-slate-800">
          {mp.roster.length > 0 && (
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Invite a classmate</h4>
              <div className="flex flex-wrap gap-1.5">
                {mp.roster.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => mp.inviteClassmate(s.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500 hover:text-cyan-300 cursor-pointer"
                  >
                    <UserPlus className="w-3 h-3" /> {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={mp.addBot}
            disabled={players.length >= 4}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5" /> Add a Bot
          </button>
          <button
            type="button"
            onClick={mp.startGame}
            disabled={players.length < 2}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-black text-sm cursor-pointer transition-colors"
          >
            <Play className="w-4 h-4" /> Start Game
          </button>
        </div>
      )}
      {!mp.isHost && <p className="text-xs text-slate-500 text-center">Waiting for the host to start the game…</p>}
      {mp.error && <p className="text-xs text-rose-400">{mp.error}</p>}
    </div>
  );
}
