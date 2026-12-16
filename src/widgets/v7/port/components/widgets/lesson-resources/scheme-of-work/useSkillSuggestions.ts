/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { apiFetch } from '../../../../../../../lib/api';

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
  // ByteShaw: why there are no suggestions (not signed in as a teacher, server error), shown in the popup.
  const [notice, setNotice] = useState('');
  const [suggestions, setSuggestions] = useState<SkillSuggestion[]>([]);

  const fetchSuggestions = async (title: string, context: string, librarySuggestions: string[]) => {
    setIsOpen(true);
    setLoading(true);
    setSuggestions([]);
    setNotice('');
    try {
      // ByteShaw: sent with the teacher's sign-in (the server's AI is for teachers), via apiFetch.
      const data = await apiFetch<{ skills?: unknown }>('/api/suggest-sow-skills', { method: 'POST', body: { title, context, librarySuggestions } });
      setSuggestions(Array.isArray(data.skills) ? (data.skills as typeof suggestions) : []);
    } catch (err) {
      console.error('AI suggestions failed:', err);
      setSuggestions([]);
      setNotice(err instanceof Error ? err.message : 'AI suggestions aren\'t available right now.');
    } finally {
      setLoading(false);
    }
  };

  return { isOpen, loading, notice, suggestions, fetchSuggestions, close: () => setIsOpen(false) };
}
