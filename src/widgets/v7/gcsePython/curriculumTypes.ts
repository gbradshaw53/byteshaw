export interface Exercise {
  id: string;
  title: string;
  instructions: string;
  initialCode: string;
  type: 'lesson' | 'exercise' | 'challenge';
  files?: Record<string, string>;
  videoUrl?: string;
  mediaUrl?: string;
  hints?: string[];
  sampleOutput?: string;
}

export interface ExamQuestion {
  id: string;
  title: string;
  questionText: string;
  initialCode: string;
  markScheme: string[];
  maxMarks: number;
  files?: Record<string, string>;
  videoUrl?: string;
  mediaUrl?: string;
  hints?: string[];
  sampleOutput?: string;
}

export interface Milestone {
  id: string;
  title: string;
  timePlan: string;
  targets: string[];
  exercises: Exercise[];
  examQuestions: ExamQuestion[];
  files?: Record<string, string>;
  /** Edexcel 1CP2 spec sections this unit covers (e.g. ['6.2', '1.2']).
      Optional: when absent they're worked out from the unit's and tasks'
      wording (gcsePythonSpec.ts). */
  specRefs?: string[];
  /** e.g. "Lessons 1–3" (school units). */
  lessonNumber?: string;
  description?: string;
}

export interface Submission {
  studentEmail: string;
  milestoneId: string;
  itemId: string;
  itemType: 'exercise' | 'exam';
  code: string;
  grade?: number;
  feedback?: string;
  suggestions?: string;
  teacherComment?: string;
  /** Last save (overwritten every save). */
  completedAt: number;
  /** First save - when the student started this task (set by the server). */
  firstAt?: number;
  /** How many times the student's code was saved (set by the server). */
  saves?: number;
  /** "Submit & check": the AI's verdict (feedback holds its comment). */
  aiPassed?: boolean;
  aiCheckedAt?: number;
}

/** A student's ticked-off tasks (gcse_python_completions). */
export interface CompletionsRecord {
  studentKey: string;
  completedIds?: string[];
  /** When each task was first ticked (only for ticks since this was added). */
  completedAtById?: Record<string, number>;
}

export interface TimePlanRow {
  wk: string;
  unit: string;
  target: string;
  checkpoint?: string;
}
