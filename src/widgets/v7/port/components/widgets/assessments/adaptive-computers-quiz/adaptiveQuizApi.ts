/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiFetch } from '../../../../utils/api';

export type AdaptiveQuizTopicId = '3.1.1' | '3.1.2' | '3.1.3';

export interface AdaptiveQuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

/** One fresh AI-generated multiple-choice question, never pulled from a
    fixed bank — see server/aiRoutes/aiAdaptiveQuizRoutes.ts. `mode:
    'follow_up'` asks for a second, more targeted question on the exact
    same concept a student just got wrong, before moving on. */
export async function generateAdaptiveQuizQuestion(params: {
  topicId: AdaptiveQuizTopicId;
  recentQuestions: string[];
  mode: 'new' | 'follow_up';
  followUpContext?: { previousQuestion: string; correctAnswerText: string; studentAnswerText: string };
}): Promise<AdaptiveQuizQuestion> {
  const res = await apiFetch('/api/ai/generate-adaptive-quiz-question', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Server responded ${res.status}`);
  return res.json();
}
