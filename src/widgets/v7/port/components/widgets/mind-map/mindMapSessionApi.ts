/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { API_BASE } from '../../../utils/api';
import { getFreshIdToken } from '../../../utils/firebaseClient';
import { MindMapData, MindMapSessionInfo, MindMapSessionParticipant } from '../../../types';

// Same authed-fetch shape as whiteboardSessionApi.ts — Firebase ID token +
// x-school-id header, shared by every teacher/student call this feature
// makes against /api/mind-map-sessions/*.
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

export async function createMindMapSession(title: string, mindMapData: MindMapData): Promise<MindMapSessionInfo> {
  const data = await authedFetch('/api/mind-map-sessions', {
    method: 'POST',
    body: JSON.stringify({ title, mindMapData }),
  });
  return data.session;
}

export async function getMindMapSession(sessionId: string): Promise<{ session: MindMapSessionInfo; participants: MindMapSessionParticipant[] }> {
  return authedFetch(`/api/mind-map-sessions/${encodeURIComponent(sessionId)}`);
}

export async function getMindMapSessionState(sessionId: string): Promise<MindMapSessionInfo> {
  const data = await authedFetch(`/api/mind-map-sessions/${encodeURIComponent(sessionId)}/state`);
  return data.session;
}

export async function patchMindMapSession(sessionId: string, updates: Partial<Pick<MindMapSessionInfo, 'title' | 'isActive' | 'isEditingLocked'>>): Promise<MindMapSessionInfo> {
  const data = await authedFetch(`/api/mind-map-sessions/${encodeURIComponent(sessionId)}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return data.session;
}

export async function endMindMapSession(sessionId: string): Promise<void> {
  await authedFetch(`/api/mind-map-sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' });
}

export async function joinMindMapSession(code: string): Promise<MindMapSessionInfo> {
  const data = await authedFetch('/api/mind-map-sessions/join', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
  return data.session;
}

export async function saveMindMapSessionMap(sessionId: string, mindMapData: MindMapData): Promise<void> {
  await authedFetch(`/api/mind-map-sessions/${encodeURIComponent(sessionId)}/map`, {
    method: 'PUT',
    body: JSON.stringify({ mindMapData }),
  });
}

export async function leaveMindMapSession(sessionId: string): Promise<void> {
  await authedFetch(`/api/mind-map-sessions/${encodeURIComponent(sessionId)}/leave`, { method: 'DELETE' });
}
