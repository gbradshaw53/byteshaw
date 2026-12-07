export { type NamePickerData, type GroupGeneratorData, type GroupWorkTeamMember, type GroupWorkTeam, type GroupWorkTeamsData, type ClassroomTimerData, type TrafficLightData, type SpinnerWheelData, type BinaryConverterData, type LogicGateBuilderData, type QuickPollOption, type QuickPollData, type StarsOfWeekData, type ProgrammeMapNode, type ProgrammeMapStage, type ProgrammeMapData, type NeaChecklistItem, type NeaStage, type AqaNeaGuideData, type OoClassDesignerData, type BlockCodingIntroData, type CpuWalkthroughData, type SpreadsheetQaData, type AiDataExplorerData, type ProgramStructureData, type HaskellWorkbenchData } from './toolWidgetDataClassroom';
export { type WhiteboardSessionBoard, type ExamPaperStyle, type ExamTypingPolicy, type RealtimeExamQuestion, type RealtimeExamData, type StudentExamAnswer, type PageMark, type RealtimeExamSubmission, type FixIt, type StudentReport, type ClassReport, type RealtimeExamSessionInfo } from './toolWidgetDataSessions';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Exercise {
  id: string;
  title: string;
  instructions: string;
  initialCode: string;
  expectedOutput?: string;
  expectedCode?: string;
  solution?: string;
  hint?: string;
  guideContent?: string;
  guideIcon?: string;
  guideImages?: string[];
  /** Uploaded images available to insert as Markdown into `instructions`,
   * mirroring guideImages' gallery-plus-insert pattern for the Theory
   * Guide box. */
  instructionImages?: string[];
}

export interface ExerciseSet {
  id: string;
  title: string;
  exercises: Exercise[];
  /** Optional decorative image shown on this topic's card in the Lab
   * dashboard ("Select a Learning Topic") — a real uploaded /api/media/
   * URL, same pattern as Card Deck's per-card images, not embedded base64. */
  imageUrl?: string;
}

export interface SandboxData {
  title: string;
  language: 'python' | 'html' | 'javascript';
  exerciseSets?: ExerciseSet[];
  // Keep old fields for backward compatibility, maybe mark optional?
  instructions?: string;
  initialCode?: string;
  expectedOutput?: string;
  expectedCode?: string;
  solution?: string;
  hint?: string;
  guideContent?: string;
  guideIcon?: string;
  guideImages?: string[];
}

export interface ResourceItem {
  id: string;
  title: string;
  type: 'video' | 'website' | 'pdf' | 'download' | 'link';
  url: string;
  description?: string;
}

export interface SpotlightData {
  title: string;
  techTag: string;
  description: string;
  imageTopic: string; // To search/display custom colorful illustrations
  activityIdea: string;
}

export interface ActivityItem {
  id: string;
  text: string;
  points: number;
}

export interface ActivityData {
  title: string;
  items: ActivityItem[];
}

export interface GalleryItem {
  id: string;
  url: string;
  caption: string;
}

export interface SchedulerSlot {
  id: string;
  time: string;
  title: string;
  instructor: string;
  registered?: boolean;
  linkToBlockId?: string; // Links to another curriculum widget/block
  externalUrl?: string; // External web link
}

export interface DiaryEntry {
  id: string;
  date: string;
  reflection: string;
  mood: string;
}

export interface DownloadItem {
  id: string;
  title: string;
  fileName?: string; // Actual filename used for the browser download; defaults to the uploaded file's own name. Editable independently of title.
  description: string;
  fileSize: string;
  url: string;
  subSection?: string;
}

export interface LessonAttachment {
  id: string;
  name: string;
  type: 'pdf' | 'word' | 'image' | 'youtube' | 'document';
  url: string;
  size?: string;
}

export interface WebLinkItem {
  id: string;
  title: string;
  url: string;
  description: string;
  badge: string;
}

export interface YearPlannerWeek {
  id: string;
  weekNumber: number;
  title: string;
  /** This week's primary topic — always kept equal to topics[0] once topics is
   * populated, so any older/simpler code that only ever reads a week's single
   * topic (visual grouping/spanning in the Table/Matrix/Cards views, PDF/print
   * exports) keeps working unmodified. */
  topic: string;
  /** Every topic assigned to this week, when more than one is assigned. Use
   * the getWeekTopics() helper (yearPlannerUtils.ts) rather than reading
   * either field directly — it falls back to [topic] for weeks saved before
   * this field existed. */
  topics?: string[];
  objectives: string;
  activities: string;
  assessment?: string;
}

export interface YearPlannerTerm {
  id: string;
  name: string;
  weeks: YearPlannerWeek[];
}

export interface YearPlannerYearGroupData {
  yearId: string;
  yearTitle: string;
  terms: YearPlannerTerm[];
  topicColors?: Record<string, string>;
  topics?: string[];
  topicSowMap?: Record<string, string>;
  topicSowUnitMap?: Record<string, string>;
  /** Ordered list of Scheme of Work widget ids for a topic that pulls its
   * sequential lessons across more than one SOW — lesson 1 from
   * chain[0]'s matched unit, and once that unit's lessons run out, the
   * next lesson comes from chain[1], and so on. Always kept with
   * topicSowMap[topic] mirroring chain[0] (see useYearPlannerSowActions.ts's
   * handleAssignTopicSowChain) so anything that only reads the single-SOW
   * field still sees a sensible value. Use getTopicSowChain()
   * (yearPlannerUtils.ts) rather than reading this directly — it falls
   * back to topicSowMap for a topic saved before this field existed. */
  topicSowChain?: Record<string, string[]>;
}

export interface SchoolEvent {
  id: string;
  date: string; // 'YYYY-MM-DD'
  title: string;
  category: 'holiday' | 'inset' | 'exam' | 'trip' | 'sports' | 'meeting' | 'other';
  description?: string;
}

export interface YearPlannerData {
  title: string;
  description: string;
  academicYearStart?: string; // e.g. '2026-09-07'
  autumnStart?: string; // e.g. '2026-09-02' — fallback only; School Settings' term dates are authoritative when configured, see yearPlannerDateUtils.ts
  springStart?: string; // e.g. '2027-01-04'
  summerStart?: string; // e.g. '2027-04-19'
  schoolEvents?: SchoolEvent[];
  yearPlanners: Record<string, YearPlannerYearGroupData>;
  /** Scheme of Work widgets created inline for a topic before a real curriculum-page
   * widget exists for it, keyed by topic title. Falls back into the Topic Manager's
   * dropdown and "Open SOW" lookup for anything not (yet, or no longer) in allBlocks.
   * Typed loosely (rather than as CurriculumBlock) to avoid a circular import — this
   * file is deliberately kept free of dependencies on types.ts, see header comment. */
  embeddedSowBlocks?: Record<string, { id: string; [key: string]: any }>;
}

export interface WhatNowData {
  title: string;
  description?: string;
}

export type MindMapShapeType = 'rounded' | 'rectangle' | 'oval' | 'diamond' | 'cloud' | 'pill' | 'hexagon' | 'sticky';

export interface MindMapNodeItem {
  id: string;
  parentId?: string | null;
  text: string;
  note?: string;
  shape?: MindMapShapeType;
  color?: string;
  textColor?: string;
  fontSize?: number;
  icon?: string;
  x?: number;
  y?: number;
  isCollapsed?: boolean;
  order?: number;
  side?: 'left' | 'right' | 'top' | 'bottom' | 'auto';
  tags?: string[];
}

export interface MindMapDrawingStroke {
  id: string;
  color: string;
  size: number;
  tool: 'pen' | 'highlighter' | 'marker' | 'eraser';
  opacity?: number;
  points: { x: number; y: number; pressure?: number }[];
}

export interface MindMapShapeItem {
  id: string;
  type: 'rectangle' | 'circle' | 'arrow' | 'callout' | 'sticky' | 'star' | 'badge';
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  fillColor?: string;
  text?: string;
  textColor?: string;
  fontSize?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
}

export interface MindMapData {
  title: string;
  subtitle?: string;
  centralTopic: string;
  layoutStyle?: 'organic' | 'tree-right' | 'tree-left' | 'tree-both' | 'vertical' | 'radial';
  lineStyle?: 'curved' | 'straight' | 'orthogonal' | 'rounded';
  theme?: 'dark' | 'light' | 'midnight' | 'chalkboard' | 'cyberpunk' | 'warm';
  nodes: MindMapNodeItem[];
  shapes?: MindMapShapeItem[];
  drawings?: MindMapDrawingStroke[];
  presentationStep?: number;
}

// --- Live Mind Map Session (teacher launches + students join by code) ---
// Deliberately the OPPOSITE data model to a Whiteboard Session below: a
// Whiteboard Session gives every joined student their OWN board (built
// for "everyone answer independently, teacher monitors"). A Mind Map
// Session is genuinely ONE shared map — the teacher and every joined
// student see and edit the SAME live `mindMapData`, polled/pushed to a
// single Firestore document, built for whole-class collaborative
// brainstorming instead. "Start Live Session" seeds it from whatever is
// currently saved on the launching widget (block.mindMapData) at that
// moment — that's the session's starting position, not a live link back
// to the widget; the widget's own saved map is untouched unless the
// teacher explicitly saves the session's result back onto it when ending.
// Conflict handling is deliberately simple (last write wins on the whole
// document, same tradeoff Whiteboard's per-student board makes) rather
// than a full operational-transform/CRDT engine — adequate at classroom
// scale where edits are discrete node operations, not concurrent
// keystroke-level typing in the same field.
export interface MindMapSessionInfo {
  id: string;
  code: string;
  title: string;
  isActive: boolean;
  mindMapData: MindMapData;
  isEditingLocked?: boolean;
  createdAt: string;
  updatedAt: string;
}

/** One row in the session's live roster — who's joined and when they were
 * last seen (their client re-touches this on every poll/push), shown on
 * the teacher's monitor. No per-participant content, unlike a Whiteboard
 * Session's boards — there's only the one shared map. */
export interface MindMapSessionParticipant {
  uid: string;
  name: string;
  joinedAt: string;
  lastSeenAt: string;
}

export type WhiteboardBackground = 'plain' | 'grid' | 'lined' | 'dots' | 'blackboard' | 'split';

export interface WhiteboardStrokePoint {
  x: number;
  y: number;
  pressure?: number;
}

export interface WhiteboardStroke {
  id: string;
  color: string;
  size: number;
  tool: 'pen' | 'highlighter' | 'eraser';
  opacity?: number;
  points: WhiteboardStrokePoint[];
}

export interface WhiteboardData {
  title?: string;
  questionPrompt?: string;
  background?: WhiteboardBackground;
  penOnlyMode?: boolean;
  strokes?: WhiteboardStroke[];
  timerSeconds?: number;
  isTimerRunning?: boolean;
}

// --- Live Whiteboard Session (teacher monitor + student join-by-code) ---
// A Mini-Whiteboard widget's own `strokes` above is ONE shared canvas for
// the whole class (everyone viewing that block sees/edits the same thing).
// A session is different: the teacher launches one FROM a Mini-Whiteboard
// widget, gets a short join code, and every student who joins gets their
// OWN board — the teacher's monitor shows them all at once and can feature
// any one fullscreen. Lives in its own Firestore collection
// (schools/{schoolId}/whiteboard_sessions), not on the launching block.

/** The session's own broadcast state — what every joined student's client
 * polls for (title/prompt/timer/background pushed live by the teacher,
 * and whether the session is still open). */
export interface WhiteboardSessionInfo {
  id: string;
  code: string;
  title: string;
  questionPrompt: string;
  background: WhiteboardBackground;
  /** The timer's duration while paused/reset, or its remaining seconds
   * AT the moment it was started (see timerStartedAt) — every client
   * derives a synced countdown from these two fields plus its own clock,
   * rather than each running its own independently-drifting interval. */
  timerSeconds: number;
  isTimerRunning: boolean;
  timerStartedAt?: string;
  isActive: boolean;
  createdAt: string;
}
