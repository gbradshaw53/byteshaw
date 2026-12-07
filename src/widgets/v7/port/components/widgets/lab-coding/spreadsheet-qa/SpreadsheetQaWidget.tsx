/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Send, Sheet, Sparkles, ShieldAlert, Loader2 } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';

interface SpreadsheetQaWidgetProps {
  block: CurriculumBlock;
  isTeacherMode?: boolean;
  isEditingSettings?: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

interface QaExchange {
  id: string;
  question: string;
  answer: string;
  onTopic: boolean;
}

function getUserKey(): string {
  const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
  return loggedInUser && loggedInUser.trim()
    ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_')
    : 'guest_student';
}

const MAX_QUESTION_LENGTH = 500;

/** Year 7/8 Spreadsheet Q&A — a free-text "ask anything about spreadsheets"
 * AI helper. Deliberately NOT a general-purpose chatbot: every question is
 * sent to a strictly topic-scoped, safety-filtered endpoint
 * (aiSpreadsheetQaRoutes.ts) that only ever answers genuine spreadsheet
 * questions and explicitly redirects (never silently ignores) anything
 * else — off-topic responses render with a visibly different style here so
 * a student can never mistake a redirect for a real answer. */
export function SpreadsheetQaWidget({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: SpreadsheetQaWidgetProps) {
  const data = block.spreadsheetQaData || {};
  const persist = (updates: Partial<typeof data>) => {
    onUpdateBlock({ ...block, spreadsheetQaData: { ...data, ...updates } });
  };

  const title = data.title || block.title || 'Spreadsheet Q&A';
  const storageKey = `cs_spreadsheet_qa_${block.id}_${getUserKey()}`;

  const [exchanges, setExchanges] = useState<QaExchange[]>([]);
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = safeLocalStorageGet(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setExchanges(parsed);
      }
    } catch { /* first visit / corrupt save — start fresh */ }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    safeLocalStorageSet(storageKey, JSON.stringify(exchanges));
  }, [loaded, storageKey, exchanges]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [exchanges, isAsking]);

  const handleAsk = async () => {
    const trimmed = question.trim().slice(0, MAX_QUESTION_LENGTH);
    if (!trimmed || isAsking) return;
    setQuestion('');
    setIsAsking(true);

    // Last couple of exchanges only, for natural follow-ups ("what about
    // VLOOKUP instead?") — the server re-states its topic/safety rules on
    // every single call regardless, so a longer history can't be used to
    // gradually steer it off-topic.
    const recentHistory = exchanges.slice(-2).map((e) => ({ question: e.question, answer: e.answer }));

    try {
      const res = await fetch('/api/spreadsheet-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, recentHistory }),
      });
      const result = await res.json().catch(() => ({}));
      setExchanges((prev) => [...prev, {
        id: `qa-${Date.now()}`,
        question: trimmed,
        answer: result.answer || 'Sorry, I could not answer that — please try again.',
        onTopic: !!result.onTopic,
      }]);
    } catch {
      setExchanges((prev) => [...prev, {
        id: `qa-${Date.now()}`,
        question: trimmed,
        answer: 'Could not reach the AI helper — please check your connection and try again.',
        onTopic: false,
      }]);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden" id={`spreadsheet-qa-${block.id}`}>
      <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center shrink-0">
          <Sheet className="w-4.5 h-4.5 text-emerald-400" />
        </div>
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Year 7/8 · AI Spreadsheet Helper</span>
          <h2 className="text-base font-black text-white mt-0.5">{title}</h2>
        </div>
      </div>

      {isTeacherMode && isEditingSettings && (
        <div className="p-4 border-b border-slate-800 bg-slate-900/60 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">Widget Title</label>
            <input
              type="text"
              value={data.title || ''}
              onChange={(e) => persist({ title: e.target.value })}
              className="w-full border border-slate-700 rounded-lg px-3 py-1.5 text-sm bg-slate-900 text-white font-bold"
              placeholder="Widget Title"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">Instructions shown above the chat</label>
            <textarea
              value={data.instructions || ''}
              onChange={(e) => persist({ instructions: e.target.value })}
              rows={2}
              className="w-full border border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-slate-900 text-white resize-y"
            />
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed">
            Every question is answered by an AI strictly limited to spreadsheet topics (formulas, functions, formatting, charts) at a Year 7/8 reading level, with content-safety filtering on top. Off-topic or inappropriate questions are refused and redirected, never answered — this can't be turned off per-widget.
          </p>
        </div>
      )}

      <div className="p-5 space-y-4">
        {data.instructions && (
          <div className="flex items-start gap-2 bg-emerald-950/20 border border-emerald-900/50 rounded-xl p-3">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-xs text-emerald-200 leading-relaxed">{data.instructions}</p>
          </div>
        )}

        <div ref={scrollRef} className="max-h-[420px] min-h-[160px] overflow-y-auto space-y-3 pr-1">
          {exchanges.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-500 font-medium">
              Ask a question below to get started — e.g. "How do I add up a column of numbers?"
            </div>
          ) : (
            exchanges.map((ex) => (
              <div key={ex.id} className="space-y-1.5">
                <div className="flex justify-end">
                  <div className="max-w-[85%] bg-slate-800 text-slate-100 rounded-2xl rounded-tr-sm px-3.5 py-2 text-sm">{ex.question}</div>
                </div>
                <div className="flex justify-start">
                  <div className={`max-w-[85%] rounded-2xl rounded-tl-sm px-3.5 py-2 text-sm flex items-start gap-2 ${
                    ex.onTopic
                      ? 'bg-emerald-950/40 border border-emerald-900/60 text-emerald-100'
                      : 'bg-amber-950/40 border border-amber-900/60 text-amber-200'
                  }`}>
                    {ex.onTopic
                      ? <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      : <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />}
                    <span>{ex.answer}</span>
                  </div>
                </div>
              </div>
            ))
          )}
          {isAsking && (
            <div className="flex justify-start">
              <div className="bg-slate-800/70 rounded-2xl rounded-tl-sm px-3.5 py-2 text-sm text-slate-400 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking…
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAsk(); }}
            maxLength={MAX_QUESTION_LENGTH}
            disabled={isAsking}
            placeholder="Ask a spreadsheet question…"
            className="flex-1 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm bg-slate-900 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={handleAsk}
            disabled={isAsking || !question.trim()}
            className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white cursor-pointer transition-colors shrink-0"
            title="Ask"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-slate-500 text-center">This helper only answers spreadsheet questions — anything else will be politely redirected.</p>
      </div>
    </div>
  );
}
