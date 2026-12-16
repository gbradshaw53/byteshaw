/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { apiFetch } from '../../../../lib/api';

export interface ThemeMappingSuggestion {
  point: string;
  /** Short (1 sentence) explanation of how this specific lesson/unit maps
   * to that point — shown alongside the suggestion so a teacher can judge
   * it before adding, not just a bare tag name like Skills suggestions. */
  rationale: string;
}

/**
 * Fetches AI-suggested School Theme point mappings for one field (a unit
 * or a lesson) — "does this lesson map to any of our theme points, and
 * how?" rather than Skills' plain tag suggestion, since a school's theme
 * points are arbitrary and only make sense with a reason attached. Scoped
 * per hook instance, same as useSkillSuggestions, so each field's popup
 * open/loading/suggestions state stays independent.
 */
export function useThemeMappingSuggestions() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // ByteShaw: why there are no suggestions (not signed in as a teacher, server error), shown in the popup.
  const [notice, setNotice] = useState('');
  const [suggestions, setSuggestions] = useState<ThemeMappingSuggestion[]>([]);

  const fetchSuggestions = async (
    title: string,
    context: string,
    themeName: string,
    points: { label: string; description: string }[]
  ) => {
    setIsOpen(true);
    setLoading(true);
    setSuggestions([]);
    setNotice('');
    try {
      // ByteShaw: sent with the teacher's sign-in (the server's AI is for teachers), via apiFetch.
      const data = await apiFetch<{ mappings?: unknown }>('/api/suggest-theme-mapping', { method: 'POST', body: { title, context, themeName, points } });
      setSuggestions(Array.isArray(data.mappings) ? (data.mappings as typeof suggestions) : []);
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
