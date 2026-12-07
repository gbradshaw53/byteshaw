/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, Loader2, AlertCircle, RefreshCcw, CheckSquare, Square } from 'lucide-react';
import { API_BASE } from '../../../../utils/api';
import { COLOR_PRESETS } from './YearPlannerTopicManager';

interface SuggestedTopic { title: string; description: string; color: string }
interface SuggestedWeek { weekNumber: number; topic: string; title: string; objectives: string; activities: string; assessment: string }

interface YearPlannerAiSuggestModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: string;
  yearGroupLabel: string;
  termName: string;
  weeks: { id: string; weekNumber: number; title: string; objectives: string; topic?: string }[];
  existingTopics: string[];
  onApply: (payload: {
    newTopics: { title: string; color: string }[];
    weekUpdates: { weekId: string; topic: string; title: string; objectives: string; activities: string; assessment: string }[];
  }) => void;
}

// Matches the placeholder text handleAddWeek fills a brand-new week with —
// weeks still carrying it (or with no objectives at all) are treated as
// "blank" and pre-checked for the AI plan to fill in; anything a teacher
// has actually written is left unchecked by default so applying doesn't
// silently overwrite real work.
const isWeekBlank = (w: { title: string; objectives: string }) =>
  !w.objectives?.trim() || w.objectives.trim() === 'Enter learning objectives here...' || !w.title?.trim();

function colorNameToClass(colorName: string): string {
  const preset = COLOR_PRESETS.find(p => p.label.toLowerCase() === colorName.toLowerCase());
  return preset?.value || COLOR_PRESETS[0].value;
}

export function YearPlannerAiSuggestModal({
  isOpen, onClose, subject, yearGroupLabel, termName, weeks, existingTopics, onApply,
}: YearPlannerAiSuggestModalProps) {
  const [extraInstructions, setExtraInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<{ topics: SuggestedTopic[]; weeks: SuggestedWeek[] } | null>(null);
  const [includedWeekIds, setIncludedWeekIds] = useState<Set<string>>(new Set());

  const generate = async () => {
    setLoading(true);
    setError(null);
    setSuggestion(null);
    try {
      const response = await fetch(`${API_BASE}/api/suggest-year-planner-content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          yearGroupLabel,
          termName,
          weekCount: weeks.length,
          existingTopics,
          extraInstructions: extraInstructions.trim() || undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to generate suggestions.');
      }
      setSuggestion({ topics: data.topics || [], weeks: data.weeks || [] });
      // Pre-check only the weeks that look blank, so applying can't silently
      // clobber content a teacher already wrote.
      setIncludedWeekIds(new Set(weeks.filter(isWeekBlank).map(w => w.id)));
    } catch (err: any) {
      setError(err?.message || 'Failed to generate suggestions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleWeek = (weekId: string) => {
    setIncludedWeekIds(prev => {
      const next = new Set(prev);
      if (next.has(weekId)) next.delete(weekId); else next.add(weekId);
      return next;
    });
  };

  const selectAll = () => setIncludedWeekIds(new Set(weeks.map(w => w.id)));
  const selectNone = () => setIncludedWeekIds(new Set());

  const rows = useMemo(() => {
    if (!suggestion) return [];
    return weeks.map((w, idx) => ({ week: w, suggested: suggestion.weeks[idx] })).filter(r => r.suggested);
  }, [suggestion, weeks]);

  const handleApply = () => {
    if (!suggestion) return;
    const weekUpdates = rows
      .filter(r => includedWeekIds.has(r.week.id))
      .map(r => ({
        weekId: r.week.id,
        topic: r.suggested.topic,
        title: r.suggested.title,
        objectives: r.suggested.objectives,
        activities: r.suggested.activities,
        assessment: r.suggested.assessment,
      }));
    const usedTopicTitles = new Set(weekUpdates.map(u => u.topic.toLowerCase()));
    const newTopics = suggestion.topics
      .filter(t => usedTopicTitles.has(t.title.toLowerCase()))
      .map(t => ({ title: t.title, color: colorNameToClass(t.color) }));

    onApply({ newTopics, weekUpdates });
    onClose();
    setSuggestion(null);
    setExtraInstructions('');
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100010] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-black text-white">AI Suggest: Topics & Weekly Plan</h4>
              <p className="text-[11px] text-slate-400">{yearGroupLabel} · {termName} · {weeks.length} teaching weeks</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!suggestion && (
            <div className="space-y-3">
              <label className="block text-[11px] font-black uppercase text-slate-400">Extra guidance (optional)</label>
              <textarea
                value={extraInstructions}
                onChange={e => setExtraInstructions(e.target.value)}
                placeholder="e.g. Focus on Python and web design, build toward the mock exam in week 10, avoid repeating binary/data representation..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500"
              />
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
              <span className="text-xs font-bold">Designing a {weeks.length}-week plan...</span>
            </div>
          )}

          {suggestion && !loading && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h5 className="text-[11px] font-black uppercase text-indigo-300">Suggested Topics</h5>
                <div className="flex flex-wrap gap-2">
                  {suggestion.topics.map(t => (
                    <span
                      key={t.title}
                      title={t.description}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${colorNameToClass(t.color)}`}
                    >
                      {t.title}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h5 className="text-[11px] font-black uppercase text-amber-300">Weekly Plan — check which weeks to apply</h5>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={selectAll} className="text-[10.5px] font-bold text-slate-400 hover:text-white cursor-pointer">Select all</button>
                    <span className="text-slate-700">·</span>
                    <button type="button" onClick={selectNone} className="text-[10.5px] font-bold text-slate-400 hover:text-white cursor-pointer">Select none</button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {rows.map(({ week, suggested }) => {
                    const included = includedWeekIds.has(week.id);
                    const blank = isWeekBlank(week);
                    return (
                      <button
                        key={week.id}
                        type="button"
                        onClick={() => toggleWeek(week.id)}
                        className={`w-full text-left flex items-start gap-2.5 px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                          included ? 'bg-purple-600/10 border-purple-500/40' : 'bg-slate-950/60 border-slate-800 opacity-70'
                        }`}
                      >
                        {included ? <CheckSquare className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-white">{suggested.title}</span>
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">{suggested.topic}</span>
                            {!blank && <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">Has existing content</span>}
                          </div>
                          <p className="text-[10.5px] text-slate-400 mt-0.5 line-clamp-2">{suggested.objectives}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/50 shrink-0">
          <span className="text-[11px] text-slate-400">
            {suggestion ? 'Nothing is applied until you click Apply — you can still edit anything after.' : 'Uses AI to draft topics and lesson content — review before applying.'}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {suggestion && (
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-lg cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCcw className="w-3.5 h-3.5" /> Regenerate
              </button>
            )}
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-lg cursor-pointer">
              Cancel
            </button>
            {!suggestion ? (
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
                disabled={includedWeekIds.size === 0}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                Apply {includedWeekIds.size > 0 ? `(${includedWeekIds.size} week${includedWeekIds.size === 1 ? '' : 's'})` : ''}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
