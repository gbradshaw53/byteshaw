/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';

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
    try {
      const res = await fetch('/api/suggest-theme-mapping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, context, themeName, points }),
      });
      const data = await res.json();
      setSuggestions(Array.isArray(data.mappings) ? data.mappings : []);
    } catch (err) {
      console.error('Failed to fetch AI theme mapping suggestions:', err);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  return { isOpen, loading, suggestions, fetchSuggestions, close: () => setIsOpen(false) };
}
