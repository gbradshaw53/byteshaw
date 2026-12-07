/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LessonPlannerData } from '../../../../types';
import { API_BASE } from '../../../../utils/api';

// Mirrors the server's CHECKED_FIELD_LABELS/PHASE_FIELD_LABELS
// (aiLessonPlanRoutes.ts) — exactly the fields the Student-Friendly
// Version export actually keeps, since a leaked SEN/EAL/differentiation
// reference only matters if the field it's typed into is one students
// will actually see.
export interface LanguageCheckIssue {
  field: string;
  fieldLabel: string;
  phaseIndex?: number;
  phaseName?: string;
  snippet: string;
  reason: string;
  suggestion?: string;
}

export interface LanguageCheckResult {
  clean: boolean;
  issues: LanguageCheckIssue[];
  source?: 'ai' | 'local';
}

function buildCheckPayload(data: LessonPlannerData) {
  return {
    subjectTopic: data.subjectTopic || '',
    yearGroupClass: data.yearGroupClass || '',
    priorLearning: data.priorLearning || '',
    keyVocabulary: data.keyVocabulary || '',
    learningObjective: data.learningObjective || '',
    successCriteria: data.successCriteria || '',
    phases: (data.phases || []).map((p) => ({
      phaseName: p.phaseName || '',
      timing: p.timing || '',
      phaseDescription: p.phaseDescription || '',
      studentActivity: p.studentActivity || '',
    })),
  };
}

/**
 * "Check Language (AI)" for the Lesson Plan export's Student-Friendly
 * Version — a teacher can easily type something like "extra scaffolding
 * for the SEN group" straight into Success Criteria or a phase's Student
 * Activity, a field the Student-Friendly export otherwise keeps as-is.
 * Section-level stripping (Adaptive Teaching, Impact, Teacher Activity)
 * can't catch that; this scans exactly the retained fields for it before
 * the plan goes out to students.
 */
export function useLessonPlanLanguageCheck() {
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<LanguageCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runCheck = async (data: LessonPlannerData) => {
    setIsChecking(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/check-lesson-plan-student-safety`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: buildCheckPayload(data) }),
      });
      if (!res.ok) throw new Error(`Server returned status ${res.status}`);
      const json = await res.json();
      setResult({
        clean: !!json.clean,
        issues: Array.isArray(json.issues) ? json.issues : [],
        source: json.source === 'local' ? 'local' : 'ai',
      });
    } catch (err) {
      console.warn('[Lesson Plan Language Check] Failed:', err);
      setError("Couldn't run the language check — check your connection and try again.");
    } finally {
      setIsChecking(false);
    }
  };

  const clearResult = () => {
    setResult(null);
    setError(null);
  };

  return { isChecking, result, error, runCheck, clearResult };
}
