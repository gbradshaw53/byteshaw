/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { API_BASE } from '../../../utils/api';
import { getFreshIdToken } from '../../../utils/firebaseClient';
import { WhiteboardBackground, WhiteboardSessionBoard, WhiteboardSessionInfo, WhiteboardStroke } from '../../../types';

// Same authed-fetch shape as useTimetableData.ts — Firebase ID token +
// x-school-id header, shared by every teacher/student call this feature
// makes against /api/whiteboard-sessions/*.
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

export async function createWhiteboardSession(title: string, questionPrompt: string, background: WhiteboardBackground): Promise<WhiteboardSessionInfo> {
  const data = await authedFetch('/api/whiteboard-sessions', {
    method: 'POST',
    body: JSON.stringify({ title, questionPrompt, background }),
  });
  return data.session;
}

export async function getWhiteboardSession(sessionId: string): Promise<{ session: WhiteboardSessionInfo; boards: WhiteboardSessionBoard[] }> {
  return authedFetch(`/api/whiteboard-sessions/${encodeURIComponent(sessionId)}`);
}

export async function getWhiteboardSessionState(sessionId: string): Promise<WhiteboardSessionInfo> {
  const data = await authedFetch(`/api/whiteboard-sessions/${encodeURIComponent(sessionId)}/state`);
  return data.session;
}

export async function patchWhiteboardSession(sessionId: string, updates: Partial<Pick<WhiteboardSessionInfo, 'title' | 'questionPrompt' | 'timerSeconds' | 'isTimerRunning' | 'timerStartedAt' | 'isActive' | 'background'>>): Promise<WhiteboardSessionInfo> {
  const data = await authedFetch(`/api/whiteboard-sessions/${encodeURIComponent(sessionId)}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return data.session;
}

export async function endWhiteboardSession(sessionId: string): Promise<void> {
  await authedFetch(`/api/whiteboard-sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' });
}

export async function joinWhiteboardSession(code: string): Promise<WhiteboardSessionInfo> {
  const data = await authedFetch('/api/whiteboard-sessions/join', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
  return data.session;
}

export async function saveWhiteboardSessionBoard(sessionId: string, strokes: WhiteboardStroke[], canvasWidth: number, canvasHeight: number): Promise<void> {
  await authedFetch(`/api/whiteboard-sessions/${encodeURIComponent(sessionId)}/board`, {
    method: 'PUT',
    body: JSON.stringify({ strokes, canvasWidth, canvasHeight }),
  });
}

export async function leaveWhiteboardSession(sessionId: string): Promise<void> {
  await authedFetch(`/api/whiteboard-sessions/${encodeURIComponent(sessionId)}/board`, { method: 'DELETE' });
}
