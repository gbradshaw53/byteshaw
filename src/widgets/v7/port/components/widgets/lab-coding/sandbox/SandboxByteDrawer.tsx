/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Send, Lightbulb, RotateCcw, Bug, HelpCircle, Sparkles } from 'lucide-react';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { useByteChat, ByteContext, ByteMood } from './useByteChat';

const FACE: Record<ByteMood, string> = { happy: '🤖', thinking: '🧐', confused: '😵‍💫', excited: '🤩', proud: '😎' };
const LEVEL_NAMES = ['Nudge', 'Point', 'Pattern', 'Walkthrough'];

/** Byte's face: a bobbing robot whose expression follows the conversation. */
function ByteAvatar({ mood, size = 40, busy = false }: { mood: ByteMood; size?: number; busy?: boolean }) {
  return (
    <span className={`relative shrink-0 rounded-2xl flex items-center justify-center bg-gradient-to-br from-violet-500 to-indigo-600 shadow-md ${busy ? 'animate-pulse' : 'lab-bounce'}`} style={{ width: size, height: size, fontSize: size * 0.55, animationDuration: busy ? undefined : '2.6s' }}>
      <span aria-hidden="true">{FACE[mood]}</span>
      <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-2 rounded-full bg-violet-300" />
    </span>
  );
}

/** Ask Byte: a chat drawer. Byte sees the task, the student's code and
 *  its latest output, answers questions, and gives hints that get more
 *  specific each time (never the full answer). */
export function SandboxByteDrawer({ isByteOpen, setIsByteOpen, context }: { isByteOpen: boolean; setIsByteOpen: (open: boolean) => void; context: ByteContext }) {
  const chat = useByteChat(context);
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hasError = /Error|Traceback|bad input/i.test(context.output);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [chat.messages, chat.loading]);
  useEffect(() => {
    if (!isByteOpen) return;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 300);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsByteOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [isByteOpen, setIsByteOpen]);

  const send = (q?: string) => { if (chat.loading) return; void chat.ask(q); setDraft(''); };
  const quick = [
    hasError ? { icon: <Bug className="w-3.5 h-3.5" />, label: 'What does this error mean?' } : null,
    { icon: <HelpCircle className="w-3.5 h-3.5" />, label: 'Why isn’t my code working?' },
    { icon: <Sparkles className="w-3.5 h-3.5" />, label: 'Explain the task in simple words' },
  ].filter(Boolean) as { icon: React.ReactNode; label: string }[];
  const chips = chat.suggestions.length ? chat.suggestions.map((s) => ({ icon: <Sparkles className="w-3.5 h-3.5" />, label: s })) : quick;

  return createPortal(
    // z-[100010]: above InteractiveBlock's fullscreen wrapper (z-[100000]).
    <div className={`fixed inset-0 z-[100010] transition-opacity duration-300 ${isByteOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} id="byte-assistant-drawer-container">
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]" onClick={() => setIsByteOpen(false)} />

      <div className={`absolute inset-y-0 right-0 w-full sm:w-[440px] flex flex-col bg-slate-50 dark:bg-slate-950 shadow-2xl border-l border-slate-200 dark:border-slate-800 transition-transform duration-300 ease-out ${isByteOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="relative overflow-hidden px-5 py-4 bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-white">
          <div className="absolute -right-6 -top-8 w-32 h-32 rounded-full bg-white/10" />
          <div className="absolute right-16 -bottom-10 w-20 h-20 rounded-full bg-white/10" />
          <div className="relative flex items-center gap-3">
            <ByteAvatar mood={chat.mood} size={48} busy={chat.loading} />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold leading-tight">Ask Byte</h3>
              <p className="text-xs text-white/80 truncate">{chat.loading ? 'Thinking…' : `Helping with: ${context.title || 'this step'}`}</p>
            </div>
            <button type="button" onClick={chat.reset} className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 cursor-pointer" title="Start the chat again"><RotateCcw className="w-4 h-4" /></button>
            <button type="button" onClick={() => setIsByteOpen(false)} className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 cursor-pointer" title="Close"><X className="w-5 h-5" /></button>
          </div>
          {/* How specific the hints have got so far (not a button). */}
          <div className="relative mt-3 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/10 text-xs text-white/90">
            <Lightbulb className="w-4 h-4 shrink-0 text-amber-300" />
            <span className="flex-1">
              {chat.level === 0
                ? <>Stuck? Tap <b>Give me a hint</b>. Each hint is a bit more specific than the last.</>
                : chat.level >= 4
                  ? <>You&rsquo;ve had the most detailed hint. Byte still won&rsquo;t give the full answer!</>
                  : <>Hint {chat.level} of 4 used. The next one will {['point at the problem', 'show a pattern to follow', 'walk you through the fix'][chat.level - 1]}.</>}
            </span>
            <span className="flex gap-1 shrink-0" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => <span key={i} className={`w-2 h-2 rounded-full transition-colors duration-500 ${i < chat.level ? 'bg-amber-300' : 'bg-white/25'}`} />)}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {chat.messages.map((m) => (m.role === 'byte' ? (
            <div key={m.id} className="lab-rise flex items-end gap-2">
              <ByteAvatar mood={chat.mood} size={28} />
              <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 shadow-sm">
                {m.level && <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400">Hint {m.level} · {LEVEL_NAMES[m.level - 1]}</div>}
                <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 prose prose-sm prose-slate dark:prose-invert max-w-none"><RichTextRenderer content={m.text} /></div>
              </div>
            </div>
          ) : (
            <div key={m.id} className="lab-rise flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-br-md bg-gradient-to-br from-violet-600 to-indigo-600 text-white px-3.5 py-2 text-sm shadow-sm whitespace-pre-wrap">{m.text}</div>
            </div>
          )))}
          {chat.loading && (
            <div className="flex items-end gap-2">
              <ByteAvatar mood="thinking" size={28} busy />
              <div className="rounded-2xl rounded-bl-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 flex gap-1">
                {[0, 1, 2].map((i) => <span key={i} className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-4 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" disabled={chat.loading} onClick={() => send()} className="lab-sheen inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer">
              <Lightbulb className="w-3.5 h-3.5" /> {chat.level === 0 ? 'Give me a hint' : chat.level >= 4 ? 'Another hint' : 'A bigger hint'}
            </button>
            {chips.map((c) => (
              <button key={c.label} type="button" disabled={chat.loading} onClick={() => send(c.label)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-violet-200 dark:border-violet-900 text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/40 text-xs font-semibold disabled:opacity-50 cursor-pointer">
                {c.icon} {c.label}
              </button>
            ))}
          </div>
          <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) send(draft); }}>
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (draft.trim()) send(draft); } }}
              rows={1}
              maxLength={500}
              placeholder="Ask Byte a question…"
              className="flex-1 resize-none max-h-28 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400"
            />
            <button type="submit" disabled={!draft.trim() || chat.loading} className="shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow disabled:opacity-40 cursor-pointer" aria-label="Send"><Send className="w-4 h-4" /></button>
          </form>
          <p className="text-[11px] text-slate-400 text-center">Byte gives clues, not answers. It can see your code and its output.</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
