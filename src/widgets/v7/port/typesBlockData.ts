/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of types.ts (which was over the project's 500-line convention)
// purely to keep that file a manageable size — these are standalone
// entity/support types CurriculumBlock's fields reference, with no
// dependency on CurriculumBlock or SectionConfig themselves. Same pattern
// already used for typesAssessment.ts, typesPowerPoint.ts, and
// typesWidgetData.ts, all re-exported from types.ts the same way.

export interface LinkedBlockData {
  targetBlockId: string;
  targetYearGroup?: string;
  targetSectionId?: string;
  targetTopicName?: string;
  customTitle?: string;
}

export interface LessonPlannerPhaseLink {
  id: string;
  type: 'widget' | 'external';
  title: string;
  linkToBlockId?: string;
  externalUrl?: string;
  /** Which part of the phase this resource is actually for — omitted (undefined) means a general/whole-phase link (the original behaviour, and every link saved before this field existed), shown in the Phase & Timing column on export. Set to route it into that specific column instead, both on screen and in every export mode. */
  appliesTo?: 'teacherActivity' | 'studentActivity' | 'cfu';
}

export interface LessonPlannerPhase {
  id: string;
  phaseName: string;
  timing: string;
  phaseDescription?: string;
  teacherActivity: string;
  studentActivity: string;
  cfu: string;
  linkToBlockId?: string; // legacy single-link field — still read for lesson plans saved before multi-link support
  externalUrl?: string; // legacy single-link field — still read for lesson plans saved before multi-link support
  links?: LessonPlannerPhaseLink[]; // supports linking more than one widget/resource to a phase
}

export interface LessonPlannerData {
  // 1. Context & Setup
  subjectTopic: string;
  yearGroupClass: string;
  priorLearning: string;
  keyVocabulary: string;

  // 2. Curriculum Intent
  learningObjective: string;
  successCriteria: string;
  endGoalConnections: string;
  /** Skills this lesson develops/assesses — same free-text-plus-library
   * tag picker as SchemeOfWorkLesson.skills, drawn from the school's
   * Skills Library (School Settings > Skills Library) via the tag
   * picker's autocomplete. Not restricted to the library. */
  skills?: string[];
  /** Which of the school's own theme points (School Settings > School
   * Theme, e.g. a 7-point teaching & learning charter) this lesson
   * embodies — same tag picker as a Scheme of Work lesson's themeTags,
   * sourced from schoolThemeUtils.ts. */
  themeTags?: string[];
  /** Per-tag AI rationale explaining how each theme strand matches the
   * lesson activities/content — keyed by the tag name. */
  themeTagNotes?: Record<string, string>;

  // 3. Implementation
  phases: LessonPlannerPhase[];

  // 4. Adaptive Teaching & Inclusivity
  sendLowPriorAttainers: string;
  highPriorAttainers: string;
  commonMisconceptions: string;

  // 5. Impact (Reflection)
  formativeAssessmentNotes: string;
  teacherEvaluation: string;

  /** Visual appearance theme ('dark' default or 'light') */
  theme?: 'light' | 'dark';
}

export interface PptAppChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface PptAppData {
  html: string;
  sourceFileName?: string;
  generatedAt?: number;
  brief?: {
    deckTitle: string;
    slides: { index: number; textLines: string[]; imageUrls: string[] }[];
  };
  /** Conversational history of AI edit requests made against this app, oldest first. */
  chatHistory?: PptAppChatMessage[];
  /** The HTML before the most recent chat-driven edit, so a teacher can undo one step. */
  previousHtml?: string;
}

export interface HtmlImageAsset {
  id: string;
  filename: string;
  url: string;
  fileSize?: string;
  createdAt?: number;
  /** Where it sat inside an uploaded zip, relative to the page (e.g.
   * "assets/audio/wrong/1.mp3") — files are stored flat, so this is how a
   * page's own sub-folder paths still find the right file. */
  sourcePath?: string;
}

/** One independent page within a Tabbed HTML widget — same shape as the
 * fields a plain 'html' CurriculumBlock uses for its own content/assets, so
 * a tab can be wrapped as a synthetic CurriculumBlock and rendered through
 * the existing HtmlAppBlock editor/viewer/upload pipeline unmodified. */
export interface TabbedHtmlTab {
  id: string;
  label: string;
  content?: string;
  codeFiles?: Record<string, string>;
  htmlImages?: HtmlImageAsset[];
  htmlSourceFileName?: string;
}

export interface DictionaryTerm {
  id: string;
  term: string;
  definition: string;
  category?: string;
  /** Display name of the student who added this term (from their login details),
   * unset for teacher-authored terms — lets the teacher spot/moderate student
   * contributions at a glance. */
  addedBy?: string;
}

export interface DictionaryData {
  title: string;
  description: string;
  terms: DictionaryTerm[];
}

export interface StaffMember {
  id: string;
  name: string;
  /** Job title / role, e.g. "Head of Computer Science", "Teacher of Physics". */
  role: string;
  /** Resized data URI or /api/media/ URL — see readAndResizeImageFile in utils/imageResize.ts. */
  photo?: string;
  bio?: string;
  email?: string;
  /** Free-text, e.g. "GCSE Computer Science, A-Level Further Maths". */
  subjects?: string;
}

export type StaffWelcomeTheme = 'modern' | 'classic' | 'minimal' | 'spotlight';

export interface StaffWelcomeData {
  title: string;
  subtitle?: string;
  theme: StaffWelcomeTheme;
  staff: StaffMember[];
}

export interface DoNowData {
  /** Topic title shown at the top of the widget, e.g. "Do Now: Binary Conversion". */
  topicTitle: string;
  /** Teacher-authored source — one task per line (markdown list markers like "- " are
   * stripped when displayed; lines starting with "#" render as a section heading instead
   * of a task). Tasks themselves support inline **bold**, *italic*, and `code`. */
  markdownTasks: string;
  /** Optional custom message shown in the completion celebration; falls back to a default. */
  celebrationMessage?: string;
}

// A single revision topic the teacher wants students to cover, set up once
// per Revision Planner widget instance and shared by every student who
// plans against it. Lives on the block itself (like quizData/qaData) —
// NOT per-student — so it's automatically scoped per widget instance the
// same way every other block field already is, with none of the
// separate-Firestore-doc instance-scoping bug class the GCSE Python widget
// had before that got fixed.
export interface RevisionTopic {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  /** Free-text notes — exam board spec code, what to focus on, etc. */
  notes?: string;
  /** Optional id of another block in this curriculum to jump straight to the lesson content for this topic. */
  linkedBlockId?: string;
  /** Optional external URL (a video, a revision guide, a spec page, ...) — opened in a new tab. Independent of linkedBlockId; a topic can carry either, both, or neither. */
  url?: string;
}

export interface RevisionPlannerData {
  title?: string;
  /** Optional ISO date (yyyy-mm-dd) the calendar counts down to / stops at. */
  examDate?: string;
  /** What the countdown to examDate is counting down to — "Exam" by
   *  default, but a teacher can relabel it (e.g. "January Mock") so the
   *  same plan/countdown can be reused for a mock exam window without it
   *  reading as the real final exam. */
  examLabel?: string;
  /** A single link to the exam board's own specification (e.g. the Edexcel
   *  GCSE Computer Science spec) — teacher-configured since the same spec
   *  serves every student on this plan, shown prominently in student view. */
  specUrl?: string;
  specLabel?: string;
  topics: RevisionTopic[];
}

// A single revision session a STUDENT has placed on their own calendar —
// this is the part that's genuinely per-student ("saved in their
// profile"), so unlike RevisionTopic above it is never stored on the
// block itself. Persisted server-side per (student, widget instance) via
// /api/revision-planner/plan/:instanceId/:studentKey.
export interface RevisionSession {
  id: string;
  topicId: string;
  /** ISO date (yyyy-mm-dd) the student has scheduled this session for. */
  date: string;
  notes?: string;
  completed: boolean;
}

// A single teacher-set target within a student's Action Plan — a short,
// dated intervention/support plan distinct from the Revision Planner
// widget: this is tied to ONE student directly (not a curriculum widget
// instance shared by a class), created individually by a teacher, and
// only ever visible to that student if one actually exists for them.
export interface ActionPlanTarget {
  id: string;
  title: string;
  details?: string;
  /** ISO date (yyyy-mm-dd), optional — a target doesn't have to be dated. */
  dueDate?: string;
  completed: boolean;
  /** Optional id of an existing curriculum block this target points a
   * student straight at (e.g. "go and redo this quiz") — same idea as
   * RevisionTopic's own linkedBlockId, and opened the same way: dispatch a
   * 'jump-to-block' window event (see revisionPlannerHelpers.tsx's
   * openTopicLink) rather than a second, separate navigation mechanism. */
  linkedBlockId?: string;
}

export interface StudentActionPlan {
  studentKey: string;
  title?: string;
  targets: ActionPlanTarget[];
  /** Username of the teacher who last saved this plan. */
  updatedBy?: string;
  updatedAt?: number;
}
