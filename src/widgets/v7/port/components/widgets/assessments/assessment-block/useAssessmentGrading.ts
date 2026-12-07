/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';
import { getErrorMessage } from '../../../../utils/errors';
import { aiAuthHeaders } from '../../../../utils/aiAuthHeaders';

/**
 * The two async handlers AssessmentBlock uses — grading a written text/
 * YouTube response via the AI grading endpoint, and generating an entire
 * assessment's content via AI — split out of the original monolithic
 * component. Takes the shared state bundle from useAssessmentState so it
 * can read/update the relevant pieces without a long individual prop list.
 */
export function useAssessmentGrading(
  block: CurriculumBlock,
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void,
  onStudentScoreChange: (points: number) => void,
  state: AssessmentState
) {
  const {
    assessmentTextChecked, setAssessmentTextChecked, setAssessmentTextGrades,
    assessmentYtChecked, setAssessmentYtChecked, setAssessmentYtGrades,
    assessmentCompletedSections, setAssessmentCompletedSections,
    aiPrompt, setAiError, setAiGenerating, setAiSuccess, setAiUsedFallback,
    aiYearGroup, aiNumMcqs, aiNumTexts,
  } = state;

  // --- Assessment Grading Handler ---
  const handleGradeWrittenAnswer = async (
    qId: string,
    questionText: string,
    studentAnswer: string,
    sampleAnswer: string,
    type: 'text' | 'youtube'
  ) => {
    if (!studentAnswer.trim()) return;

    if (type === 'text') {
      setAssessmentTextGrades(prev => ({ ...prev, [qId]: { score: 0, feedback: '', loading: true } }));
      setAssessmentTextChecked(prev => ({ ...prev, [qId]: true }));
    } else {
      setAssessmentYtGrades(prev => ({ ...prev, [qId]: { score: 0, feedback: '', loading: true } }));
      setAssessmentYtChecked(prev => ({ ...prev, [qId]: true }));
    }

    try {
      const response = await fetch('/api/grade-written-response', {
        method: 'POST',
        headers: await aiAuthHeaders(),
        body: JSON.stringify({
          question: questionText,
          studentResponse: studentAnswer,
          sampleAnswer: sampleAnswer,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to contact grading service');
      }

      const result = await response.json();
      const gradeData = {
        score: typeof result.score === 'number' ? result.score : 0,
        feedback: result.feedback || 'Response evaluated successfully.',
        loading: false,
      };

      if (type === 'text') {
        setAssessmentTextGrades(prev => ({ ...prev, [qId]: gradeData }));
        const earnedXP = gradeData.score * 4;
        if (earnedXP > 0) {
          onStudentScoreChange(earnedXP);
        }

        const newChecked = { ...assessmentTextChecked, [qId]: true };
        const allChecked = block.assessmentData!.textQuestions!.every(tq => newChecked[tq.id]);
        if (allChecked && !assessmentCompletedSections.includes('text')) {
          setAssessmentCompletedSections(prev => [...prev, 'text']);
        }
      } else {
        setAssessmentYtGrades(prev => ({ ...prev, [qId]: gradeData }));
        const earnedXP = gradeData.score * 5;
        if (earnedXP > 0) {
          onStudentScoreChange(earnedXP);
        }

        const newChecked = { ...assessmentYtChecked, [qId]: true };
        const allChecked = block.assessmentData!.youtubeQuestions!.every(yq => newChecked[yq.id]);
        if (allChecked && !assessmentCompletedSections.includes('youtube')) {
          setAssessmentCompletedSections(prev => [...prev, 'youtube']);
        }
      }
    } catch (err) {
      console.info("Written answer not marked (no marking service):", err);
      // ByteShaw: written answers aren't marked automatically (no AI marking yet),
      // so show the model answer to compare with instead of inventing a score.
      const fallbackData = {
        score: 0,
        unmarked: true,
        feedback: sampleAnswer.trim()
          ? 'Written answers aren’t marked automatically on ByteShaw. Compare yours with the model answer below.'
          : 'Written answers aren’t marked automatically on ByteShaw. Check your answer with your teacher.',
        loading: false,
      };
      const section = type === 'text' ? 'text' : 'youtube';
      const checked = { ...(type === 'text' ? assessmentTextChecked : assessmentYtChecked), [qId]: true };
      const questions = (type === 'text' ? block.assessmentData!.textQuestions : block.assessmentData!.youtubeQuestions) || [];
      if (type === 'text') {
        setAssessmentTextGrades(prev => ({ ...prev, [qId]: fallbackData }));
      } else {
        setAssessmentYtGrades(prev => ({ ...prev, [qId]: fallbackData }));
      }
      if (questions.every(q => checked[q.id]) && !assessmentCompletedSections.includes(section)) {
        setAssessmentCompletedSections(prev => [...prev, section]);
      }
    }
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) {
      setAiError('Please enter a topic or instructions for the AI.');
      return;
    }

    setAiGenerating(true);
    setAiError(null);
    setAiSuccess(false);
    setAiUsedFallback(false);

    try {
      const response = await fetch('/api/generate-assessment-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          yearGroup: aiYearGroup,
          numMcqs: aiNumMcqs,
          numTexts: aiNumTexts,
          requestTimestamp: Date.now()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate assessment content');
      }

      const data = await response.json();
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid assessment data returned');
      }

      // Update the block's assessmentData with the generated structure.
      // Also update the block's own card title (block.title — shown in
      // folders, list/grid views, etc.) to match, so it doesn't keep
      // showing a stale/generic title once AI has generated real content.
      const generatedTitle = data.title || `${aiPrompt} Assessment`;
      onUpdateBlock({
        ...block,
        title: generatedTitle,
        assessmentData: {
          // Spread the EXISTING assessmentData first — this used to
          // rebuild the object from scratch with only the 5 AI-generated
          // fields below, silently wiping maxAttempts (the one other
          // field AssessmentData carries) back to undefined/"Unlimited"
          // on every generate/regenerate, reported as "attempts keeps
          // defaulting to nothing".
          ...block.assessmentData,
          title: generatedTitle,
          mcqQuestions: data.mcqQuestions || [],
          textQuestions: data.textQuestions || [],
          youtubeQuestions: data.youtubeQuestions || [],
          dragDropQuestions: data.dragDropQuestions || [],
          matchQuestions: data.matchQuestions || [],
          yearGroup: aiYearGroup
        }
      });

      if (data.usedFallback) {
        // Real content, but not what was actually asked for — see
        // setAiUsedFallback's own doc comment. Left showing (not
        // discarded) since a generic-but-usable set beats nothing, but the
        // teacher needs to know to regenerate rather than assume the AI
        // just did a poor job with their actual topic.
        setAiUsedFallback(true);
      } else {
        setAiSuccess(true);
        setTimeout(() => setAiSuccess(false), 4000);
      }
    } catch (err) {
      console.error('[AI Generation Error]:', err);
      setAiError(getErrorMessage(err) || 'An unexpected error occurred during AI generation.');
    } finally {
      setAiGenerating(false);
    }
  };

  return { handleGradeWrittenAnswer, handleAiGenerate };
}
