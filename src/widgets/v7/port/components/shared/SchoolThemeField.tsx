/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId, useState } from 'react';
import { Sparkles, X, Info, Plus } from 'lucide-react';
import { SchoolTheme, parseThemeTag } from '../../utils/schoolThemeUtils';
import { useThemeMappingSuggestions } from '../../hooks/useThemeMappingSuggestions';
import { ThemePointInfoPopup } from './ThemePointInfoPopup';
import { ThemeMappingSuggestionsPopup } from './ThemeMappingSuggestionsPopup';

interface SchoolThemeFieldProps {
  label: string;
  icon?: React.ReactNode;
  value: string[];
  onChange: (tags: string[]) => void;
  schoolTheme: SchoolTheme;
  aiTitle: string;
  aiContext: string;
  placeholder?: string;
  variant?: 'light' | 'dark';
  notes?: Record<string, string>;
  onNotesChange?: (notes: Record<string, string>) => void;
  onApplyBatch?: (tags: string[], notes: Record<string, string>) => void;
}

/**
 * A School Theme field structured as a two-row table:
 * - Row 1 (Header Row): The Theme / Strand names
 * - Row 2 (2nd Row): The AI suggested explanations (editable)
 */
export function SchoolThemeField({
  label,
  icon,
  value,
  onChange,
  schoolTheme,
  aiTitle,
  aiContext,
  placeholder,
  variant = 'light',
  notes,
  onNotesChange,
  onApplyBatch,
}: SchoolThemeFieldProps) {
  const [draft, setDraft] = useState('');
  const [openInfoFor, setOpenInfoFor] = useState<string | null>(null);
  const datalistId = useId();
  const ai = useThemeMappingSuggestions();

  const themeFieldLabel = schoolTheme.name || 'School Theme';
  const isDark = variant === 'dark';

  const fieldBorder = isDark ? 'border-slate-800' : 'border-amber-200/80';
  const tableBg = isDark ? 'bg-slate-950/80' : 'bg-amber-50/30';
  const headerBg = isDark ? 'bg-amber-950/70 border-amber-900/60 text-amber-300' : 'bg-amber-100/90 border-amber-300 text-amber-950';
  const cellBg = isDark ? 'bg-slate-900/80 text-slate-200' : 'bg-amber-50/40 text-slate-800';
  const inputBg = isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-amber-50/30 border-amber-200/80 text-slate-800';

  const commitDraft = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const { point, rationale } = parseThemeTag(trimmed);
    const nextTags = [...value];
    const nextNotes = { ...(notes || {}) };

    if (!nextTags.some((v) => parseThemeTag(v).point.toLowerCase() === point.toLowerCase())) {
      nextTags.push(point);
    }
    if (rationale) {
      nextNotes[point] = rationale;
    }

    if (onApplyBatch) {
      onApplyBatch(nextTags, nextNotes);
    } else {
      onChange(nextTags);
      if (rationale && onNotesChange) {
        onNotesChange(nextNotes);
      }
    }
    setDraft('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitDraft();
    }
  };

  const handleRemove = (tag: string) => {
    const { point } = parseThemeTag(tag);
    const nextTags = value.filter((t) => parseThemeTag(t).point.toLowerCase() !== point.toLowerCase());
    const nextNotes = { ...(notes || {}) };
    delete nextNotes[point];
    delete nextNotes[tag];

    if (onApplyBatch) {
      onApplyBatch(nextTags, nextNotes);
    } else {
      onChange(nextTags);
      if (onNotesChange) onNotesChange(nextNotes);
    }
    if (openInfoFor === tag || openInfoFor === point) setOpenInfoFor(null);
  };

  const handleUpdateNote = (point: string, newNote: string) => {
    const next = { ...(notes || {}) };
    if (newNote.trim()) {
      next[point] = newNote;
    } else {
      delete next[point];
    }
    if (onApplyBatch) {
      onApplyBatch(value, next);
    } else if (onNotesChange) {
      onNotesChange(next);
    }
  };

  return (
    <div className="relative space-y-2">
      {/* Field Label & AI Suggest Button */}
      <div className="flex items-center justify-between">
        <label className={`block text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          {icon}
          {label}
        </label>
        <button
          type="button"
          onClick={() => {
            const pointsToSuggest = schoolTheme.points.length > 0
              ? schoolTheme.points.map((p) => ({ label: p, description: schoolTheme.descriptions?.[p] || '' }))
              : [
                  { label: 'Problem Solving', description: 'Analytical decomposition and logical steps' },
                  { label: 'Oracy', description: 'Verbal reasoning and paired discussion' },
                  { label: 'Creativity', description: 'Innovative thinking and designing novel solutions' },
                  { label: 'Critical Thinking', description: 'Evaluating trade-offs and testing hypotheses' },
                  { label: 'Independence', description: 'Self-directed research and debugging' },
                ];
            ai.fetchSuggestions(aiTitle, aiContext, themeFieldLabel, pointsToSuggest);
          }}
          className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 dark:text-amber-400 px-2.5 py-1 rounded-lg cursor-pointer border border-amber-300/60 dark:border-amber-800/60 shadow-2xs transition-all"
          title={`AI-suggest how this maps to ${themeFieldLabel}`}
        >
          <Sparkles className="w-3 h-3 text-amber-500" /> Suggest
        </button>
      </div>

      {/* Two-Row Table: Row 1 = Theme Header, Row 2 = AI Explanation */}
      {value.length > 0 ? (
        <div className={`overflow-x-auto border ${fieldBorder} rounded-xl ${tableBg} shadow-2xs`}>
          <table className="w-full text-left text-xs border-collapse min-w-full">
            <thead>
              <tr className={headerBg}>
                {value.map((tag) => {
                  const { point } = parseThemeTag(tag);
                  return (
                    <th
                      key={tag}
                      className="py-2.5 px-3 font-extrabold border-r border-amber-300/40 dark:border-amber-800/40 last:border-r-0 align-middle min-w-[220px]"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="font-black text-xs truncate">{point}</span>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setOpenInfoFor(openInfoFor === point ? null : point)}
                            className="p-1 text-amber-600 dark:text-amber-400 hover:opacity-75 cursor-pointer rounded"
                            title="View theme elaboration"
                          >
                            <Info className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemove(tag)}
                            className="p-1 text-amber-800 dark:text-amber-300 hover:text-rose-500 cursor-pointer rounded"
                            title={`Remove "${point}"`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {openInfoFor === point && (
                        <div className="mt-1 relative font-normal text-left z-20">
                          <ThemePointInfoPopup
                            point={point}
                            description={schoolTheme.descriptions?.[point] || ''}
                            aiNote={notes?.[point] || notes?.[tag]}
                            onClose={() => setOpenInfoFor(null)}
                          />
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              <tr>
                {value.map((tag) => {
                  const { point, rationale } = parseThemeTag(tag);
                  const currentExplanation = notes?.[point] || notes?.[tag] || rationale || '';

                  return (
                    <td
                      key={tag}
                      className={`py-2.5 px-3 border-r border-slate-200 dark:border-slate-800/60 last:border-r-0 align-top min-w-[220px] ${cellBg}`}
                    >
                      {onNotesChange || onApplyBatch ? (
                        <textarea
                          value={currentExplanation}
                          onChange={(e) => handleUpdateNote(point, e.target.value)}
                          rows={3}
                          placeholder="AI activity match explanation..."
                          className="w-full bg-amber-50/60 dark:bg-slate-950/70 border border-amber-200/80 dark:border-slate-800 focus:border-amber-500 rounded-lg p-2.5 text-xs text-slate-800 dark:text-amber-100/95 placeholder:text-amber-700/40 dark:placeholder:text-slate-600 outline-none resize-y min-h-[76px] font-medium leading-relaxed"
                        />
                      ) : (
                        <p className="text-xs text-slate-700 dark:text-amber-100/90 font-medium leading-relaxed p-1">
                          {currentExplanation || 'Applied in lesson activities'}
                        </p>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Quick Add Tag / Strand Input */}
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          list={datalistId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          placeholder={value.length === 0 ? (placeholder || `Type or select a ${themeFieldLabel.toLowerCase()} strand and press Enter…`) : `+ Add another ${themeFieldLabel.toLowerCase()} strand…`}
          className={`flex-1 text-xs font-semibold rounded-xl px-3 py-2 border outline-none focus:ring-2 focus:ring-amber-500 ${inputBg}`}
        />
        {draft.trim() && (
          <button
            type="button"
            onClick={commitDraft}
            className="text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white px-3 py-2 rounded-xl cursor-pointer shrink-0 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 inline mr-1" /> Add Strand
          </button>
        )}
        <datalist id={datalistId}>
          {schoolTheme.points
            .filter((p) => !value.some((v) => parseThemeTag(v).point.toLowerCase() === p.toLowerCase()))
            .map((p) => (
              <option key={p} value={p} />
            ))}
        </datalist>
      </div>

      {ai.isOpen && (
        <ThemeMappingSuggestionsPopup
          loading={ai.loading}
          unavailable={ai.unavailable}
          suggestions={ai.suggestions}
          themeName={themeFieldLabel}
          currentTags={value}
          onAdd={(items) => {
            const nextTags = [...value];
            const nextNotes = { ...(notes || {}) };

            items.forEach((i) => {
              if (!nextTags.some((v) => parseThemeTag(v).point.toLowerCase() === i.point.toLowerCase())) {
                nextTags.push(i.point);
              }
              if (i.rationale) {
                nextNotes[i.point] = i.rationale;
              }
            });

            if (onApplyBatch) {
              onApplyBatch(nextTags, nextNotes);
            } else {
              onChange(nextTags);
              if (onNotesChange) {
                onNotesChange(nextNotes);
              }
            }
          }}
          onClose={ai.close}
        />
      )}
    </div>
  );
}
