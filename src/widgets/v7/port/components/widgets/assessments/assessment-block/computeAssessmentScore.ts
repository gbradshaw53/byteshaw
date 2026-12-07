/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock } from '../../../../types';

export interface AssessmentScoreSummary {
  totalEarned: number;
  totalMax: number;
  totalAnswered: number;
  totalQuestionsCount: number;
  completionPercent: number;
}

// Only the scoring-relevant slice of AssessmentState — kept as its own
// narrow type (rather than importing the full AssessmentState) so this can
// be called from inside useAssessmentState.ts itself, before that hook has
// assembled its full returned state object.
//
// Keyed off the actual answer data (has the student picked/typed/placed
// something) rather than each section's own `*Checked` flag — those flags
// only track whether the student clicked that section's own "Check
// Answer"/"Check" button, a separate, easy-to-skip step from actually
// answering. Requiring it meant a student who filled in every question but
// never clicked Check on any of them recorded literally nothing, no matter
// how much real work they'd done — confirmed live against an entire Year 9
// class's "Understanding Flowcharts Assessment" attempt. MCQ correctness is
// objectively knowable the instant an option is picked, so it's now scored
// immediately rather than waiting on that click at all.
export interface AssessmentScoreInputs {
  assessmentMcqAnswers: Record<string, number>;
  assessmentTextAnswers: Record<string, string>;
  assessmentTextGrades: Record<string, { score: number; feedback: string; loading: boolean }>;
  assessmentYtAnswers: Record<string, string>;
  assessmentYtGrades: Record<string, { score: number; feedback: string; loading: boolean }>;
  assessmentDdAssignments: Record<string, string>;
  assessmentDdScore: { correct: number; total: number } | null;
  assessmentMatchPairs: Record<string, string>;
  assessmentMatchScore: { correct: number; total: number } | null;
}

/**
 * The scoring logic AssessmentStudentScoreboard.tsx renders — pulled out
 * as a pure function so the score-sync effect (useAssessmentState.ts) can
 * compute the exact same numbers it displays, rather than a second,
 * easily-drifting copy of this same five-section tally.
 */
export function computeAssessmentScore(block: CurriculumBlock, state: AssessmentScoreInputs): AssessmentScoreSummary {
  const {
    assessmentMcqAnswers,
    assessmentTextAnswers, assessmentTextGrades,
    assessmentYtAnswers, assessmentYtGrades,
    assessmentDdAssignments, assessmentDdScore,
    assessmentMatchPairs, assessmentMatchScore,
  } = state;
  const data = block.assessmentData;
  if (!data) {
    return { totalEarned: 0, totalMax: 0, totalAnswered: 0, totalQuestionsCount: 0, completionPercent: 0 };
  }

  let totalEarned = 0;
  let totalMax = 0;
  let totalAnswered = 0;
  let totalQuestionsCount = 0;

  // 1. MCQ — answered the moment an option is picked; correctness doesn't
  // need the separate Check click, it's just a direct comparison.
  const mcqTotal = data.mcqQuestions?.length || 0;
  if (mcqTotal > 0) {
    let mcqCorrect = 0;
    let mcqAnsweredCount = 0;
    data.mcqQuestions?.forEach((q) => {
      if (assessmentMcqAnswers[q.id] !== undefined) {
        mcqAnsweredCount++;
        if (assessmentMcqAnswers[q.id] === q.correctAnswer) mcqCorrect++;
      }
    });
    totalEarned += mcqCorrect;
    totalMax += mcqTotal;
    totalAnswered += mcqAnsweredCount;
    totalQuestionsCount += mcqTotal;
  }

  // 2. Written — answered as soon as something's typed; the actual mark
  // still only counts once the AI has graded it (can't be known any
  // sooner), but "typed but not yet graded" now correctly still counts as
  // progress rather than looking identical to "never touched".
  const textTotal = data.textQuestions?.length || 0;
  if (textTotal > 0) {
    let textEarned = 0;
    let textAnsweredCount = 0;
    data.textQuestions?.forEach((q) => {
      const grade = assessmentTextGrades[q.id];
      if (assessmentTextAnswers[q.id]?.trim() || grade) {
        textAnsweredCount++;
        textEarned += grade?.score || 0;
      }
    });
    totalEarned += textEarned;
    totalMax += textTotal * 5;
    totalAnswered += textAnsweredCount;
    totalQuestionsCount += textTotal;
  }

  // 3. YouTube — same reasoning as Written above.
  const ytTotal = data.youtubeQuestions?.length || 0;
  if (ytTotal > 0) {
    let ytEarned = 0;
    let ytAnsweredCount = 0;
    data.youtubeQuestions?.forEach((q) => {
      const grade = assessmentYtGrades[q.id];
      if (assessmentYtAnswers[q.id]?.trim() || grade) {
        ytAnsweredCount++;
        ytEarned += grade?.score || 0;
      }
    });
    totalEarned += ytEarned;
    totalMax += ytTotal * 5;
    totalAnswered += ytAnsweredCount;
    totalQuestionsCount += ytTotal;
  }

  // 4. Drag and Drop — answered as soon as at least one item's been
  // placed; the actual mark still comes from assessmentDdScore (computed
  // once the interactive component itself resolves it), same as before.
  const ddTotal = data.dragDropQuestions?.[0]?.items?.length || 0;
  if (ddTotal > 0) {
    const ddAnsweredCount = Object.keys(assessmentDdAssignments).length > 0 ? ddTotal : 0;
    const ddEarned = assessmentDdScore?.correct || 0;
    totalEarned += ddEarned;
    totalMax += ddTotal;
    totalAnswered += ddAnsweredCount;
    totalQuestionsCount += ddTotal;
  }

  // 5. Matching — same reasoning as Drag and Drop above.
  const matchTotal = data.matchQuestions?.[0]?.pairs?.length || 0;
  if (matchTotal > 0) {
    const matchAnsweredCount = Object.keys(assessmentMatchPairs).length > 0 ? matchTotal : 0;
    const matchEarned = assessmentMatchScore?.correct || 0;
    totalEarned += matchEarned;
    totalMax += matchTotal;
    totalAnswered += matchAnsweredCount;
    totalQuestionsCount += matchTotal;
  }

  const completionPercent = totalQuestionsCount > 0
    ? Math.round((totalAnswered / totalQuestionsCount) * 100)
    : 0;

  return { totalEarned, totalMax, totalAnswered, totalQuestionsCount, completionPercent };
}
