/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../../../utils/api';
import { getFreshIdToken } from '../../../../utils/firebaseClient';

export type ByteMood = 'happy' | 'thinking' | 'confused' | 'excited' | 'proud';
export interface ByteMsg { id: number; role: 'student' | 'byte'; text: string; level?: number }

export interface ByteContext {
  stepId: string | null;
  title: string;
  instructions: string;
  language: string;
  code: string;
  output: string;
  passed: boolean | null;
  /** Runs of this step that didn't pass yet. */
  attempts: number;
}

const GREETING = 'Hi, I’m **Byte**! I can see your code and what it printed. Ask me anything about this step, or tap **Give me a hint** and I’ll nudge you in the right direction.';

/** The Ask Byte conversation for the current Lab step. Each "hint" asks for
 *  the next, more specific level (up to 4); typed questions keep the level.
 *  The chat starts fresh on each step. */
export function useByteChat(ctx: ByteContext) {
  const [messages, setMessages] = useState<ByteMsg[]>([{ id: 0, role: 'byte', text: GREETING }]);
  const [mood, setMood] = useState<ByteMood>('happy');
  const [level, setLevel] = useState(0);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const nextId = useRef(1);
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  const reset = useCallback(() => {
    setMessages([{ id: 0, role: 'byte', text: GREETING }]);
    setMood('happy'); setLevel(0); setSuggestions([]);
  }, []);
  useEffect(() => { reset(); }, [ctx.stepId, reset]);
  // Cheer when the step is solved.
  useEffect(() => { if (ctx.passed === true) setMood('proud'); }, [ctx.passed]);

  const ask = useCallback(async (question?: string) => {
    if (loading) return;
    const text = question?.trim();
    const isHint = !text;
    const askLevel = isHint ? Math.min(4, level + 1) : Math.max(1, level);
    const history = messages.slice(1).map(({ role, text: t }) => ({ role, text: t }));
    setMessages((m) => [...m, { id: nextId.current++, role: 'student', text: text || 'Give me a hint' }]);
    setLoading(true); setMood('thinking'); setSuggestions([]);
    try {
      const c = ctxRef.current;
      const token = await getFreshIdToken();
      const res = await apiFetch('/api/ai/byte/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}`, 'x-school-id': localStorage.getItem('cs_school_id') || 'default-school' },
        body: JSON.stringify({ title: c.title, instructions: c.instructions, language: c.language, code: c.code, output: c.output, passed: c.passed, attempts: c.attempts, level: askLevel, message: text || '', history }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Byte couldn’t answer just now.');
      setMessages((m) => [...m, { id: nextId.current++, role: 'byte', text: data.reply, level: isHint ? askLevel : undefined }]);
      setMood(data.mood || 'happy');
      setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
      if (isHint) setLevel(askLevel);
    } catch (e) {
      setMessages((m) => [...m, { id: nextId.current++, role: 'byte', text: `Hmm, I couldn’t connect just then. ${e instanceof Error ? e.message : ''} Try again in a moment.` }]);
      setMood('confused');
    } finally {
      setLoading(false);
    }
  }, [loading, level, messages]);

  return { messages, mood, level, loading, suggestions, ask, reset };
}
