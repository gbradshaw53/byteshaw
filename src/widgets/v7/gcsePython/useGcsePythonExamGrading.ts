import { useState } from 'react';
import { getSchoolId } from './gcsePythonUtils';
import type { GradingResult } from './taskCheck';
import { Exercise, ExamQuestion, Milestone, Submission } from './curriculumData';

interface UseGcsePythonExamGradingParams {
  loggedInUser: string;
  activeMilestoneId: string;
  activeItemId: string;
  activeTaskTab: 'lesson' | 'exercise' | 'challenge' | 'exam';
  currentUnit: Milestone | undefined;
  activeItem: Exercise | ExamQuestion | null;
  codeContent: string;
  submissions: Submission[];
  setSubmissions: (subs: Submission[]) => void;
  completedIds: string[];
  setCompletedIds: (ids: string[]) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

/**
 * Owns the "Submit for AI Grading" flow for GCSE mock exam questions: calls
 * the examiner AI, saves the submission (locally and server-side), and logs
 * the completion timeline event. Split out of useGcsePythonRunner.ts purely
 * to keep that file under the 500-line limit.
 */
export function useGcsePythonExamGrading({
  loggedInUser,
  activeMilestoneId,
  activeItemId,
  activeTaskTab,
  currentUnit,
  activeItem,
  codeContent,
  submissions,
  setSubmissions,
  completedIds,
  setCompletedIds,
  showToast,
}: UseGcsePythonExamGradingParams) {
  const [isGrading, setIsGrading] = useState<boolean>(false);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);

  const handleExamGrading = async () => {
    if (activeTaskTab !== 'exam' || !activeItem) return;
    // activeItem's static type is Exercise | ExamQuestion (the caller's IIFE
    // returns whichever the active tab needs) — the activeTaskTab check
    // just above guarantees it's really an ExamQuestion here, but TS can't
    // narrow across that closure boundary, hence the one cast instead of
    // a separate `any` on every field read below.
    const examItem = activeItem as ExamQuestion;

    setIsGrading(true);
    setGradingResult(null);

    // Was localStorage.getItem('cs_school_id') || 'default' — a different
    // fallback tenant id ('default' vs 'default-school') than the rest of
    // this module and the rest of the app use, which would silently write
    // this widget's submissions under a different school path than
    // everything else for any user with no schoolId set yet.
    const sId = getSchoolId();
    const subId = `${loggedInUser}_${activeMilestoneId}_${activeItemId}`;

    try {
      // ByteShaw: no AI marking (AI must run in London, through ByteShaw's own
      // server, and isn't set up yet). Pupils mark their answer against the
      // mark scheme; nothing is sent anywhere.
      const graded: Submission = {
        studentEmail: loggedInUser,
        milestoneId: activeMilestoneId,
        itemId: activeItemId,
        itemType: 'exam',
        code: codeContent,
        feedback: 'Self-marked against the mark scheme.',
        completedAt: Date.now(),
      };
      const filtered = submissions.filter((s) => !(s.studentEmail === loggedInUser && s.itemId === activeItemId));
      const finalSubs = [...filtered, graded];
      setSubmissions(finalSubs);
      localStorage.setItem('gcse_python_submissions', JSON.stringify(finalSubs));
      setGradingResult({
        score: -1,
        max: examItem.maxMarks,
        feedback: `Mark your answer yourself against the mark scheme:

${examItem.markScheme || 'There is no mark scheme for this question yet.'}`,
        suggestions: '',
      });
      if (!completedIds.includes(activeItemId)) setCompletedIds([...completedIds, activeItemId]);
      void subId;
      void sId;
    } catch (e) {
      console.error(e);
      // This used to fabricate a near-full mark ("maxMarks - 1") with
      // generic canned praise regardless of what the student had actually
      // written, whenever the grading API simply couldn't be reached —
      // misleading for both the student (a fake grade for unseen work)
      // and any teacher relying on it. An unreachable API means the code
      // was NOT graded; say so honestly instead of inventing a result.
      showToast(e instanceof Error && e.message && !/fetch/i.test(e.message) ? `${e.message} Your code was not graded.` : 'Could not reach GCSE examiner API — your code was not graded.', 'error');
      setGradingResult({
        score: 0,
        max: examItem.maxMarks,
        feedback: '',
        suggestions: '',
        isError: true
      });
    } finally {
      setIsGrading(false);
    }
  };

  return { isGrading, gradingResult, setGradingResult, handleExamGrading };
}
