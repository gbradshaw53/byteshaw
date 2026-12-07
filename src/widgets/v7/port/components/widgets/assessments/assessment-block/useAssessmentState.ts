/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../../utils/safeStorage';
import { computeAssessmentScore } from './computeAssessmentScore';
import { saveAssessmentScore, fetchAttemptCount } from '../../../../utils/assessmentScoreTracking';
import { saveWidgetProgress, fetchWidgetProgress } from '../../../../utils/widgetProgressSync';
import { markWidgetGenuinelyComplete } from '../../../../utils/markWidgetComplete';
import { isStaffRole } from '../../../../utils/userRoles';
import { BLANK_PROGRESS, getFinishedStorageKey, getProgressStorageKey, loadProgress, type PersistedAssessmentProgress } from './assessmentProgressStore';

export function useAssessmentState(block: CurriculumBlock, userRole?: string, sectionId?: string) {
  const progressKey = `${block.id}_assessment`;

  // Tabs: 'mcq' | 'text' | 'youtube' | 'dragdrop' | 'match'
  const [assessmentActiveTab, setAssessmentActiveTab] = useState<'mcq' | 'text' | 'youtube' | 'dragdrop' | 'match'>('mcq');

  // AI Generation States
  const [aiPrompt, setAiPrompt] = useState(block.assessmentData?.title || block.title || '');
  // Default to whatever was actually used to generate the questions
  // already on this block (year group, and the MCQ/written counts), not a
  // hardcoded "Year 7" / 3 / 2 — reopening the AI panel on an existing
  // assessment used to silently reset these every time.
  const [aiYearGroup, setAiYearGroup] = useState(block.assessmentData?.yearGroup || 'Year 7');
  const [aiNumMcqs, setAiNumMcqs] = useState(block.assessmentData?.mcqQuestions?.length || 3);
  const [aiNumTexts, setAiNumTexts] = useState(block.assessmentData?.textQuestions?.length || 2);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuccess, setAiSuccess] = useState(false);
  // Set when the AI generation actually fell back to the local
  // generic/keyword-matched question bank instead of a real, on-topic
  // Gemini generation (a timeout, a malformed JSON response, or the API
  // key missing) — previously indistinguishable from a real success, which
  // is what made repeated/off-topic fallback content look like the AI
  // itself being unreliable rather than a specific, nameable failure.
  const [aiUsedFallback, setAiUsedFallback] = useState(false);

  // Student interaction states — initial value hydrated from this
  // student's saved progress for this exact block, if any.
  const [assessmentMcqAnswers, setAssessmentMcqAnswers] = useState<Record<string, number>>(() => loadProgress(block.id).assessmentMcqAnswers);
  const [assessmentMcqChecked, setAssessmentMcqChecked] = useState<Record<string, boolean>>(() => loadProgress(block.id).assessmentMcqChecked);

  const [assessmentTextAnswers, setAssessmentTextAnswers] = useState<Record<string, string>>(() => loadProgress(block.id).assessmentTextAnswers);
  const [assessmentTextChecked, setAssessmentTextChecked] = useState<Record<string, boolean>>(() => loadProgress(block.id).assessmentTextChecked);
  const [assessmentTextGrades, setAssessmentTextGrades] = useState<Record<string, { score: number; feedback: string; loading: boolean }>>(() => loadProgress(block.id).assessmentTextGrades);

  const [assessmentYtAnswers, setAssessmentYtAnswers] = useState<Record<string, string>>(() => loadProgress(block.id).assessmentYtAnswers);
  const [assessmentYtChecked, setAssessmentYtChecked] = useState<Record<string, boolean>>(() => loadProgress(block.id).assessmentYtChecked);
  const [assessmentYtGrades, setAssessmentYtGrades] = useState<Record<string, { score: number; feedback: string; loading: boolean }>>(() => loadProgress(block.id).assessmentYtGrades);

  const [assessmentDdAssignments, setAssessmentDdAssignments] = useState<Record<string, string>>(() => loadProgress(block.id).assessmentDdAssignments);
  const [assessmentDdChecked, setAssessmentDdChecked] = useState(() => loadProgress(block.id).assessmentDdChecked);
  const [assessmentDdScore, setAssessmentDdScore] = useState<{ correct: number; total: number } | null>(() => loadProgress(block.id).assessmentDdScore);
  const [assessmentDdSelectedItemId, setAssessmentDdSelectedItemId] = useState<string | null>(null);
  const [assessmentDdDragOverZone, setAssessmentDdDragOverZone] = useState<string | null>(null);

  const [assessmentMatchSelectedKeyword, setAssessmentMatchSelectedKeyword] = useState<string | null>(null);
  const [assessmentMatchSelectedDefinition, setAssessmentMatchSelectedDefinition] = useState<string | null>(null);
  // Which definition a dragged term is currently hovering over — same
  // ephemeral, non-persisted drag-hover-highlight role as
  // assessmentDdDragOverZone above, just for Match Terms' own drag-a-term-
  // onto-its-definition flow.
  const [assessmentMatchDragOverDefinition, setAssessmentMatchDragOverDefinition] = useState<string | null>(null);
  const [assessmentMatchPairs, setAssessmentMatchPairs] = useState<Record<string, string>>(() => loadProgress(block.id).assessmentMatchPairs);
  const [assessmentMatchChecked, setAssessmentMatchChecked] = useState(() => loadProgress(block.id).assessmentMatchChecked);
  const [assessmentMatchScore, setAssessmentMatchScore] = useState<{ correct: number; total: number } | null>(() => loadProgress(block.id).assessmentMatchScore);

  const [assessmentCompletedSections, setAssessmentCompletedSections] = useState<string[]>(() => loadProgress(block.id).assessmentCompletedSections);

  // Whether the student has clicked "Finish Assessment" for their CURRENT
  // pass — locks every question read-only (AssessmentStudentView.tsx)
  // until they either haven't hit their attempt limit and click "Reset &
  // Try Again", or have and are just left viewing their final answers.
  const [assessmentFinished, setAssessmentFinished] = useState<boolean>(() => safeLocalStorageGet(getFinishedStorageKey(block.id)) === 'true');

  // Reconciles against the server backup on mount / block change — the
  // useState initializers above already hydrate synchronously from
  // localStorage so there's no flash of blank state; this only overwrites
  // them if the server turns out to hold something newer (this device's
  // localStorage was cleared, or this is a different device from whichever
  // one last saved). See widgetProgressSync.ts.
  useEffect(() => {
    if (isStaffRole(userRole)) return;
    let active = true;
    (async () => {
      const local = loadProgress(block.id);
      const remote = await fetchWidgetProgress(progressKey);
      const remoteData = remote.data as PersistedAssessmentProgress | null;
      if (!active || !remoteData || remote.savedAt <= (local.savedAt || 0)) return;
      setAssessmentMcqAnswers(remoteData.assessmentMcqAnswers);
      setAssessmentMcqChecked(remoteData.assessmentMcqChecked);
      setAssessmentTextAnswers(remoteData.assessmentTextAnswers);
      setAssessmentTextChecked(remoteData.assessmentTextChecked);
      setAssessmentTextGrades(remoteData.assessmentTextGrades);
      setAssessmentYtAnswers(remoteData.assessmentYtAnswers);
      setAssessmentYtChecked(remoteData.assessmentYtChecked);
      setAssessmentYtGrades(remoteData.assessmentYtGrades);
      setAssessmentDdAssignments(remoteData.assessmentDdAssignments);
      setAssessmentDdChecked(remoteData.assessmentDdChecked);
      setAssessmentDdScore(remoteData.assessmentDdScore);
      setAssessmentMatchPairs(remoteData.assessmentMatchPairs);
      setAssessmentMatchChecked(remoteData.assessmentMatchChecked);
      setAssessmentMatchScore(remoteData.assessmentMatchScore);
      setAssessmentCompletedSections(remoteData.assessmentCompletedSections);
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id, progressKey, userRole]);

  // Reset (to this student's saved progress for the new block, not
  // necessarily blank) whenever the widget instance itself changes.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      // Initial mount already hydrated everything via the useState
      // initializers above — re-running this would just reload the same
      // values, so skip it once.
      isFirstRender.current = false;
      return;
    }
    const progress = loadProgress(block.id);
    setAssessmentActiveTab('mcq');
    setAssessmentMcqAnswers(progress.assessmentMcqAnswers);
    setAssessmentMcqChecked(progress.assessmentMcqChecked);
    setAssessmentTextAnswers(progress.assessmentTextAnswers);
    setAssessmentTextChecked(progress.assessmentTextChecked);
    setAssessmentTextGrades(progress.assessmentTextGrades);
    setAssessmentYtAnswers(progress.assessmentYtAnswers);
    setAssessmentYtChecked(progress.assessmentYtChecked);
    setAssessmentYtGrades(progress.assessmentYtGrades);
    setAssessmentDdAssignments(progress.assessmentDdAssignments);
    setAssessmentDdChecked(progress.assessmentDdChecked);
    setAssessmentDdScore(progress.assessmentDdScore);
    setAssessmentDdSelectedItemId(null);
    setAssessmentDdDragOverZone(null);
    setAssessmentMatchSelectedKeyword(null);
    setAssessmentMatchSelectedDefinition(null);
    setAssessmentMatchPairs(progress.assessmentMatchPairs);
    setAssessmentMatchChecked(progress.assessmentMatchChecked);
    setAssessmentMatchScore(progress.assessmentMatchScore);
    setAssessmentCompletedSections(progress.assessmentCompletedSections);
    setAssessmentFinished(safeLocalStorageGet(getFinishedStorageKey(block.id)) === 'true');
    setAiPrompt(block.assessmentData?.title || block.title || '');
    setAiNumMcqs(3);
    setAiNumTexts(2);
    setAiError(null);
    setAiSuccess(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id]);

  // Persist this student's progress for this block on every change, so it
  // survives a reload, navigating away and back, or logging out and back
  // in as the same student.
  useEffect(() => {
    if (!block.assessmentData) return;
    try {
      const progress: PersistedAssessmentProgress = {
        assessmentMcqAnswers, assessmentMcqChecked,
        assessmentTextAnswers, assessmentTextChecked, assessmentTextGrades,
        assessmentYtAnswers, assessmentYtChecked, assessmentYtGrades,
        assessmentDdAssignments, assessmentDdChecked, assessmentDdScore,
        assessmentMatchPairs, assessmentMatchChecked, assessmentMatchScore,
        assessmentCompletedSections,
        savedAt: Date.now(),
      };
      safeLocalStorageSet(getProgressStorageKey(block.id), JSON.stringify(progress));
      // Also backed up server-side (widgetProgressSync.ts) — previously
      // this lived ONLY in that one browser's localStorage, so clearing
      // site data or switching devices lost a student's actual typed
      // answers and AI-graded feedback with nothing to recover.
      if (!isStaffRole(userRole)) saveWidgetProgress(progressKey, progress, progress.savedAt!);
    } catch (err) {
      console.error('[Assessment] Error saving student progress:', err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    block.id, progressKey, userRole,
    assessmentMcqAnswers, assessmentMcqChecked,
    assessmentTextAnswers, assessmentTextChecked, assessmentTextGrades,
    assessmentYtAnswers, assessmentYtChecked, assessmentYtGrades,
    assessmentDdAssignments, assessmentDdChecked, assessmentDdScore,
    assessmentMatchPairs, assessmentMatchChecked, assessmentMatchScore,
    assessmentCompletedSections,
  ]);

  // Records this student's current score on the server — see
  // assessmentScoreRoutes.ts's doc comment for why this didn't already
  // exist (the score above was previously localStorage-only, never synced).
  // Debounced (800ms) so a burst of ticking several MCQ boxes in quick
  // succession doesn't fire one POST per click; skipped entirely for
  // anyone who isn't a real student (staff previewing/editing a block
  // shouldn't create a fake "score" for themselves), and while nothing's
  // been answered yet (a fresh 0/0 isn't a real result worth recording).
  // Live running total — exposed below so the Finish confirmation can show
  // the actual mark about to be submitted, not just a generic "are you
  // sure?" with no number attached to it.
  const currentAssessmentSummary = useMemo(() => computeAssessmentScore(block, {
    assessmentMcqAnswers,
    assessmentTextAnswers, assessmentTextGrades,
    assessmentYtAnswers, assessmentYtGrades,
    assessmentDdAssignments, assessmentDdScore,
    assessmentMatchPairs, assessmentMatchScore,
  }), [
    block, assessmentMcqAnswers, assessmentTextAnswers, assessmentTextGrades,
    assessmentYtAnswers, assessmentYtGrades, assessmentDdAssignments, assessmentDdScore,
    assessmentMatchPairs, assessmentMatchScore,
  ]);

  useEffect(() => {
    if (isStaffRole(userRole) || !block.assessmentData) return;
    const summary = currentAssessmentSummary;
    if (summary.totalAnswered === 0 || summary.totalMax === 0) return;
    const timeoutId = setTimeout(() => {
      // Deliberately no newAttempt/markComplete flag — a partial in-
      // progress update must never itself count as "an attempt used".
      // Unlike Quiz (one linear pass with a single finish moment), an
      // Assessment has no natural end, so attemptCount here only ever
      // moves via the explicit finishAssessmentAttempt/
      // resetAssessmentAttempt actions below.
      saveAssessmentScore({
        blockId: block.id,
        blockTitle: block.assessmentData?.title || block.title,
        blockType: 'assessment',
        sectionId,
        earned: summary.totalEarned,
        max: summary.totalMax,
      });
    }, 800);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    userRole, block.id, sectionId,
    assessmentMcqAnswers,
    assessmentTextAnswers, assessmentTextGrades,
    assessmentYtAnswers, assessmentYtGrades,
    assessmentDdAssignments, assessmentDdScore,
    assessmentMatchPairs, assessmentMatchScore,
  ]);

  // How many full run-throughs this student has already used on this
  // Assessment — fetched once on mount (per block) so a student who's
  // already exhausted their attempts sees the locked state immediately,
  // not just after trying to interact. Fails open (stays 0/unlimited) on
  // any fetch error — see fetchAttemptCount's doc comment.
  const [attemptCount, setAttemptCount] = useState(0);
  const [attemptCountLoaded, setAttemptCountLoaded] = useState(false);
  useEffect(() => {
    if (isStaffRole(userRole)) { setAttemptCountLoaded(true); return; }
    let active = true;
    setAttemptCountLoaded(false);
    fetchAttemptCount(block.id).then((count) => {
      if (active) { setAttemptCount(count); setAttemptCountLoaded(true); }
    });
    return () => { active = false; };
  }, [block.id, userRole]);

  const maxAttempts = block.assessmentData?.maxAttempts || 0;
  // Whether ANOTHER attempt is available to reset into — checked before
  // incrementing, so with maxAttempts=1 a student can freely finish their
  // one pass (attemptCount only reaches 1 once they explicitly finish —
  // see finishAssessmentAttempt) but can't then reset into a second one.
  const attemptsExhausted = maxAttempts > 0 && attemptCount >= maxAttempts;

  // Unlike Quiz (one linear pass with a clear "finished" moment reached
  // just by answering the last question), an Assessment has no natural
  // end — a student can keep re-checking individual questions
  // indefinitely across 5 independent tabs. This is the explicit action
  // that gives it an equivalent finish line: marks the CURRENT pass done
  // (locking every question read-only — see AssessmentStudentView.tsx)
  // and bumps attemptCount up to at least 1 server-side, without wiping
  // any answers (unlike resetAssessmentAttempt below).
  const finishAssessmentAttempt = () => {
    if (assessmentFinished || !block.assessmentData) return;
    setAssessmentFinished(true);
    try { safeLocalStorageSet(getFinishedStorageKey(block.id), 'true'); } catch { /* best-effort */ }
    setAttemptCount((prev) => Math.max(1, prev));
    if (!isStaffRole(userRole)) {
      const summary = currentAssessmentSummary;
      if (summary.totalMax > 0) {
        saveAssessmentScore({
          blockId: block.id,
          blockTitle: block.assessmentData.title || block.title,
          blockType: 'assessment',
          sectionId,
          earned: summary.totalEarned,
          max: summary.totalMax,
          markComplete: true,
        });
      }
      // The generic Mark Complete checkbox is permanently disabled for
      // this type (see useInteractiveBlockData.ts) — finishing here is the
      // ONLY moment an Assessment can ever count as "done" for the Rank
      // Profile / progress % / badges, which otherwise stayed stuck on
      // "not completed" forever even after a student genuinely finished.
      markWidgetGenuinelyComplete(block, sectionId, userRole);
    }
  };

  // A manual safety net, not a normal part of the flow — finishing already
  // saves the mark itself (above), and nothing here changes once answers
  // are locked read-only. This exists for the residual case a save
  // silently failed the first time (a stale auth token, a network blip)
  // and a student/teacher wants to force a retry without wiping and
  // redoing the whole attempt via Reset & Try Again. Returns success/error
  // like every other awaited save this session, rather than claiming it
  // worked regardless.
  const [resubmitStatus, setResubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [resubmitError, setResubmitError] = useState<string | null>(null);
  const resubmitAssessmentMark = async () => {
    if (!assessmentFinished || !block.assessmentData || isStaffRole(userRole)) return;
    setResubmitStatus('submitting');
    setResubmitError(null);
    const summary = currentAssessmentSummary;
    if (summary.totalMax === 0) {
      setResubmitStatus('error');
      setResubmitError('Nothing to submit yet.');
      return;
    }
    const result = await saveAssessmentScore({
      blockId: block.id,
      blockTitle: block.assessmentData.title || block.title,
      blockType: 'assessment',
      sectionId,
      earned: summary.totalEarned,
      max: summary.totalMax,
      markComplete: true,
    });
    setResubmitStatus(result.success ? 'success' : 'error');
    setResubmitError(result.error || null);
    if (result.success) setTimeout(() => setResubmitStatus('idle'), 3000);
  };

  // The generic Mark Complete checkbox is permanently disabled for this
  // type (see useInteractiveBlockData.ts's handleToggleCompletion) — a
  // student clicking it used to just get an alert telling them to go find
  // the "Finish Assessment" button inside the widget instead, a dead end
  // that did nothing useful. It now dispatches this event instead, picked
  // up here to actually finish the attempt on their behalf (using
  // whatever they've already answered) rather than just complaining.
  // Bypasses FinishAssessmentConfirmModal's UI confirmation deliberately —
  // clicking the outer "mark complete" control already IS a clear,
  // deliberate "I'm done" action, so a second confirmation on top of that
  // one would just be extra friction for no reason.
  useEffect(() => {
    const handleRequestFinish = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.blockId !== block.id) return;
      finishAssessmentAttempt();
    };
    window.addEventListener('cs-assessment-request-finish', handleRequestFinish);
    return () => window.removeEventListener('cs-assessment-request-finish', handleRequestFinish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id, assessmentFinished]);

  // Wipes every question's answer/check/grade state back to blank (both
  // this hook's state and its localStorage backup), un-finishes the
  // widget so it's interactive again, and registers a new attempt with
  // the server immediately, so the limit holds even across a reload.
  // Blocked once no attempts remain — see attemptsExhausted above.
  const resetAssessmentAttempt = () => {
    if (attemptsExhausted) return;
    setAssessmentActiveTab('mcq');
    setAssessmentMcqAnswers({});
    setAssessmentMcqChecked({});
    setAssessmentTextAnswers({});
    setAssessmentTextChecked({});
    setAssessmentTextGrades({});
    setAssessmentYtAnswers({});
    setAssessmentYtChecked({});
    setAssessmentYtGrades({});
    setAssessmentDdAssignments({});
    setAssessmentDdChecked(false);
    setAssessmentDdScore(null);
    setAssessmentMatchPairs({});
    setAssessmentMatchChecked(false);
    setAssessmentMatchScore(null);
    setAssessmentCompletedSections([]);
    setAssessmentFinished(false);
    try { safeLocalStorageSet(getFinishedStorageKey(block.id), 'false'); } catch { /* best-effort */ }
    setAttemptCount((prev) => prev + 1);
    if (!isStaffRole(userRole) && block.assessmentData) {
      const totalMax = computeAssessmentScore(block, {
        assessmentMcqAnswers: {},
        assessmentTextAnswers: {}, assessmentTextGrades: {},
        assessmentYtAnswers: {}, assessmentYtGrades: {},
        assessmentDdAssignments: {}, assessmentDdScore: null,
        assessmentMatchPairs: {}, assessmentMatchScore: null,
      }).totalMax;
      if (totalMax > 0) {
        saveAssessmentScore({
          blockId: block.id,
          blockTitle: block.assessmentData.title || block.title,
          blockType: 'assessment',
          sectionId,
          earned: 0,
          max: totalMax,
          newAttempt: true,
        });
      }
    }
  };

  return {
    attemptCount, attemptCountLoaded, maxAttempts, attemptsExhausted,
    assessmentFinished, finishAssessmentAttempt, resetAssessmentAttempt, currentAssessmentSummary,
    resubmitAssessmentMark, resubmitStatus, resubmitError,
    assessmentActiveTab, setAssessmentActiveTab,
    aiPrompt, setAiPrompt,
    aiYearGroup, setAiYearGroup,
    aiNumMcqs, setAiNumMcqs,
    aiNumTexts, setAiNumTexts,
    aiGenerating, setAiGenerating,
    aiError, setAiError,
    aiSuccess, setAiSuccess, aiUsedFallback, setAiUsedFallback,
    assessmentMcqAnswers, setAssessmentMcqAnswers,
    assessmentMcqChecked, setAssessmentMcqChecked,
    assessmentTextAnswers, setAssessmentTextAnswers,
    assessmentTextChecked, setAssessmentTextChecked,
    assessmentTextGrades, setAssessmentTextGrades,
    assessmentYtAnswers, setAssessmentYtAnswers,
    assessmentYtChecked, setAssessmentYtChecked,
    assessmentYtGrades, setAssessmentYtGrades,
    assessmentDdAssignments, setAssessmentDdAssignments,
    assessmentDdChecked, setAssessmentDdChecked,
    assessmentDdScore, setAssessmentDdScore,
    assessmentDdSelectedItemId, setAssessmentDdSelectedItemId,
    assessmentDdDragOverZone, setAssessmentDdDragOverZone,
    assessmentMatchSelectedKeyword, setAssessmentMatchSelectedKeyword,
    assessmentMatchSelectedDefinition, setAssessmentMatchSelectedDefinition,
    assessmentMatchDragOverDefinition, setAssessmentMatchDragOverDefinition,
    assessmentMatchPairs, setAssessmentMatchPairs,
    assessmentMatchChecked, setAssessmentMatchChecked,
    assessmentMatchScore, setAssessmentMatchScore,
    assessmentCompletedSections, setAssessmentCompletedSections,
  };
}

export type AssessmentState = ReturnType<typeof useAssessmentState>;
