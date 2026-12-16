/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sparkles, Loader2, X, Check } from 'lucide-react';
import { SkillSuggestion } from './useSkillSuggestions';

interface SkillSuggestionsPopupProps {
  loading: boolean;
  suggestions: SkillSuggestion[];
  /** Skills already on this field — filtered out of the list so the popup
   * only ever offers genuinely new tags to add. */
  currentSkills: string[];
  onAdd: (skills: string[]) => void;
  onClose: () => void;
  /** ByteShaw: the server has no AI for this yet. */
  unavailable?: boolean;
}

/** Small anchored popup listing AI-suggested skills as a tick-list, each
 * with its own short rationale (same treatment as School Theme's mapping
 * suggestions), opened by the "Suggest" button next to a Skills field.
 * Selected (all, by default) on open so one click adds everything;
 * individual items can be unchecked first. */
export function SkillSuggestionsPopup({ loading, suggestions, currentSkills, onAdd, onClose, unavailable }: SkillSuggestionsPopupProps) {
  const newSuggestions = suggestions.filter((s) => !currentSkills.some((c) => c.toLowerCase() === s.skill.toLowerCase()));
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSelected(new Set(newSuggestions.map((s) => s.skill)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions.map((s) => s.skill).join('|')]);

  const toggle = (s: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s); else next.add(s);
      return next;
    });
  };

  return (
    <div
      className="absolute z-30 mt-1 w-96 max-w-[90vw] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-3 space-y-2 text-left"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase text-fuchsia-600 dark:text-fuchsia-400 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> AI Suggested Skills
        </span>
        <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-3 justify-center">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...
        </div>
      ) : unavailable ? (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 py-2">AI suggestions aren't switched on in ByteShaw yet. Type your own, or pick from the school's list as you type.</p>
      ) : newSuggestions.length === 0 ? (
        <p className="text-[11px] text-slate-400 dark:text-slate-500 py-2">
          No new suggestions — the current skills already cover what the AI would tag.
        </p>
      ) : (
        <>
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {newSuggestions.map((s) => {
              const isSelected = selected.has(s.skill);
              return (
                <button
                  key={s.skill}
                  type="button"
                  onClick={() => toggle(s.skill)}
                  className={`w-full flex items-start gap-2 text-left px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-fuchsia-100 dark:bg-fuchsia-950/70 border-fuchsia-400 dark:border-fuchsia-700 text-fuchsia-800 dark:text-fuchsia-300'
                      : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {isSelected ? <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" /> : <span className="w-3.5 h-3.5 shrink-0" />}
                  <span>
                    <span className="font-black block">{s.skill}</span>
                    {s.rationale && <span className="block font-medium opacity-90 mt-0.5">{s.rationale}</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => { onAdd(Array.from(selected)); onClose(); }}
            disabled={selected.size === 0}
            className="w-full text-center px-3 py-1.5 bg-fuchsia-600 hover:bg-fuchsia-700 disabled:opacity-40 text-white rounded-lg text-xs font-bold cursor-pointer"
          >
            Add Selected ({selected.size})
          </button>
        </>
      )}
    </div>
  );
}
