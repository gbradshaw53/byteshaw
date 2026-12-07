/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, Loader2, AlertCircle, RefreshCcw, CheckSquare, Square } from 'lucide-react';
import { API_BASE } from '../../../../utils/api';
import { COLOR_PRESETS } from './YearPlannerTopicManager';

interface SuggestedWeek { weekNumber: number; topic: string; title: string; objectives: string; activities: string; assessment: string }

interface YearPlannerAiWeeksModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: string;
  yearGroupLabel: string;
  weeks: { id: string; weekNumber: number; title: string; objectives: string }[];
  existingTopics: string[];
  onApply: (payload: {
    newTopics: { title: string; color: string }[];
    weekUpdates: { weekId: string; topic: string; title: string; objectives: string; activities: string; assessment: string }[];
  }) => void;
}

// Matches the placeholder text a brand-new week is created with — weeks
// still carrying it (or with no objectives at all) are treated as "blank"
// and pre-checked for the AI plan to fill in.
const isWeekBlank = (w: { title: string; objectives: string }) =>
  !w.objectives?.trim() || w.objectives.trim() === 'Enter learning objectives here...' || !w.title?.trim();

function colorNameToClass(colorName: string): string {
  const preset = COLOR_PRESETS.find(p => p.label.toLowerCase() === colorName.toLowerCase());
  return preset?.value || COLOR_PRESETS[0].value;
}

export function YearPlannerAiWeeksModal({
  isOpen, onClose, subject, yearGroupLabel, weeks, existingTopics, onApply,
}: YearPlannerAiWeeksModalProps) {
  const minWeek = weeks.length > 0 ? Math.min(...weeks.map(w => w.weekNumber)) : 1;
  const maxWeek = weeks.length > 0 ? Math.max(...weeks.map(w => w.weekNumber)) : 1;

  const [topicName, setTopicName] = useState('');
  const [fromWeek, setFromWeek] = useState(minWeek);
  const [toWeek, setToWeek] = useState(Math.min(minWeek + 3, maxWeek));
  const [extraInstructions, setExtraInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestedWeeks, setSuggestedWeeks] = useState<SuggestedWeek[] | null>(null);
  const [includedWeekIds, setIncludedWeekIds] = useState<Set<string>>(new Set());

  // Weeks in the chosen range, in order — this is what the generated
  // suggestion (always exactly this many entries) maps onto by position.
  const targetWeeks = useMemo(
    () => weeks.filter(w => w.weekNumber >= fromWeek && w.weekNumber <= toWeek).sort((a, b) => a.weekNumber - b.weekNumber),
    [weeks, fromWeek, toWeek]
  );

  const generate = async () => {
    if (!topicName.trim() || targetWeeks.length === 0) return;
    setLoading(true);
    setError(null);
    setSuggestedWeeks(null);
    try {
      const response = await fetch(`${API_BASE}/api/suggest-year-planner-weeks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          yearGroupLabel,
          topic: topicName.trim(),
          weekCount: targetWeeks.length,
          extraInstructions: extraInstructions.trim() || undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || 'Failed to generate a weekly plan.');
      setSuggestedWeeks(data.weeks || []);
      setIncludedWeekIds(new Set(targetWeeks.filter(isWeekBlank).map(w => w.id)));
    } catch (err: any) {
      setError(err?.message || 'Failed to generate a weekly plan. Please try again.');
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

  const rows = useMemo(() => {
    if (!suggestedWeeks) return [];
    return targetWeeks.map((w, idx) => ({ week: w, suggested: suggestedWeeks[idx] })).filter(r => r.suggested);
  }, [suggestedWeeks, targetWeeks]);

  const handleApply = () => {
    if (!suggestedWeeks) return;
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
    if (weekUpdates.length === 0) return;

    const isNewTopic = !existingTopics.some(t => t.toLowerCase() === topicName.trim().toLowerCase());
    const newTopics = isNewTopic
      ? [{ title: topicName.trim(), color: colorNameToClass(COLOR_PRESETS[existingTopics.length % COLOR_PRESETS.length].label) }]
      : [];

    onApply({ newTopics, weekUpdates });
    onClose();
    setSuggestedWeeks(null);
    setTopicName('');
    setExtraInstructions('');
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100010] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-black text-white">AI Plan Weeks for a Topic</h4>
              <p className="text-[11px] text-slate-400">{yearGroupLabel} · {subject}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!suggestedWeeks && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">Topic</label>
                <input
                  type="text"
                  list="ai-weeks-existing-topics"
                  value={topicName}
                  onChange={e => setTopicName(e.target.value)}
                  placeholder="e.g. Python Programming Fundamentals"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500"
                />
                <datalist id="ai-weeks-existing-topics">
                  {existingTopics.map(t => <option key={t} value={t} />)}
                </datalist>
                <p className="text-[10.5px] text-slate-500 mt-1">Pick an existing topic or type a new one — it'll be added if it doesn't exist yet.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">From week #</label>
                  <input
                    type="number"
                    min={minWeek}
                    max={maxWeek}
                    value={fromWeek}
                    onChange={e => setFromWeek(Math.max(minWeek, Math.min(maxWeek, Number(e.target.value) || minWeek)))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">To week #</label>
                  <input
                    type="number"
                    min={minWeek}
                    max={maxWeek}
                    value={toWeek}
                    onChange={e => setToWeek(Math.max(minWeek, Math.min(maxWeek, Number(e.target.value) || maxWeek)))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 -mt-1">
                {targetWeeks.length > 0 ? `${targetWeeks.length} week${targetWeeks.length === 1 ? '' : 's'} selected (Week ${fromWeek}–${toWeek}).` : 'No weeks in that range.'}
              </p>

              <div>
                <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">Extra guidance (optional)</label>
                <textarea
                  value={extraInstructions}
                  onChange={e => setExtraInstructions(e.target.value)}
                  placeholder="e.g. Build toward a practical assessment in the final week..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500"
                />
              </div>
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
              <span className="text-xs font-bold">Planning {targetWeeks.length} week{targetWeeks.length === 1 ? '' : 's'}...</span>
            </div>
          )}

          {suggestedWeeks && !loading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-[11px] font-black uppercase text-amber-300">"{topicName}" — check which weeks to apply</h5>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setIncludedWeekIds(new Set(targetWeeks.map(w => w.id)))} className="text-[10.5px] font-bold text-slate-400 hover:text-white cursor-pointer">Select all</button>
                  <span className="text-slate-700">·</span>
                  <button type="button" onClick={() => setIncludedWeekIds(new Set())} className="text-[10.5px] font-bold text-slate-400 hover:text-white cursor-pointer">Select none</button>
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
                          {!blank && <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">Has existing content</span>}
                        </div>
                        <p className="text-[10.5px] text-slate-400 mt-0.5 line-clamp-2">{suggested.objectives}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/50 shrink-0">
          <span className="text-[11px] text-slate-400">
            {suggestedWeeks ? 'Nothing is applied until you click Apply.' : 'Uses AI to draft a weekly plan — review before applying.'}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {suggestedWeeks && (
              <button type="button" onClick={generate} disabled={loading} className="px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-lg cursor-pointer flex items-center gap-1.5 disabled:opacity-50">
                <RefreshCcw className="w-3.5 h-3.5" /> Regenerate
              </button>
            )}
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white rounded-lg cursor-pointer">
              Cancel
            </button>
            {!suggestedWeeks ? (
              <button
                type="button"
                onClick={generate}
                disabled={loading || !topicName.trim() || targetWeeks.length === 0}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Generate Plan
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
