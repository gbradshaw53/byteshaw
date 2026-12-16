/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles } from 'lucide-react';
import { SkillTagInput } from '../../../shared/SkillTagInput';
import { useSkillSuggestions } from './useSkillSuggestions';
import { SkillSuggestionsPopup } from './SkillSuggestionsPopup';

interface SkillFieldWithSuggestionsProps {
  label: string;
  icon?: React.ReactNode;
  value: string[];
  onChange: (skills: string[]) => void;
  /** The school's skills-library suggestions for this year group — both
   * the tag input's own autocomplete AND biases what the AI suggests
   * (it's told to prefer reusing these before inventing new wording). */
  librarySuggestions: string[];
  /** What the AI bases its suggestions on — a unit's title + topic
   * summary, or a lesson's title + objectives. */
  aiTitle: string;
  aiContext: string;
  placeholder?: string;
}

/** A Skills tag field (SkillTagInput) plus a "Suggest" button that opens a
 * small popup of AI-suggested skills to tick and add — combines both
 * pieces so SchemeOfWorkEditor.tsx only needs one line per Skills field
 * instead of wiring the popup's open/loading state inline twice. */
export function SkillFieldWithSuggestions({ label, icon, value, onChange, librarySuggestions, aiTitle, aiContext, placeholder }: SkillFieldWithSuggestionsProps) {
  const ai = useSkillSuggestions();

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-1">
        <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
          {icon}
          {label}
        </label>
        <button
          type="button"
          onClick={() => ai.fetchSuggestions(aiTitle, aiContext, librarySuggestions)}
          className="inline-flex items-center gap-1 text-[10px] font-bold text-fuchsia-600 hover:text-fuchsia-800 bg-fuchsia-50 hover:bg-fuchsia-100 dark:bg-fuchsia-950/40 dark:hover:bg-fuchsia-950/70 dark:text-fuchsia-400 px-2 py-0.5 rounded-md cursor-pointer"
          title="AI-suggest skills based on this title and objectives/summary"
        >
          <Sparkles className="w-3 h-3" /> Suggest
        </button>
      </div>

      <SkillTagInput value={value} onChange={onChange} suggestions={librarySuggestions} placeholder={placeholder} />

      {ai.isOpen && (
        <SkillSuggestionsPopup
          loading={ai.loading}
          unavailable={ai.unavailable}
          suggestions={ai.suggestions}
          currentSkills={value}
          onAdd={(skills) => onChange([...value, ...skills.filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()))])}
          onClose={ai.close}
        />
      )}
    </div>
  );
}
