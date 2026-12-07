/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CardDeckUnit {
  id: string;
  name: string;
  color?: string;
  description?: string;
}

export interface CardContainerData {
  containedBlockIds: string[]; // Ordered ids of other curriculum blocks (from any year group/page) shown inside this container's deck
  blocks?: any[]; // Full block objects when embedded
  units?: CardDeckUnit[]; // Custom unit categories for organizing lessons in this deck
  unitAllocations?: Record<string, string>; // Mapping of contained blockId -> unitId
  theme?: 'indigo' | 'violet' | 'emerald' | 'rose' | 'amber' | 'sky'; // Visual accent theme for the deck's closed-stack front card, and for every open carousel card when colorMode is 'single'
  colorMode?: 'rotate' | 'single'; // Open carousel card accent: 'rotate' cycles all 6 theme colors across cards (default), 'single' uses just `theme` for every card
  numberingStyle?: 'week' | 'number' | 'session'; // Label on each open carousel card's top badge — "Week N" (default), "#N", or "Session N"
  defaultOpen?: boolean; // Skip the closed "click to open" stack teaser and show the open carousel straight away (default false — click to open)
  cardDensity?: 'compact' | 'detailed'; // Open carousel card content — 'detailed' (default) shows unit label + description, 'compact' shows just icon/badge, title and the Open button
  backgroundPattern?: 'grid' | 'plain'; // Open carousel's dark background — subtle grid pattern (default) or a plain solid background
  closedCardStyle?: 'stacked' | 'flat'; // Closed teaser card — 'stacked' (default) shows the 3D stacked-cards-behind illusion, 'flat' is a single plain card
  openCardStyle?: 'classic' | 'banner'; // Open carousel card layout — 'classic' (default, unchanged) is the top-accent-bar/badge-row card; 'banner' is an alternate style with a full-width image/tint header band and overlaid badges
  carouselBackground?: 'slate' | 'indigo' | 'violet' | 'emerald' | 'rose' | 'amber' | 'sky'; // Open carousel's panel background colour (default 'slate', unchanged) — the dark backdrop the cards sit on, independent of each card's own accent colour
  cardAnimation?: 'fade' | 'slide' | 'zoom' | 'flip'; // How open-carousel cards animate in/out on page change (default 'fade', unchanged — the original fade+scale)
  /** Per-card uploaded image, keyed by the contained widget's block id —
   * shown on that widget's open-carousel card box (a base64 data URI, same
   * upload mechanism as a widget's own `coverImage`). Deck-specific rather
   * than reusing the linked widget's own coverImage, since a teacher may
   * want a different image for how a widget appears as a deck card than
   * for the widget's own banner elsewhere. */
  cardImages?: Record<string, string>;
  /** Uploaded cover image for the deck's own closed "click to open" teaser
   * box (a base64 data URI, same upload mechanism as `cardImages`) —
   * distinct from any individual card's image above. */
  deckImage?: string;
  /** Closed teaser card's own background colour — 'none' (default,
   * unchanged) keeps it a neutral white/dark/sepia surface following the
   * app's theme; any other value tints the whole card toward that colour,
   * light or dark, independent of the app's own light/dark/sepia mode. */
  deckBackgroundColor?: 'none' | 'indigo' | 'violet' | 'emerald' | 'rose' | 'amber' | 'sky';
  /** How deckImage is shown on the closed teaser card — 'thumbnail'
   * (default, unchanged) is a small square beside the title/description;
   * 'background' stretches it to cover the whole card with a dark scrim
   * behind the text for legibility. */
  deckImageStyle?: 'thumbnail' | 'background';
  /** Custom background colour (hex code e.g. '#0f172a' or CSS colour string) for the deck container and carousel. */
  customBackgroundColor?: string;
  /** Custom background image (URL or data URI) for the deck container and carousel. */
  customBackgroundImage?: string;
  /** Open carousel panel background — false (default, unchanged) is fully
   * opaque; true fades the panel's colour/image (preset hue, custom colour,
   * or custom image alike) so whatever sits behind the deck on the page
   * shows through, while card content on top stays fully legible. */
  translucentBackground?: boolean;
}

export interface DividerData {
  title?: string; // Optional label shown centered in the divider line
  thickness?: number; // Line thickness in px (default 2)
  lineColor?: string; // Custom line color (defaults to a theme-based slate tone)
  titleColor?: string; // Custom label text color (defaults to a theme-based slate tone)
}

export interface AiPrompterData {
  title?: string;
  defaultTask?: string;
  defaultContext?: string;
  defaultFormat?: string;
  defaultTone?: string;
}

export interface BubbleSortData {
  title: string;
}

export interface MediaData {
  title: string;
  explanation: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'embed';
  autoplay?: boolean;
  /** Hides the title/explanation and the surrounding card padding, so the
   * media fills the whole widget edge-to-edge instead of sitting inside a
   * white card with a heading above it — for when the video/image should
   * just BE the widget (e.g. a full-bleed hero clip) rather than one more
   * piece of captioned content on the page. */
  hideTitle?: boolean;
}

export interface MicroBitData {
  title?: string;
  completedChallenges?: string[];
}

// Every valid FlowchartData shape type, in one place — kept as a runtime
// array (not just a TS union) specifically so useFlowchartCanvasData.ts's
// drag-and-drop handler can validate an incoming drop against the real,
// current list instead of a separately hand-copied array that silently
// drifts out of sync the next time a shape type is added (which is exactly
// what happened when the System Flowchart symbols were added: the drop
// handler's own hardcoded whitelist still only knew the original five, so
// dragging any of the five NEW symbols onto the canvas silently did
// nothing at all). System-flowchart-only symbols (document, manual_input,
// storage, display, comm_link) share this same FlowchartData shape — see
// FlowchartWidget.tsx's own comment on the `variant` prop for how one
// canvas/widget serves both program flowcharts (rectangle/diamond/
// parallelogram/start/stop) and system flowcharts (these five) via the
// same shared shape/connector model.
export const ALL_FLOWCHART_SHAPE_TYPES = [
  'rectangle', 'diamond', 'parallelogram', 'start', 'stop',
  'document', 'manual_input', 'storage', 'display', 'comm_link',
] as const;

export interface FlowchartData {
  shapes: {
    id: string;
    type: typeof ALL_FLOWCHART_SHAPE_TYPES[number];
    x: number;
    y: number;
    width: number;
    height: number;
    text: string;
    color: string;
  }[];
  connectors: {
    id: string;
    fromNodeId: string;
    toNodeId: string;
    points: { x: number; y: number }[];
    type: 'straight' | 'curve' | 'angular';
    label?: string;
    fromPort?: 'top' | 'right' | 'bottom' | 'left';
    toPort?: 'top' | 'right' | 'bottom' | 'left';
    color?: string;
    arrowMode?: 'end' | 'start' | 'both' | 'none';
  }[];
}

/** One exercise in a Flowchart Practise set — see FlowchartPracticeData. */
export interface FlowchartPracticeQuestionItem {
  id: string;
  question: string;
  solution: FlowchartData;
  marks: number;
}

/**
 * Flowchart Practise — AI generates one or more questions, each with a
 * canonical answer flowchart (reusing the same shapes/connectors shape as
 * FlowchartData); a student builds their own attempt on a matching
 * drag-and-drop canvas, submits it for AI evaluation against the canonical
 * answer, and can then reveal the model solution. Config (the question
 * set) is teacher-authored curriculum-block data like every other widget;
 * a student's own attempt is kept in local component state (persisted to
 * this device's localStorage for save/load — see FlowchartPracticeWidget's
 * own save/load handling — never written back into the shared block, same
 * as Past Exams' student answers).
 *
 * `questions` is the current, multi-question format — a student moves
 * between exercises in the set at their own pace via the widget's own
 * navigator, not gated on finishing the previous one. `question`/
 * `solution` are the older single-question fields, kept only so a widget
 * saved before this existed still loads correctly: FlowchartPracticeWidget
 * migrates them into a one-item `questions` array on read rather than
 * writing to both forms going forward.
 */
export interface FlowchartPracticeData {
  topic?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  marks?: number;
  questions?: FlowchartPracticeQuestionItem[];
  /** @deprecated superseded by `questions` — still read for backward compatibility. */
  question?: string;
  /** @deprecated superseded by `questions` — still read for backward compatibility. */
  solution?: FlowchartData;
}

export interface VonNeumannInstruction {
  opcode: string;
  operand: number;
}

export interface VonNeumannData {
  title: string;
  memory: number[];
  instructions: VonNeumannInstruction[];
  pc: number;
  acc: number;
  mar: number;
  mdr: number;
  cir: number;
  status: 'fetch' | 'decode' | 'execute' | 'idle';
  clock: number;
  dataBus: number | null;
  addressBus: number | null;
}

export interface Cell {
  value: string;
  formula?: string;
  style?: {
    bold?: boolean;
    italic?: boolean;
    fillColor?: string;
    textAlign?: 'left' | 'center' | 'right';
  };
}

export interface GridData {
  cells: Record<string, Cell>; // Keys like "A1", "B2"
}

export interface ExcelData {
  title: string;
  grid: GridData;
}

export interface WeeklyPlannerItem {
  id: string;
  day: string; // e.g. "Monday", "Lesson 1"
  title: string;
  description: string;
  linkToBlockId?: string; // Links to another curriculum widget/block
  externalUrl?: string; // External web link
  links?: {
    id: string;
    type: 'widget' | 'external';
    title: string;
    linkToBlockId?: string;
    externalUrl?: string;
  }[];
}

export interface WeeklyPlannerWeek {
  id: string;
  weekNumber: number; // e.g. 1, 2
  // Live source of truth once sowLink is set — a linked week's real
  // title/objectives are resolved fresh from that lesson every time it's
  // displayed (see weeklyPlannerSowLink.ts), NOT read from these fields.
  // These still get written at link time (and refreshed whenever a live
  // resolution succeeds) purely as a fallback for if the linked SOW
  // block/unit/lesson is later deleted — the week then falls back to
  // showing whatever was last successfully resolved instead of going
  // blank.
  title: string;
  objectives: string;
  items: WeeklyPlannerItem[];
  termId?: string; // Optional reference to associated term
  topicId?: string; // Which topic folder this week is filed under — the sidebar's topic grouping/filtering/drag-drop all key off this one field, unchanged by topicIds below.
  /** Every topic this week is tagged with, for display only (a week's
   * title/badge naming more than one topic) — filing/grouping still goes
   * by topicId alone. Use getWeekTopicIds() (weeklyPlannerTopicUtils.ts)
   * rather than reading this directly — it falls back to [topicId] for a
   * week saved before this field existed, same single/plural pattern as
   * the Year Planner's own getWeekTopics(). */
  topicIds?: string[];
  /** Ties this week to one live lesson in a Scheme of Work widget, so its
   * title/objectives/linked-resource stay in sync with the SOW instead of
   * being a one-off copy that silently drifts out of date as the SOW
   * itself gets edited. Set by "Import from Scheme of Work"; cleared by
   * "Detach from Scheme of Work" (WeeklyPlannerActiveWeekEditor), which
   * bakes the last-resolved title/objectives in as normal editable text
   * from that point on. */
  sowLink?: {
    sowBlockId: string;
    unitId: string;
    lessonId: string;
  };
  /** Every SOW lesson feeding this week, one per topic assigned to it (see
   * the Year Planner's multi-topic weeks — getWeekTopics) — a week taught
   * across 2 lessons a week covering 2 different topics needs a lesson
   * from EACH, not just the first. sowLink above always mirrors
   * sowLinks[0] for anything that only reads the single field (kept for
   * the common one-topic case). Use getWeekSowLinks()
   * (weeklyPlannerSowLink.ts) rather than reading either directly. */
  sowLinks?: {
    sowBlockId: string;
    unitId: string;
    lessonId: string;
  }[];
}

export interface WeeklyPlannerTerm {
  id: string;
  title: string; // e.g. "Term 1"
  /** Set when this term was created from (or synced to) School Settings'
   * own term dates — lets a week's real calendar date be computed as
   * startDate + 7 days per week-within-term, the same "w/c" convention
   * the Year Planner uses. Absent for a manually-added term with no
   * matching School Settings entry, in which case weeks in it just show
   * no date, same as before this field existed. */
  startDate?: string; // 'YYYY-MM-DD'
  endDate?: string; // 'YYYY-MM-DD'
}

export interface WeeklyPlannerTopic {
  id: string;
  title: string; // e.g. "Topic 1: Algorithms & Flowcharts"
  description?: string;
  termId?: string; // Optional reference to associated term
}

export interface WeeklyPlannerData {
  title: string;
  weeks: WeeklyPlannerWeek[];
  terms?: WeeklyPlannerTerm[]; // Optional terms list
  useTerms?: boolean; // toggle to enable term-based planning
  topics?: WeeklyPlannerTopic[]; // Optional topics list
  useTopics?: boolean; // toggle to enable topic-based planning (Topics -> Weeks)
  theme?: 'fun' | 'playful' | 'clean' | 'teen' | 'modern' | 'dark-pop' | 'artistic' | 'technology' | 'cubism' | 'monet' | 'futuristic'; // UI theme
}

export interface SyllabusReference {
  id: string;
  examBoard: 'AQA' | 'OCR' | 'Edexcel' | 'CIE';
  /** The specification's own section numbering, e.g. "1.2" or "3.1.4" — when
   * the AI suggestion included one. Not always present (a generic/offline
   * suggestion may only have a label). */
  code?: string;
  /** e.g. "Memory and Storage" — the section's title/description. */
  label: string;
  /** Optional teacher note on why this reference was tagged here — e.g.
   * which part of the lesson/unit actually covers it. Shown in the info
   * popup opened by clicking the reference (see SyllabusReferenceInfoPopup),
   * same idea as SchemeOfWorkLesson.themeTagNotes but kept on the reference
   * object itself since references are already individual objects rather
   * than flat tag strings needing a separate id-keyed map. */
  note?: string;
}

export interface SchemeOfWorkLesson {
  id: string;
  lessonNumber: string; // e.g. "1.1" or "Lesson 1"
  title: string;
  objectives: string;
  resources: string;
  assessment: string;
  suggestedActivities?: string; // Suggested activities (supports markdown)
  differentiationAndSupport?: string; // Differentiation and support (supports markdown)
  /** Skills this lesson develops/assesses — free text entries, optionally
   * drawn from the school's per-year-group skills library (School Settings
   * > Skills Library) via the tag picker's autocomplete. Not restricted to
   * the library so a teacher can still type any one-off skill. */
  skills?: string[];
  /** Which of the school's own theme points (School Settings > School
   * Theme, e.g. a 7-point teaching & learning charter) this lesson
   * embodies — same free-text-plus-suggestions tag picker as skills above,
   * just sourced from schoolThemeUtils.ts instead of the skills library. */
  themeTags?: string[];
  /** Per-tag AI rationale for the entries in themeTags above — keyed by
   * tag text, only present for tags accepted from the "Suggest" AI
   * mapping popup (SchoolThemeField.tsx), never for one a teacher typed
   * by hand. Shown alongside the tag's general elaboration in
   * ThemePointInfoPopup so the specific reason this lesson was tagged
   * isn't lost the moment the suggestion popup closes. */
  themeTagNotes?: Record<string, string>;
  /** Which exam board specification section(s) this lesson maps to —
   * AI-suggested (see SyllabusReferenceModal.tsx), picked one exam board at
   * a time so the suggestions are actually relevant, then added here as a
   * running list a teacher can mix boards in (e.g. a school co-teaching
   * two boards) or trim down. */
  syllabusReferences?: SyllabusReference[];
  linkToBlockId?: string; // Links to another curriculum widget/block
  externalUrl?: string; // External web link
  links?: {
    id: string;
    type: 'widget' | 'external';
    title: string;
    linkToBlockId?: string;
    externalUrl?: string;
  }[];
  /** Widgets/URLs linked specifically as assessment for this lesson (e.g. a Quiz or Full Assessment widget) — separate from the general resource `links` above. */
  assessmentLinks?: {
    id: string;
    type: 'widget' | 'external';
    title: string;
    linkToBlockId?: string;
    externalUrl?: string;
  }[];
}

export interface SchemeOfWorkUnit {
  id: string;
  unitTitle: string; // e.g. "Unit 1: Fundamentals of Python"
  duration: string; // e.g. "6 Weeks"
  summaryOfTopic?: string; // Summary of topic (supports markdown)
  priorKnowledge?: string; // Prior knowledge (supports markdown)
  coreVocabulary?: string; // Core vocabulary (supports markdown)
  yearGroupId?: string; // Tied year group
  topicName?: string; // Tied topic
  /** Skills covered across the whole unit — same free-text-plus-library
   * tag picker as SchemeOfWorkLesson.skills, just set once for the unit
   * rather than per lesson. */
  skills?: string[];
  /** School theme points covered across the whole unit — same
   * SchemeOfWorkLesson.themeTags idea, set once for the unit. */
  themeTags?: string[];
  /** Per-tag AI rationale for themeTags above, same idea as
   * SchemeOfWorkLesson.themeTagNotes — set once for the unit. */
  themeTagNotes?: Record<string, string>;
  /** Which exam board specification section(s) this unit maps to. */
  syllabusReferences?: SyllabusReference[];
  /** Why this unit sits where it does in the curriculum sequence — the
   * rationale a subject lead would give an inspector for teaching this
   * unit before/after its neighbours. Supports markdown, same as
   * Summary/Prior Knowledge/Core Vocabulary above. */
  sequencingRationale?: string;
  /** How this unit specifically supports named groups (SEND, Pupil
   * Premium, EAL, More Able) — a standing statement for the whole unit,
   * distinct from each lesson's day-to-day "Differentiation & Support"
   * scaffolding notes. Contains information about student support needs,
   * so it's kept teacher-only wherever it's displayed/exported. */
  namedGroupProvision?: string;
  /** Reflection on how the unit actually landed once taught — outcomes,
   * what worked, what to change next time. The "Impact" side of the
   * Intent-Implementation-Impact model that nothing else here captures. */
  impactReview?: string;
  /** When this unit was last reviewed/updated, and by whom — evidences
   * the scheme is a live, actively maintained document rather than a
   * static artefact. */
  lastReviewedDate?: string; // 'YYYY-MM-DD'
  reviewedBy?: string;
  lessons: SchemeOfWorkLesson[];
}

export interface SchemeOfWorkData {
  title: string;
  yearGroupId?: string; // Tied year group
  topicName?: string; // Tied topic
  units: SchemeOfWorkUnit[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index of the correct option
  explanation: string;
  /** Optional topic/tag this question is grouped under — editable by
   * teacher/admin, same idea as QaQuestion.topic below. Powers per-student
   * per-topic weak-spot tracking (quizTopicStatsRoutes.ts) once set; quiz
   * questions with no topic simply don't contribute to that signal. */
  topic?: string;
}

export interface QuizData {
  title: string;
  questions: QuizQuestion[];
  /** Caps how many full run-throughs (start to "Quiz Complete") a student
   * can take — once used up, "Try Again" is disabled and their last
   * result stays showing. Undefined/0 = unlimited, the previous behaviour. */
  maxAttempts?: number;
}

export interface QaQuestion {
  id: string;
  question: string;
  topic?: string; // Optional topic/tag this question is grouped under — editable by teacher/admin
  sampleAnswer?: string; // Model answer used as grading criteria for the AI check/feedback
}

export interface QaData {
  title: string;
  questions: QaQuestion[];
}
