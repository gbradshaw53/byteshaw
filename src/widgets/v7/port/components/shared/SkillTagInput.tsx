/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId, useState } from 'react';
import { X } from 'lucide-react';

interface SkillTagInputProps {
  value: string[];
  onChange: (skills: string[]) => void;
  /** Autocomplete source (typically the school's per-year-group skills
   * library) — purely a suggestion list via the native <datalist>, never a
   * restriction. A teacher can always type and commit any custom skill
   * that isn't on it. */
  suggestions?: string[];
  placeholder?: string;
  accentColor?: 'fuchsia' | 'indigo' | 'amber';
  /** 'light' (default) is a white field for light-background forms, e.g.
   * the Scheme of Work editor. 'dark' fits a dark admin-panel card, e.g.
   * the Skills Library settings tab. */
  variant?: 'light' | 'dark';
  /** Suppress the "no suggestions yet" hint — appropriate when this field
   * IS the place suggestions get defined (the Skills Library tab itself),
   * where the hint would otherwise nonsensically point back at itself. */
  hideEmptyHint?: boolean;
  /** Overrides the default "no suggestions yet" hint's wording/destination
   * (which otherwise assumes Skills Library) — pass this whenever the
   * suggestion source is a different settings screen, e.g. School Theme. */
  emptyHint?: string;
}

/**
 * A chip-based tag picker with free text entry: type a skill and press
 * Enter or comma to add it (deduped, case-insensitively against what's
 * already there), or pick one straight from the suggestions dropdown.
 * Shared between the Scheme of Work editor's Unit/Lesson "Skills" fields
 * and the Skills Library settings tab.
 */
export function SkillTagInput({
  value, onChange, suggestions = [], placeholder = 'Type a skill and press Enter…',
  accentColor = 'fuchsia', variant = 'light', hideEmptyHint = false, emptyHint,
}: SkillTagInputProps) {
  const [draft, setDraft] = useState('');
  const datalistId = useId();

  const ring = accentColor === 'indigo' ? 'focus:ring-indigo-400' : accentColor === 'amber' ? 'focus:ring-amber-400' : 'focus:ring-fuchsia-400';
  const chipBg = variant === 'dark'
    ? (accentColor === 'indigo' ? 'bg-indigo-950/70 text-indigo-300 border-indigo-800' : accentColor === 'amber' ? 'bg-amber-950/70 text-amber-300 border-amber-800' : 'bg-fuchsia-950/70 text-fuchsia-300 border-fuchsia-800')
    : (accentColor === 'indigo' ? 'bg-indigo-100 text-indigo-800 border-indigo-200' : accentColor === 'amber' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200');
  const fieldBox = variant === 'dark'
    ? 'border-slate-700 bg-slate-950'
    : 'border-slate-200 bg-white';
  const inputText = variant === 'dark' ? 'text-slate-100 placeholder:text-slate-500' : 'text-slate-800 placeholder:text-slate-400';
  const hintText = variant === 'dark' ? 'text-slate-500' : 'text-slate-400';

  const commitDraft = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const alreadyPresent = value.some((s) => s.toLowerCase() === trimmed.toLowerCase());
    if (!alreadyPresent) onChange([...value, trimmed]);
    setDraft('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitDraft();
    } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const handleRemove = (skill: string) => onChange(value.filter((s) => s !== skill));

  return (
    <div className="space-y-1.5">
      <div className={`flex flex-wrap items-center gap-1.5 w-full border rounded-xl px-2 py-1.5 focus-within:ring-2 ${fieldBox} ${ring}`}>
        {value.map((skill) => (
          <span key={skill} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10.5px] font-bold ${chipBg}`}>
            {skill}
            <button type="button" onClick={() => handleRemove(skill)} className="hover:opacity-70 cursor-pointer" title={`Remove "${skill}"`}>
              <X className="w-2.5 h-2.5" />
            </button>
          </span>
        ))}
        <input
          type="text"
          list={datalistId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          placeholder={value.length === 0 ? placeholder : 'Add another…'}
          className={`flex-1 min-w-[120px] text-xs font-semibold outline-none py-0.5 bg-transparent ${inputText}`}
        />
        <datalist id={datalistId}>
          {suggestions.filter((s) => !value.includes(s)).map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </div>
      {!hideEmptyHint && suggestions.length === 0 && (
        <p className={`text-[10px] font-medium ${hintText}`}>
          {emptyHint || 'No suggestions yet for this year group — add some in School Settings > Skills Library, or just type your own here.'}
        </p>
      )}
    </div>
  );
}
