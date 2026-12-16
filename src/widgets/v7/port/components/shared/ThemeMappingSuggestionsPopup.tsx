/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sparkles, Loader2, X, Check } from 'lucide-react';
import { ThemeMappingSuggestion } from '../../hooks/useThemeMappingSuggestions';

interface ThemeMappingSuggestionsPopupProps {
  loading: boolean;
  suggestions: ThemeMappingSuggestion[];
  themeName: string;
  currentTags: string[];
  onAdd: (items: { point: string; rationale: string }[]) => void;
  onClose: () => void;
  /** ByteShaw: the server has no AI for this yet. */
  unavailable?: boolean;
}

export function ThemeMappingSuggestionsPopup({ loading, suggestions, themeName, currentTags, onAdd, onClose, unavailable }: ThemeMappingSuggestionsPopupProps) {
  const newSuggestions = suggestions.filter(
    (s) => !currentTags.some(
      (t) => t.toLowerCase() === s.point.toLowerCase() ||
             t.toLowerCase().startsWith(`${s.point.toLowerCase()}:`) ||
             t.toLowerCase().startsWith(`${s.point.toLowerCase()} -`)
    )
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSelected(new Set(newSuggestions.map((s) => s.point)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions.map((s) => s.point).join('|')]);

  const toggle = (point: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(point)) next.delete(point); else next.add(point);
      return next;
    });
  };

  const handleAddSelected = () => {
    const chosen = newSuggestions
      .filter((s) => selected.has(s.point))
      .map((s) => ({ point: s.point, rationale: s.rationale || 'Applied in lesson activities' }));
    onAdd(chosen);
    onClose();
  };

  return (
    <div
      className="absolute z-30 mt-1 w-[540px] max-w-[95vw] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-4 space-y-3.5 text-left"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <span className="text-xs font-black uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" /> AI Suggested {themeName} Mapping
        </span>
        <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-0.5">
          <X className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-8 justify-center">
          <Loader2 className="w-4 h-4 animate-spin text-amber-500" /> Analysing curriculum activities & generating pedagogical rationales...
        </div>
      ) : unavailable ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">AI suggestions aren't switched on in ByteShaw yet. Add the strands yourself.</p>
      ) : newSuggestions.length === 0 ? (
        <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">
          {suggestions.length === 0
            ? `No strands match this lesson's content.`
            : `All suggested strands are already added.`}
        </p>
      ) : (
        <>
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {newSuggestions.map((s) => {
              const isSelected = selected.has(s.point);
              return (
                <button
                  key={s.point}
                  type="button"
                  onClick={() => toggle(s.point)}
                  className={`w-full flex items-start gap-3 text-left p-3 rounded-xl border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50/90 dark:bg-amber-950/60 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-100 shadow-2xs'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 border ${
                    isSelected ? 'bg-amber-500 border-amber-600 text-white' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-extrabold text-xs block text-amber-700 dark:text-amber-300">{s.point}</span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium block mt-1 leading-relaxed">
                      {s.rationale}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleAddSelected}
            disabled={selected.size === 0}
            className="w-full text-center py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white rounded-xl text-xs font-black shadow-md cursor-pointer transition-all"
          >
            Add Selected Strands ({selected.size})
          </button>
        </>
      )}
    </div>
  );
}
