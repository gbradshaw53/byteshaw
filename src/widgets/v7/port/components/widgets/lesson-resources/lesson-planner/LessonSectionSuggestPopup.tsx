/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sparkles, Loader2, X, Check, Link as LinkIcon } from 'lucide-react';
import { LessonSectionSuggestion } from './useLessonSectionSuggestions';

interface LessonSectionSuggestPopupProps {
  loading: boolean;
  suggestions: LessonSectionSuggestion[];
  /** Current value of each field (by key) — fields already containing text
   * default unchecked (so applying never silently overwrites something a
   * teacher already wrote) and are flagged "replaces existing text";
   * empty fields default checked. */
  currentValues: Record<string, string>;
  linkedSowLabel?: string | null;
  onApply: (values: Record<string, string>) => void;
  onClose: () => void;
  /** Viewport-relative fixed position (top/left/zIndex), computed by
   * LessonSectionSuggestButton.tsx from the trigger button's own position
   * and passed through since this popup is portaled to document.body. */
  style: React.CSSProperties;
}

/** Popup listing AI-suggested text for every field in one Lesson Plan
 * section (or one Delivery phase), opened by that section's "AI Suggest"
 * button. Same tick-list-then-apply shape as SkillSuggestionsPopup.tsx /
 * SyllabusReferenceModal.tsx, adapted for free-text fields instead of tags:
 * each row shows the full suggested paragraph, not just a short label. */
export function LessonSectionSuggestPopup({ loading, suggestions, currentValues, linkedSowLabel, onApply, onClose, style }: LessonSectionSuggestPopupProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Only pre-check fields that are currently empty — a field the teacher
    // has already written something into should never be silently
    // overwritten by a single click.
    setSelected(new Set(suggestions.filter((s) => !currentValues[s.key]?.trim()).map((s) => s.key)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestions.map((s) => s.key).join('|')]);

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const handleApply = () => {
    const values: Record<string, string> = {};
    suggestions.forEach((s) => {
      if (selected.has(s.key)) values[s.key] = s.text;
    });
    if (Object.keys(values).length === 0) return;
    onApply(values);
    onClose();
  };

  return (
    <div
      className="fixed w-[26rem] max-w-[90vw] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-3 text-left flex flex-col gap-2"
      style={{ ...style, overflowY: 'auto' }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between shrink-0">
        <span className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> AI Suggestions
        </span>
        <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {linkedSowLabel && (
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 rounded-lg px-2 py-1 shrink-0">
          <LinkIcon className="w-3 h-3 shrink-0" />
          <span className="truncate">Grounded in linked Scheme of Work: {linkedSowLabel}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-3 justify-center">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...
        </div>
      ) : suggestions.length === 0 ? (
        <p className="text-[11px] text-slate-400 dark:text-slate-500 py-2">
          No suggestions came back — try again once there's a bit more in the plan for context.
        </p>
      ) : (
        <>
          <div className="space-y-1.5 overflow-y-auto min-h-0 flex-1">
            {suggestions.map((s) => {
              const isSelected = selected.has(s.key);
              const hasExisting = !!currentValues[s.key]?.trim();
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => toggle(s.key)}
                  className={`w-full flex items-start gap-2 text-left px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-700'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {isSelected ? <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" /> : <span className="w-3.5 h-3.5 shrink-0" />}
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-black text-slate-700 dark:text-slate-200">{s.label}</span>
                      {hasExisting && (
                        <span className="text-[9px] font-bold uppercase text-rose-500 dark:text-rose-400">replaces existing text</span>
                      )}
                    </span>
                    <span className="block text-slate-600 dark:text-slate-400 font-medium whitespace-pre-wrap mt-0.5">{s.text}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleApply}
            disabled={selected.size === 0}
            className="w-full shrink-0 text-center px-3 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 rounded-lg text-xs font-black cursor-pointer"
          >
            Apply Selected ({selected.size})
          </button>
        </>
      )}
    </div>
  );
}
