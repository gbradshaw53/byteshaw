/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getFreshIdToken } from '../../../../utils/firebaseClient';

export interface BlooketQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

// A student's own live question never carries correctAnswer — the server
// checks correctness, see blooketSessionRoutes.ts's sanitizedQuestion.
export type BlooketLiveQuestion = Omit<BlooketQuestion, 'correctAnswer'>;

export interface BlooketPlayer {
  name: string;
  tokens: number;
  streak: number;
  phase: 'trivia' | 'minigame';
}

export interface BlooketShopItem {
  id: string;
  label: string;
  cost: number;
}

export type BlooketGameMode = 'cafe' | 'factory' | 'space' | 'ocean';

// Display metadata for the setup form's genre picker — the server is the
// source of truth for each mode's actual shop items/costs (see
// blooketSessionRoutes.ts's GAME_MODES), this is just enough to render
// the picker and the Cafe-phase header without waiting on a session.
export const BLOOKET_GAME_MODES: { id: BlooketGameMode; label: string; emoji: string }[] = [
  { id: 'cafe', label: 'Cafe', emoji: '☕' },
  { id: 'factory', label: 'Factory', emoji: '🏭' },
  { id: 'space', label: 'Space Station', emoji: '🚀' },
  { id: 'ocean', label: 'Underwater Lab', emoji: '🐙' },
];

export interface BlooketMinigameState {
  startedAt: string;
  durationMs: number;
  gameMode: BlooketGameMode;
  label: string;
  emoji: string;
  shopItems: BlooketShopItem[];
  purchases: Record<string, number>;
}

export interface BlooketSession {
  id: string;
  hostUid: string;
  hostName: string;
  subject: string;
  topic: string;
  yearGroupId: string;
  yearGroupLabel: string;
  quizTitle: string;
  status: 'review' | 'lobby' | 'playing' | 'ended';
  gameMode: BlooketGameMode;
  questionCount: number;
  // Only present for the host (the review/edit screen) — a student-facing
  // response never includes the question bank, see toPublicSessionInfo.
  questions?: BlooketQuestion[];
  players: Record<string, BlooketPlayer>;
  createdAt: string;
  updatedAt: string;
}

export interface BlooketMyState {
  status: 'playing';
  quizTitle: string;
  subject: string;
  topic: string;
  tokens: number;
  streak: number;
  phase: 'trivia' | 'minigame';
  gameMode: BlooketGameMode;
  question: BlooketLiveQuestion | null;
  minigame: BlooketMinigameState | null;
}

function getSchoolId(): string {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school';
}

async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getFreshIdToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-school-id': getSchoolId(),
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return fetch(path, { ...options, headers });
}

async function jsonOrThrow(res: Response): Promise<any> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Request failed');
  return data;
}

async function sessionOrThrow(res: Response): Promise<BlooketSession> {
  const data = await jsonOrThrow(res);
  return data.session as BlooketSession;
}

export async function createBlooketSession(subject: string, topic: string, yearGroupId: string, yearGroupLabel: string, questionCount: number, gameMode: BlooketGameMode): Promise<BlooketSession> {
  const res = await authFetch('/api/blooket-sessions', { method: 'POST', body: JSON.stringify({ subject, topic, yearGroupId, yearGroupLabel, questionCount, gameMode }) });
  return sessionOrThrow(res);
}

export async function getActiveBlooketSessionForMyYearGroup(): Promise<BlooketSession | null> {
  const res = await authFetch('/api/blooket-sessions/active');
  const data = await jsonOrThrow(res);
  return (data.session as BlooketSession) || null;
}

export async function getMyHostedActiveSession(): Promise<BlooketSession | null> {
  const res = await authFetch('/api/blooket-sessions/hosted/active');
  const data = await jsonOrThrow(res);
  return (data.session as BlooketSession) || null;
}

export async function getBlooketSession(id: string): Promise<BlooketSession> {
  const res = await authFetch(`/api/blooket-sessions/${id}`);
  return sessionOrThrow(res);
}

export async function joinBlooketSession(id: string): Promise<BlooketSession> {
  const res = await authFetch(`/api/blooket-sessions/${id}/join`, { method: 'POST' });
  return sessionOrThrow(res);
}

export async function updateBlooketQuestions(id: string, questions: BlooketQuestion[]): Promise<BlooketSession> {
  const res = await authFetch(`/api/blooket-sessions/${id}/update-questions`, { method: 'POST', body: JSON.stringify({ questions }) });
  return sessionOrThrow(res);
}

export async function regenerateBlooketQuiz(id: string): Promise<BlooketSession> {
  const res = await authFetch(`/api/blooket-sessions/${id}/regenerate`, { method: 'POST' });
  return sessionOrThrow(res);
}

export async function openBlooketLobby(id: string): Promise<BlooketSession> {
  const res = await authFetch(`/api/blooket-sessions/${id}/open-lobby`, { method: 'POST' });
  return sessionOrThrow(res);
}

export async function startBlooketSession(id: string): Promise<BlooketSession> {
  const res = await authFetch(`/api/blooket-sessions/${id}/start`, { method: 'POST' });
  return sessionOrThrow(res);
}

export async function endBlooketSession(id: string): Promise<BlooketSession> {
  const res = await authFetch(`/api/blooket-sessions/${id}/advance`, { method: 'POST', body: JSON.stringify({ action: 'end' }) });
  return sessionOrThrow(res);
}

// The self-paced loop's "where am I right now" poll — call on mount and
// again whenever the local 5s mini-game countdown reaches zero.
export async function getMyBlooketState(id: string): Promise<BlooketMyState> {
  const res = await authFetch(`/api/blooket-sessions/${id}/my-state`);
  return jsonOrThrow(res);
}

export async function submitMyBlooketAnswer(id: string, questionId: string, answerIndex: number): Promise<{
  isCorrect: boolean;
  tokens: number;
  streak: number;
  tokensAwarded?: number;
  minigame?: BlooketMinigameState;
  question?: BlooketLiveQuestion | null;
}> {
  const res = await authFetch(`/api/blooket-sessions/${id}/my-answer`, { method: 'POST', body: JSON.stringify({ questionId, answerIndex }) });
  return jsonOrThrow(res);
}

export async function buyBlooketItem(id: string, itemId: string): Promise<{ tokens: number; purchases: Record<string, number> }> {
  const res = await authFetch(`/api/blooket-sessions/${id}/buy`, { method: 'POST', body: JSON.stringify({ itemId }) });
  return jsonOrThrow(res);
}
