/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';

/** One AI-suggested skill tag plus a short, lesson-specific reason it was
 * suggested — shown under the tag in SkillSuggestionsPopup so a teacher
 * can judge it before adding, same as School Theme's mapping suggestions. */
export interface SkillSuggestion {
  skill: string;
  rationale: string;
}

/**
 * Fetches AI-suggested skill tags for one Skills field (a unit or a
 * lesson) — scoped per hook instance, so each SkillFieldWithSuggestions
 * usage gets its own independent open/loading/suggestions state without
 * needing a key to disambiguate which field's popup is open.
 */
export function useSkillSuggestions() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // ByteShaw: true when the server has no AI for this (it answers "not found"), so the popup says so.
  const [unavailable, setUnavailable] = useState(false);
  const [suggestions, setSuggestions] = useState<SkillSuggestion[]>([]);

  const fetchSuggestions = async (title: string, context: string, librarySuggestions: string[]) => {
    setIsOpen(true);
    setLoading(true);
    setSuggestions([]);
    setUnavailable(false);
    try {
      const res = await fetch('/api/suggest-sow-skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, context, librarySuggestions }),
      });
      if (!res.ok) {
        setUnavailable(true);
        return;
      }
      const data = await res.json();
      setSuggestions(Array.isArray(data.skills) ? data.skills : []);
    } catch (err) {
      console.error('Failed to fetch AI skill suggestions:', err);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  return { isOpen, loading, unavailable, suggestions, fetchSuggestions, close: () => setIsOpen(false) };
}
