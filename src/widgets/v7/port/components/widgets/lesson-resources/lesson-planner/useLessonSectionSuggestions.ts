/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LinkedSowSummary } from './lessonPlanSowLink';

export interface LessonSectionFieldDef {
  key: string;
  label: string;
}

export interface LessonSectionSuggestion extends LessonSectionFieldDef {
  text: string;
}

interface PhaseContext {
  phaseName?: string;
  timing?: string;
}

/**
 * Fetches AI-suggested text for one Lesson Plan section's fields (Setup,
 * Intent, a single Delivery phase, Adaptive, or Impact) — scoped per hook
 * instance so each section/phase's own "AI Suggest" button and popup gets
 * independent open/loading/suggestion state, same pattern as
 * useSkillSuggestions.ts and useSyllabusSuggestions.ts.
 */
export function useLessonSectionSuggestions() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<LessonSectionSuggestion[]>([]);

  const fetchSuggestions = async (
    fieldDefs: LessonSectionFieldDef[],
    lessonContext: Record<string, unknown>,
    sowContext: LinkedSowSummary | null,
    phase: PhaseContext | null = null
  ) => {
    setIsOpen(true);
    setLoading(true);
    setSuggestions([]);
    try {
      const res = await fetch('/api/suggest-lesson-plan-section', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: fieldDefs.map((f) => f.key), lessonContext, sowContext, phase }),
      });
      const data = await res.json();
      const raw: Record<string, string> = data.suggestions || {};
      setSuggestions(
        fieldDefs
          .map((f) => ({ key: f.key, label: f.label, text: (raw[f.key] || '').trim() }))
          .filter((f) => f.text)
      );
    } catch (err) {
      console.error('Failed to fetch AI lesson section suggestions:', err);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  return { isOpen, loading, suggestions, fetchSuggestions, close: () => setIsOpen(false) };
}
