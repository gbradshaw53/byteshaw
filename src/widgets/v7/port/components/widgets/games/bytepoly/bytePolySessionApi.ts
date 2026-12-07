/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { API_BASE } from '../../../../utils/api';
import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { GameAction, PendingQuiz, PlayerState } from './types';

// Same authed-fetch shape as mindMapSessionApi.ts/whiteboardSessionApi.ts —
// Firebase ID token + x-school-id header, shared by every call this feature
// makes against /api/bytepoly-sessions*.
async function authedFetch(path: string, options: RequestInit = {}) {
  const token = await getFreshIdToken();
  const schoolId = (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school';
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || ''}`,
      'x-school-id': schoolId,
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export interface BytePolySessionMeta {
  id: string;
  code: string;
  hostUid: string;
  hostName: string;
  status: 'lobby' | 'active' | 'ended';
  turnOrder: string[];
  currentTurnIndex: number;
  round: number;
  maxRounds: number;
  lastRoll: [number, number] | null;
  bountyPot: number;
  winnerId: string | null;
  turnPhase: string;
  pendingCardId: string | null;
  pendingQuiz: PendingQuiz | null;
  log: { id: string; round: number; turnPlayerId: string; message: string; at: number }[];
}

export interface BytePolyPlayerDoc extends Partial<PlayerState> {
  uid: string;
  name: string;
  isHost: boolean;
  isBot: boolean;
  slotIndex: number;
  pendingAction: GameAction | null;
}

export interface BytePolyRosterEntry { id: string; name: string }
export interface BytePolyInvite { id: string; sessionId: string; code: string; fromName: string; createdAt: string }

export async function getBytePolyRoster(): Promise<BytePolyRosterEntry[]> {
  return authedFetch('/api/bytepoly-sessions/roster');
}

export async function getMyBytePolyInvites(): Promise<BytePolyInvite[]> {
  return authedFetch('/api/bytepoly-invites/mine');
}

export async function dismissBytePolyInvite(inviteId: string): Promise<void> {
  await authedFetch(`/api/bytepoly-invites/${encodeURIComponent(inviteId)}`, { method: 'DELETE' });
}

export async function createBytePolySession(): Promise<BytePolySessionMeta> {
  const data = await authedFetch('/api/bytepoly-sessions', { method: 'POST' });
  return data.session;
}

export async function inviteBytePolyClassmate(sessionId: string, targetUid: string): Promise<void> {
  await authedFetch(`/api/bytepoly-sessions/${encodeURIComponent(sessionId)}/invite`, {
    method: 'POST',
    body: JSON.stringify({ targetUid }),
  });
}

export async function joinBytePolySession(code: string): Promise<BytePolySessionMeta> {
  const data = await authedFetch('/api/bytepoly-sessions/join', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
  return data.session;
}

export async function getBytePolySessionState(sessionId: string): Promise<{ session: BytePolySessionMeta; players: BytePolyPlayerDoc[] }> {
  return authedFetch(`/api/bytepoly-sessions/${encodeURIComponent(sessionId)}/state`);
}

/** Host-only: pushes the full resulting state after resolving a turn. */
export async function pushBytePolyState(sessionId: string, sessionMeta: Partial<BytePolySessionMeta>, players: BytePolyPlayerDoc[]): Promise<void> {
  await authedFetch(`/api/bytepoly-sessions/${encodeURIComponent(sessionId)}/state`, {
    method: 'PUT',
    body: JSON.stringify({ sessionMeta, players }),
  });
}

/** Non-host: submits the one decision it's currently this player's turn to make. */
export async function submitBytePolyAction(sessionId: string, action: GameAction): Promise<void> {
  await authedFetch(`/api/bytepoly-sessions/${encodeURIComponent(sessionId)}/action`, {
    method: 'PUT',
    body: JSON.stringify({ action }),
  });
}

export async function leaveBytePolySession(sessionId: string): Promise<void> {
  await authedFetch(`/api/bytepoly-sessions/${encodeURIComponent(sessionId)}/leave`, { method: 'DELETE' });
}

export async function endBytePolySession(sessionId: string): Promise<void> {
  await authedFetch(`/api/bytepoly-sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' });
}
