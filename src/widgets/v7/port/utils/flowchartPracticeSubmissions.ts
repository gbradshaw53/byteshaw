import { FlowchartData } from '../types';

/** No markbook on ByteShaw: flowchart answers aren't sent to a teacher. */
export async function saveFlowchartPracticeSubmission(_params: Record<string, unknown>): Promise<{ success: boolean; error?: string }> {
  return { success: false, error: 'Not recorded on ByteShaw' };
}

export interface FlowchartPracticeQuestionSubmission {
  questionText: string;
  shapes: FlowchartData['shapes'];
  connectors: FlowchartData['connectors'];
  score: number;
  maxScore: number;
  correct: boolean;
  feedback: string;
  teacherOverridden?: boolean;
  updatedAt: string;
}

export interface FlowchartPracticeStudentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  questions: Record<string, FlowchartPracticeQuestionSubmission>;
}

/** Staff-only — every student's submissions for one Flowchart Practice
 * block, for the teacher-facing review panel. */
export async function fetchFlowchartPracticeSubmissions(_blockId: string): Promise<FlowchartPracticeStudentSubmission[]> {
  return [];
}

export async function overrideFlowchartPracticeScore(_params: Record<string, unknown>): Promise<{ success: boolean; error?: string }> {
  return { success: false, error: 'Not recorded on ByteShaw' };
}
