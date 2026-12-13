// ByteShaw addition: the pupil's answers, marks (self-marked against the mark scheme) and the mark scheme,
// for "Copy for OneNote" / "Download for Teams" (src/widgets/shared/results/).
import type { PastExamQuestion } from '../../../../typesAssessment';
import type { ResultsReport } from '../../../../../../shared/results/resultsReport';

interface Answers {
  mcqAnswers: Record<string, number>;
  textAnswers: Record<string, string>;
  drawingImages: Record<string, string>;
  aiGrades: Record<string, { score: number; feedback: string; loading: boolean }>;
  tickedMarks: Record<string, boolean>;
}

export function pastExamsReport(title: string, examBoard: string, questions: PastExamQuestion[], a: Answers, earned: number, possible: number): ResultsReport {
  return {
    title,
    activity: `Past exam questions (${examBoard})`,
    score: possible ? { got: earned, of: possible } : undefined,
    note: 'Written answers are self-marked: the marks are the mark-scheme points you ticked.',
    sections: [{
      heading: 'Questions',
      summary: `${earned} / ${possible} marks`,
      items: questions.map((q, n) => {
        const max = q.marks || 1;
        const label = `${q.questionNumber || n + 1}. ${q.questionText} [${max} mark${max === 1 ? '' : 's'}]`;
        if (q.questionType === 'multiple_choice') {
          const picked = a.mcqAnswers[q.id];
          return {
            question: label,
            answer: picked !== undefined ? q.options?.[picked] ?? '' : '',
            correct: picked === q.correctAnswerIndex,
            expected: q.correctAnswerIndex !== undefined ? q.options?.[q.correctAnswerIndex] : undefined,
            expectedLabel: 'Correct answer',
            marks: `${picked === q.correctAnswerIndex ? max : 0} / ${max}`,
          };
        }
        const ticked = (q.markScheme || []).filter((_, i) => a.tickedMarks[`${q.id}_m_${i}`]).length;
        const grade = a.aiGrades[q.id];
        const got = grade?.score !== undefined && !grade.loading ? grade.score : Math.min(ticked, max);
        const text = a.textAnswers[q.id] ?? '';
        return {
          question: label,
          answer: text || (a.drawingImages[q.id] ? '(a drawing)' : ''),
          correct: null,
          marks: `${got} / ${max}`,
          expected: (q.markScheme || []).map((m) => `• ${m}`).join('\n') || q.sampleAnswer,
          expectedLabel: 'Mark scheme',
          feedback: grade && !grade.loading ? grade.feedback : '',
        };
      }),
    }],
  };
}
