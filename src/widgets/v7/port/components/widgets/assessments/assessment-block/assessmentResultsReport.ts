// ByteShaw addition: the pupil's answers, marks and feedback from an Assessment, for "Copy for OneNote" /
// "Download for Teams" (src/widgets/shared/results/).
import { CurriculumBlock } from '../../../../types';
import type { ResultsReport, ResultSection } from '../../../../../../shared/results/resultsReport';
import { computeAssessmentScore } from './computeAssessmentScore';
import type { AssessmentState } from './useAssessmentState';

export function assessmentResultsReport(block: CurriculumBlock, state: AssessmentState): ResultsReport {
  const data = block.assessmentData;
  const sections: ResultSection[] = [];
  if (data) {
    const mcq = data.mcqQuestions ?? [];
    if (mcq.length) {
      const right = mcq.filter((q) => state.assessmentMcqAnswers[q.id] === q.correctAnswer).length;
      sections.push({
        heading: 'Multiple choice',
        summary: `${right} / ${mcq.length} correct`,
        items: mcq.map((q) => {
          const picked = state.assessmentMcqAnswers[q.id];
          const answered = picked !== undefined;
          return {
            question: q.question,
            answer: answered ? q.options[picked] ?? '' : '',
            correct: answered ? picked === q.correctAnswer : false,
            expected: q.options[q.correctAnswer],
            expectedLabel: 'Correct answer',
            feedback: q.explanation,
          };
        }),
      });
    }

    const written = (list: { id: string; question: string; sampleAnswer?: string }[], answers: Record<string, string>, grades: AssessmentState['assessmentTextGrades'], heading: string) => {
      if (!list.length) return;
      sections.push({
        heading,
        items: list.map((q) => {
          const grade = grades[q.id];
          return {
            question: q.question,
            answer: answers[q.id] ?? '',
            correct: null,
            marks: grade && !grade.loading && grade.feedback ? `${grade.score} / 5` : 'Not marked',
            expected: q.sampleAnswer,
            expectedLabel: 'Model answer',
            feedback: grade && !grade.loading ? grade.feedback : '',
          };
        }),
      });
    };
    written(data.textQuestions ?? [], state.assessmentTextAnswers, state.assessmentTextGrades, 'Written answers');
    written(data.youtubeQuestions ?? [], state.assessmentYtAnswers, state.assessmentYtGrades, 'Video questions');

    for (const q of data.dragDropQuestions ?? []) {
      const right = q.items.filter((it) => state.assessmentDdAssignments[it.id] === it.correctZone).length;
      sections.push({
        heading: `Sorting: ${q.instruction}`,
        summary: `${right} / ${q.items.length} in the right place`,
        items: q.items.map((it) => {
          const placed = state.assessmentDdAssignments[it.id];
          return {
            question: it.text,
            answer: placed ?? '',
            correct: placed ? placed === it.correctZone : false,
            expected: it.correctZone,
            expectedLabel: 'Belongs in',
            feedback: q.zoneExplanations?.[it.correctZone] ?? '',
          };
        }),
      });
    }

    for (const q of data.matchQuestions ?? []) {
      const right = q.pairs.filter((p) => state.assessmentMatchPairs[p.keyword] === p.definition).length;
      sections.push({
        heading: `Matching: ${q.instruction}`,
        summary: `${right} / ${q.pairs.length} matched`,
        items: q.pairs.map((p) => {
          const chosen = state.assessmentMatchPairs[p.keyword];
          return { question: p.keyword, answer: chosen ?? '', correct: chosen ? chosen === p.definition : false, expected: p.definition, expectedLabel: 'Definition' };
        }),
      });
    }
  }
  const score = computeAssessmentScore(block, state);
  const hasWritten = !!(data?.textQuestions?.length || data?.youtubeQuestions?.length);
  return {
    title: data?.title || block.title || 'Assessment',
    activity: 'Assessment',
    score: score.totalMax ? { got: score.totalEarned, of: score.totalMax } : undefined,
    sections,
    note: hasWritten ? 'Written answers aren’t marked automatically: compare each with its model answer.' : undefined,
  };
}
