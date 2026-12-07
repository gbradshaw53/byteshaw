/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { getExamBoardSyllabus, ExamBoard, QualificationLevel, SyllabusSpecSection } from '../../../../utils/examBoardSyllabusData';
import { API_BASE } from '../../../../utils/api';

export type { ExamBoard, QualificationLevel };
export type SuggestedSection = SyllabusSpecSection;

/**
 * Fetches the picked exam board/qualification level's real specification
 * section list (see examBoardSyllabusData.ts — transcribed from that
 * board's own published specification) for SyllabusReferenceModal.tsx.
 * Provides instant initial client-side data with optional API refresh.
 */
export function useSyllabusSuggestions(defaultBoard: ExamBoard = 'Edexcel', defaultLevel: QualificationLevel = 'GCSE') {
  const [examBoard, setExamBoard] = useState<ExamBoard>(defaultBoard);
  const [level, setLevel] = useState<QualificationLevel>(defaultLevel);
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<SuggestedSection[]>(() => getExamBoardSyllabus(defaultLevel, defaultBoard));

  const fetchSuggestions = async (board: ExamBoard, title: string, context: string, qualLevel: QualificationLevel = level) => {
    setExamBoard(board);
    setLevel(qualLevel);
    // Immediately display static syllabus sections so the teacher never sees an empty or stuck list
    const localFallback = getExamBoardSyllabus(qualLevel, board);
    setSections(localFallback);

    try {
      const url = `${API_BASE}/api/suggest-syllabus-sections`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examBoard: board, level: qualLevel, title, context }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.sections) && data.sections.length > 0) {
          setSections(data.sections);
        }
      }
    } catch (err) {
      console.warn('[Syllabus] Network fetch failed, using local exam board syllabus data:', err);
    } finally {
      setLoading(false);
    }
  };

  return { examBoard, level, loading, sections, fetchSuggestions };
}
