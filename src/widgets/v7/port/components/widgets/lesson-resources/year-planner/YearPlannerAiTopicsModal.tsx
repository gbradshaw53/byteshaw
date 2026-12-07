/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, Loader2, AlertCircle, RefreshCcw, CheckSquare, Square } from 'lucide-react';
import { API_BASE } from '../../../../utils/api';
import { COLOR_PRESETS } from './YearPlannerTopicManager';

interface SuggestedTopic { title: string; description: string; color: string }

interface YearPlannerAiTopicsModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: string;
  yearGroupLabel: string;
  existingTopics: string[];
  onApply: (payload: { newTopics: { title: string; color: string }[] }) => void;
}

function colorNameToClass(colorName: string): string {
  const preset = COLOR_PRESETS.find(p => p.label.toLowerCase() === colorName.toLowerCase());
  return preset?.value || COLOR_PRESETS[0].value;
}

export function YearPlannerAiTopicsModal({
  isOpen, onClose, subject, yearGroupLabel, existingTopics, onApply,
}: YearPlannerAiTopicsModalProps) {
  const [topicCount, setTopicCount] = useState(6);
  const [extraInstructions, setExtraInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topics, setTopics] = useState<SuggestedTopic[] | null>(null);
  const [includedTitles, setIncludedTitles] = useState<Set<string>>(new Set());

  const generate = async () => {
    setLoading(true);
    setError(null);
    setTopics(null);
    try {
      const response = await fetch(`${API_BASE}/api/suggest-year-planner-topics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          yearGroupLabel,
          existingTopics,
          topicCount,
          extraInstructions: extraInstructions.trim() || undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || 'Failed to generate topic suggestions.');
      const result: SuggestedTopic[] = data.topics || [];
      setTopics(result);
      setIncludedTitles(new Set(result.map(t => t.title)));
    } catch (err: any) {
      setError(err?.message || 'Failed to generate topic suggestions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleTopic = (title: string) => {
    setIncludedTitles(prev => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title); else next.add(title);
      return next;
    });
  };

  const handleApply = () => {
    if (!topics) return;
    const newTopics = topics
      .filter(t => includedTitles.has(t.title))
      .map(t => ({ title: t.title, color: colorNameToClass(t.color) }));
    onApply({ newTopics });
    onClose();
    setTopics(null);
    setExtraInstructions('');
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100010] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-black text-white">AI Suggest Topics</h4>
              <p className="text-[11px] text-slate-400">{yearGroupLabel} · {subject}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!topics && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">How many topics?</label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={topicCount}
                  onChange={e => setTopicCount(Math.max(1, Math.min(15, Number(e.target.value) || 1)))}
                  className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">Extra guidance (optional)</label>
                <textarea
                  value={extraInstructions}
                  onChange={e => setExtraInstructions(e.target.value)}
                  placeholder="e.g. Focus on practical/exam board specification areas, avoid repeating GCSE content..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500"
                />
              </div>
              {existingTopics.length > 0 && (
                <p className="text-[10.5px] text-slate-500">
                  Existing topics already covered (for context, won't be repeated): {existingTopics.join(', ')}
                </p>
              )}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl border flex items-center gap-2 text-xs font-bold bg-rose-950/40 border-rose-500/30 text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-xs font-bold">Suggesting topics...</span>
            </div>
          )}

          {topics && !loading && (
            <div className="space-y-1.5">
              <h5 className="text-[11px] font-black uppercase text-indigo-300">Suggested Topics — check which to add</h5>
              {topics.map(t => {
                const included = includedTitles.has(t.title);
                return (
                  <button
                    key={t.title}
                    type="button"
                    onClick={() => toggleTopic(t.title)}
                    className={`w-full text-left flex items-start gap-2.5 px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                      included ? 'bg-purple-600/10 border-purple-500/40' : 'bg-slate-950/60 border-slate-800 opacity-70'
                    }`}
                  >
                    {included ? <CheckSquare className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />}
                    <div className="min-w-0">
                      <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold border ${colorNameToClass(t.color)}`}>{t.title}</span>
                      <p className="text-[10.5px] text-slate-400 mt-1">{t.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/50 shrink-0">
          <span className="text-[11px] text-slate-400">
            {topics ? 'Nothing is applied until you click Apply.' : 'Uses AI to draft topics — review before applying.'}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {topics && (
              <button type="button" onClick={generate} disabled={loading} className="px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-lg cursor-pointer flex items-center gap-1.5 disabled:opacity-50">
                <RefreshCcw className="w-3.5 h-3.5" /> Regenerate
              </button>
            )}
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-lg cursor-pointer">
              Cancel
            </button>
            {!topics ? (
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Generate Suggestions
              </button>
            ) : (
              <button
                type="button"
                onClick={handleApply}
                disabled={includedTitles.size === 0}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                Apply {includedTitles.size > 0 ? `(${includedTitles.size})` : ''}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
