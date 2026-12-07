// Split out of toolWidgetData.ts (copied from CompshawV7) to keep files under 500 lines.

import { type WhiteboardStroke } from './toolWidgetData';

/** One connected student's own board within a session. canvasWidth/Height
 * are the CSS pixel size of the drawing canvas on THAT student's own
 * device when they last saved — needed to scale their strokes correctly
 * onto the teacher's differently-sized monitor thumbnail/featured view. */
export interface WhiteboardSessionBoard {
  studentUid: string;
  studentName: string;
  strokes: WhiteboardStroke[];
  canvasWidth?: number;
  canvasHeight?: number;
  updatedAt: string;
}

export type ExamPaperStyle = 'lined' | 'squared' | 'plain' | 'dark_lined';

/** Who may type answers: nobody, only pupils whose access arrangements include a word processor, or everyone. */
export type ExamTypingPolicy = 'nobody' | 'access-arrangements' | 'everyone';

export interface RealtimeExamQuestion {
  id: string;
  number: number;
  /** The reference printed on the paper ("1b", "3(a)(ii)") — `number` is only the running order. */
  label?: string;
  title?: string;
  prompt: string;
  maxMarks: number;
  markScheme: string;
  /** Diagrams from the uploaded mark scheme (model answers drawn as pictures), as image data URLs. */
  markSchemeImages?: string[];
  guidance?: string;
  defaultPaperStyle?: ExamPaperStyle;
  starterDiagramUrl?: string;
  /** Picture the question depends on (cropped from the uploaded paper), shown above the answer area. */
  figureImageUrl?: string;
  /** The student answers by drawing ON the figure (matching lines, ticks, labels): it becomes the pen canvas background. */
  figureOnCanvas?: boolean;
  responseType?: 'handwriting' | 'typed' | 'hybrid';
}

export interface RealtimeExamData {
  title?: string;
  examCode?: string;
  subject?: string;
  instructions?: string;
  durationMinutes?: number;
  questions: RealtimeExamQuestion[];
  allowTypedResponse?: boolean;
  allowHandwritingResponse?: boolean;
  typingPolicy?: ExamTypingPolicy;
  defaultPaperStyle?: ExamPaperStyle;
  activeSessionId?: string;
  activeSessionCode?: string;
  /** Who this exam is set up for — purely informational/convenience at
      setup time (this widget has no access-control concept; any student
      who can reach the block can still join once started), but carried
      through to the live session so "Publish to Markbook" can default to
      the right class instead of the teacher re-picking it after marking. */
  classId?: string;
  yearGroupId?: string;
}

export interface StudentExamAnswer {
  questionId: string;
  strokes?: WhiteboardStroke[];
  drawingDataUrl?: string;
  typedText?: string;
  teacherMark?: number;
  teacherFeedback?: string;
  aiMark?: number;
  aiFeedback?: string;
  aiCriteriaMet?: { criterion: string; met: boolean; reason: string }[];
  /** The teacher corrected the AI's mark, points or feedback by hand. */
  aiCorrected?: boolean;
  isMarked?: boolean;
}

/** A tick or cross on a student's page; x/y are 0-1 fractions of the page. */
export interface PageMark {
  id: string;
  kind: 'tick' | 'cross';
  x: number;
  y: number;
}

export interface RealtimeExamSubmission {
  sessionId: string;
  studentUid: string;
  studentName: string;
  answers: Record<string, StudentExamAnswer>;
  submittedAt: string;
  totalScore?: number;
  maxPossibleScore?: number;
  percentage?: number;
  isFullyMarked?: boolean;
  publishedToMarkbookAt?: string;
  /** True for a whole-class-sat-it-on-paper submission (see
      realtimeExamPaperRoutes.ts) — there's no live canvas per question,
      just photos of the student's whole completed paper. */
  isPaperSubmission?: boolean;
  /** Private Cloud Storage paths for this student's uploaded page photos —
      never the images themselves; see paperPageUrls for the hydrated
      on-demand counterpart. */
  paperPagePaths?: string[];
  /** Hydrated data-URL images for isPaperSubmission's uploaded pages —
      only populated once this student is actually opened in the Marking
      Suite, same lazy-load timing as a live submission's drawing images. */
  paperPageUrls?: string[];
  /** The teacher's ticks/crosses placed on the work in the Marking Suite:
      key "page:<n>" (scanned paper page) or "q:<questionId>" (live canvas). */
  annotations?: Record<string, PageMark[]>;
  /** AI-written report on this pupil's performance (the pupil sees it with their results). */
  studentReport?: StudentReport;
  /** The pupil's OWN written reflection on their results — what went well
      and what to work on. Written on their results screen once marks are
      released; visible to their teacher in the Marking Suite too. */
  studentReflection?: string;
  /** The pupil's OWN targets for next time, written alongside their reflection. */
  studentTargets?: string;
  /** "Improve your answer" attempts on their results, per question (practice — the official mark never changes). */
  fixIts?: Record<string, FixIt>;
  /** Follow-up practice questions on their results, per question: the AI's question, the pupil's attempt and the check result. */
  followUps?: Record<string, { data?: { followUpQuestion: string; modelAnswer: string; whyThisHelps: string }; attempt?: string; checkResult?: { correct: boolean; feedback: string }; at?: string }>;
  /** When the pupil first opened their released results / their report. */
  resultsViewedAt?: string;
  reportViewedAt?: string;
}

/** A pupil's improved answer to a question, re-marked by the AI (practice only). */
export interface FixIt {
  text: string;
  mark: number;
  maxMarks: number;
  originalMark: number | null;
  improved?: string;
  stillMissing?: string;
  feedback: string;
  attempts: number;
  bestMark: number;
  at: string;
}

/** An AI report on one pupil's test — overall, strengths, areas to work on, by topic. */
export interface StudentReport {
  summary: string;
  strengths: string[];
  areasToImprove: { area: string; why?: string; howToImprove: string }[];
  topics: { topic: string; status: 'strong' | 'developing' | 'weak'; note?: string }[];
  nextSteps: string[];
  /** How they write and explain — judged from their actual answers. */
  writing?: { summary: string; strengths?: string[]; improvements: { issue: string; example?: string; tip: string }[] };
  /** The teacher's own comment on their writing/explanation. */
  teacherComment?: string;
  /** TEACHER ONLY: observable literacy/writing patterns (screening, never a diagnosis) and whether to consider a Learning Skills referral. */
  literacyIndicators?: { summary: string; indicators: { pattern: string; evidence: string }[]; suggestReferral: boolean; note?: string };
  /** TEACHER ONLY: ways to feed back / plan next steps for this pupil, matched to their ILP (never sent to the pupil). */
  supportSuggestions?: { summary?: string; suggestions: { strategy: string; why?: string; howToApply: string }[] };
  earned: number;
  possible: number;
  percent: number;
  generatedAt: string;
}

/** An AI report on the whole class's test — strong/weak topics and per-question stats (staff only). */
export interface ClassReport {
  overview: string;
  strongTopics: { topic: string; questions: string[]; note?: string }[];
  weakTopics: { topic: string; questions: string[]; note?: string; misconceptions?: string; reteach?: string }[];
  recommendations: string[];
  questionStats: { id: string; label: string; maxMarks: number; marked: number; avgPercent: number; fullMarks: number; zero: number }[];
  students: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  generatedAt: string;
}

export interface RealtimeExamSessionInfo {
  id: string;
  code: string;
  title: string;
  subject?: string;
  durationMinutes: number;
  questions: RealtimeExamQuestion[];
  isStarted: boolean;
  isFinished: boolean;
  startedAt?: string;
  endsAt?: string;
  timeRemainingSeconds?: number;
  connectedStudentCount?: number;
  submittedStudentCount?: number;
  typingPolicy?: ExamTypingPolicy;
  createdAt: string;
  /** Carried from the block's own setup (see RealtimeExamData) so "Publish
      to Markbook" can default to the right class. */
  classId?: string;
  yearGroupId?: string;
}

