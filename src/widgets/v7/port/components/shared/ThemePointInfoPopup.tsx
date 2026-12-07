/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Info, Sparkles, X } from 'lucide-react';

interface ThemePointInfoPopupProps {
  point: string;
  description: string;
  onClose: () => void;
  /** The AI's rationale for suggesting this point for THIS specific
   * lesson/unit (ThemeMappingSuggestion.rationale, carried over into
   * themeTagNotes when the suggestion was accepted) — shown above the
   * point's general, school-wide elaboration when present. Absent for a
   * tag a teacher typed by hand rather than accepted from a suggestion. */
  aiNote?: string;
}

/** Small anchored popup showing one School Theme point's elaboration —
 * opened by clicking a theme tag chip (SchoolThemeField.tsx) so a teacher
 * can check what a point actually means without leaving the lesson/unit
 * they're editing. A tag with no elaboration set just says so, rather than
 * the chip silently doing nothing when clicked. */
export function ThemePointInfoPopup({ point, description, onClose, aiNote }: ThemePointInfoPopupProps) {
  return (
    <div
      className="absolute z-30 mt-1 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-3 space-y-1.5 text-left"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1 min-w-0">
          <Info className="w-3 h-3 shrink-0" /> <span className="truncate">{point}</span>
        </span>
        <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      {aiNote && (
        <p className="text-[11.5px] text-amber-700 dark:text-amber-300 leading-relaxed bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg px-2 py-1.5 flex items-start gap-1.5">
          <Sparkles className="w-3 h-3 shrink-0 mt-0.5" />
          <span>{aiNote}</span>
        </p>
      )}
      <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
        {description || 'No elaboration added for this point yet — add one in School Settings > School Theme.'}
      </p>
    </div>
  );
}
