/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { CurriculumBlock, PrepCodingQuestion } from '../../../../types';
import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { saveAssessmentScore, fetchRecordedScore } from '../../../../utils/assessmentScoreTracking';
import { isStaffRole } from '../../../../utils/userRoles';
import { PrepCodingResult } from './usePrepCodingState';

function getSchoolId(): string {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school';
}

/** Submits one question's code to the AI marking route
 * (server/aiRoutes/aiPrepCodingMarkRoutes.ts) and returns its suggested
 * mark — same fetch shape as saveAssessmentScore in
 * assessmentScoreTracking.ts. blockId/blockTitle/sectionId identify which
 * widget this is FOR (same reasoning as useHtmlAppAiBridge.ts's own
 * comment: "the widget's identity comes from the website, never from the
 * page") so the server can record the submission against the right block
 * for the teacher's Review Submissions panel. */
export async function markPrepCodingAnswer(params: {
  code: string;
  prompt: string;
  markScheme?: string;
  maxMarks: number;
  blockId: string;
  blockTitle?: string;
  sectionId?: string;
  /** false = hand in for the teacher to mark, no AI call. */
  aiMarking?: boolean;
}): Promise<PrepCodingResult | { error: string }> {
  try {
    const token = await getFreshIdToken();
    if (!token) return { error: 'You need to be signed in to submit this for marking.' };
    const res = await fetch('/api/ai/prep-coding/mark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, 'x-school-id': getSchoolId() },
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { error: data.error || 'The AI could not mark this.' };
    return { marks: data.marks, max: data.max, feedback: data.feedback, pending: !!data.pending };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Network error — check your connection and try again.' };
  }
}

/**
 * Combines every question's AI-SUGGESTED mark into one provisional score
 * for this whole widget and records it via the shared saveAssessmentScore
 * endpoint — exactly CpuWalkthroughWidget.tsx's own multi-part scoring
 * pattern (see its doc comment), including the same highWaterMark floor
 * so a fresh device/cleared localStorage can never undercut a mark this
 * student already has recorded. This is only ever a placeholder: once a
 * teacher reviews the actual submitted code (PrepCodingTeacherReviewModal.tsx)
 * and allocates a real mark, that PATCHes the same recorded score directly
 * and is what Markbook actually shows from then on — this sync just means
 * a column isn't sitting empty before a teacher's had the chance to mark.
 * The recorded earned/max either way is what makes this widget pickable
 * as a Markbook "Lab Activity" source (Assessment-type `assessment_score`
 * metric) — no separate Markbook-specific plumbing needed here.
 */
export function usePrepCodingScoreSync(
  block: CurriculumBlock,
  questions: PrepCodingQuestion[],
  results: Record<string, PrepCodingResult>,
  userRole: string | undefined,
  sectionId: string | undefined
) {
  const highWaterMarkRef = useRef(0);
  const [floorLoaded, setFloorLoaded] = useState(false);

  useEffect(() => {
    if (isStaffRole(userRole)) { setFloorLoaded(true); return; }
    let active = true;
    fetchRecordedScore(block.id).then((existing) => {
      if (!active) return;
      if (existing) highWaterMarkRef.current = existing.earned;
      setFloorLoaded(true);
    });
    return () => { active = false; };
  }, [block.id, userRole]);

  const combinedEarned = questions.reduce((sum, q) => sum + (results[q.id]?.marks || 0), 0);
  const combinedMax = questions.reduce((sum, q) => sum + (q.maxMarks || 0), 0);
  const allGraded = questions.length > 0 && questions.every((q) => results[q.id] !== undefined);

  useEffect(() => {
    if (isStaffRole(userRole) || !floorLoaded || combinedMax <= 0) return;
    if (combinedEarned <= highWaterMarkRef.current) return;
    const timer = setTimeout(() => {
      highWaterMarkRef.current = combinedEarned;
      saveAssessmentScore({
        blockId: block.id,
        blockTitle: block.title || block.prepCodingData?.title || 'Prep Coding',
        blockType: 'quiz',
        sectionId,
        earned: combinedEarned,
        max: combinedMax,
        markComplete: allGraded,
      });
    }, 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combinedEarned, combinedMax, allGraded, floorLoaded, userRole]);

  return { combinedEarned, combinedMax, allGraded };
}
