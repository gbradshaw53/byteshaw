/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumMapData } from './components/widgets/lesson-resources/curriculum-map/curriculumMapTypes';
export type { CurriculumMapData };
import { Subroutine } from './components/widgets/lab-coding/flowgorithm/evaluator';
import { WidgetRoleAccess } from './utils/userRoles';
export type { WidgetRoleAccess };

export type YearGroup = string;
export type YearGroupConfig = SectionConfig;
export type YearPlannerConfig = any;

/** A page's (or one category's) look: a background picture shown faded
 *  behind the widgets, and an optional animation of drifting emoji. */
export interface PageTheme {
  backgroundImageUrl?: string;
  /** 0–100: how strongly the picture shows through (100 = full strength). */
  backgroundOpacity?: number;
  backgroundFit?: 'cover' | 'contain' | 'tile';
  /** Colour wash over the picture, e.g. '#3b2a1a' for an old-parchment feel. */
  tint?: string;
  animation?: 'none' | 'float-up' | 'fall' | 'drift' | 'twinkle';
  /** The emoji that animate, e.g. "🏛️⚔️📜👑". */
  animationEmoji?: string;
  /** 1–3: how many. */
  animationAmount?: number;
  /** Fancy font for titles/headings (key from pageThemeFonts HEADING_FONTS). */
  headingFont?: string;
  /** Font for normal text (key from pageThemeFonts TEXT_FONTS). */
  textFont?: string;
  headingEffect?: 'none' | 'glow' | 'gold' | 'shimmer';
  headingColor?: string;
  /** Look of the white panels (topic list, header, category bars, widget cards). */
  panelStyle?: 'default' | 'glass' | 'parchment' | 'night' | 'magic';
}

export interface SectionConfig {
  id: YearGroup;
  title: string;
  subtitle: string;
  shortName: string;
  standardYear?: string; // Standard year number/range e.g. "7", "8", "10-11" for imports and widgets
  color: string; // Tailwind bg-class for navigation
  borderColor: string;
  icon: string; // Lucide icon name
  subSections?: string[]; // Custom sub-sections/categories
  deletedSubSections?: string[]; // Permanently deleted sub-sections/categories
  setNames?: string[]; // Set names for year group (e.g. 7A, 7B)
  termDates?: { id: string; title: string; startDate: string; endDate: string }[]; // Academic term dates
  halfTerms?: { id: string; title: string; startDate: string; endDate: string; type?: string }[]; // Academic half terms and key dates
  dateTypes?: { id: string; name: string; color: string; description?: string }[]; // Custom date types / event categories
  subSectionStyles?: Record<string, {
    color: string;
    bgStyle?: 'flat' | 'gradient' | 'soft' | 'glass';
    icon?: string;
    columns?: number;
    isVisibleToStudents?: boolean;
    hideSectionHeader?: boolean;
    widgetDisplayMode?: 'full' | 'card' | 'mini' | 'list';
    description?: string;
    badgeTag?: string;
    targetSet?: string;
    unlockDate?: string;
    /** Per-role read/write override for this category (or, at whatever path depth this key represents, sub-category) — see resolveWidgetAccess in utils/widgetAccessResolver.ts. Cascades down to every widget filed under it, most-specific category wins, unless a widget or a deeper sub-category overrides it again. */
    roleAccess?: WidgetRoleAccess;
    /** Background picture/animation shown while this category is open. */
    theme?: PageTheme;
  }>; // Optional sub-section specific styles
  generalOverviewName?: string;
  generalOverviewIndex?: number;
  viewMode?: 'default' | 'trail' | 'adventure';
  viewableByTeacher?: boolean;
  viewableByAdmin?: boolean;
  viewableBySuperAdmin?: boolean;
  viewableByStudent?: boolean;
  order?: number;
  /** Per-role read/write override for this whole section (year group) — the least-specific level in the hierarchy: a category, sub-category, or widget override beats this. See resolveWidgetAccess in utils/widgetAccessResolver.ts. */
  roleAccess?: WidgetRoleAccess;
  /** Background picture/animation for this whole page. */
  theme?: PageTheme;
}

export type BlockType = 'hero' | 'text' | 'quiz' | 'qa' | 'sandbox' | 'resources' | 'spotlight' | 'activities' | 'gallery' | 'scheduler' | 'diary' | 'downloads' | 'links' | 'youtube' | 'weekly_planner' | 'scheme_of_work' | 'lesson_planner' | 'html' | 'tabbed_html' | 'assessment' | 'onedrive' | 'excel' | 'flowchart' | 'recursion' | 'powerpoint' | 'handin' | 'computational_thinking' | 'flowgorithm' | 'ai' | 'von_neumann' | 'media' | 'bubble_sort' | 'turtle' | 'learning_path' | 'microbit' | 'past_exams' | 'network_topology' | 'robot_game' | 'ai_prompter' | 'gcse_python' | 'card_container' | 'ppt_presentation' | 'ppt_to_app' | 'divider' | 'curriculum_map' | 'year_planner' | 'what_now' | 'dictionary' | 'mind_map' | 'news' | 'do_now' | 'staff_welcome' | 'notebook' | 'whiteboard' | 'flowchart_practice' | 'name_picker' | 'group_generator' | 'group_work_teams' | 'classroom_timer' | 'traffic_light' | 'spinner_wheel' | 'binary_converter' | 'logic_gate_builder' | 'quick_poll' | 'revision_planner' | 'linked_widget' | 'stars_of_week' | 'programme_map' | 'aqa_nea_guide' | 'aqa_paper1_2027' | 'oo_class_designer' | 'program_structure' | 'system_flowchart' | 'text_adventure' | 'tile_adventure' | 'queue_ds' | 'data_structures_exam' | 'hex_clash' | 'haskell_workbench' | 'office_balloon' | 'block_coding_intro' | 'spreadsheet_qa' | 'ai_data_explorer' | 'cpu_walkthrough' | 'space_platform_jump' | 'block_coding_branches' | 'weak_spot_booster' | 'adaptive_computers_quiz' | 'bytepoly' | 'schoolmon_ar' | 'blooket_game' | 'realtime_exam' | 'script_marking' | 'py_basics' | 'prep_coding';

import {
  LinkedBlockData,
  LessonPlannerPhaseLink,
  LessonPlannerPhase,
  LessonPlannerData,
  PptAppChatMessage,
  PptAppData,
  HtmlImageAsset,
  TabbedHtmlTab,
  DictionaryTerm,
  DictionaryData,
  StaffMember,
  StaffWelcomeTheme,
  StaffWelcomeData,
  DoNowData,
  RevisionTopic,
  RevisionPlannerData,
  RevisionSession,
  ActionPlanTarget,
  StudentActionPlan,
} from './typesBlockData';

export type {
  LinkedBlockData,
  LessonPlannerPhaseLink,
  LessonPlannerPhase,
  LessonPlannerData,
  PptAppChatMessage,
  PptAppData,
  HtmlImageAsset,
  TabbedHtmlTab,
  DictionaryTerm,
  DictionaryData,
  StaffMember,
  StaffWelcomeTheme,
  StaffWelcomeData,
  DoNowData,
  RevisionTopic,
  RevisionPlannerData,
  RevisionSession,
  ActionPlanTarget,
  StudentActionPlan,
};

import {
  CardContainerData,
  DividerData,
  AiPrompterData,
  BubbleSortData,
  MediaData,
  MicroBitData,
  FlowchartData,
  FlowchartPracticeData,
  FlowchartPracticeQuestionItem,
  VonNeumannInstruction,
  VonNeumannData,
  Cell,
  GridData,
  ExcelData,
  WeeklyPlannerItem,
  WeeklyPlannerWeek,
  WeeklyPlannerTerm,
  WeeklyPlannerTopic,
  WeeklyPlannerData,
  SchemeOfWorkLesson,
  SchemeOfWorkUnit,
  SchemeOfWorkData,
  QuizQuestion,
  QuizData,
  QaQuestion,
  QaData,
  Exercise,
  ExerciseSet,
  SandboxData,
  ResourceItem,
  SpotlightData,
  ActivityItem,
  ActivityData,
  GalleryItem,
  SchedulerSlot,
  DiaryEntry,
  DownloadItem,
  LessonAttachment,
  WebLinkItem,
  YearPlannerWeek,
  YearPlannerTerm,
  YearPlannerYearGroupData,
  YearPlannerData,
  WhatNowData,
  MindMapShapeType,
  MindMapNodeItem,
  MindMapDrawingStroke,
  MindMapShapeItem,
  MindMapData,
  MindMapSessionInfo,
  MindMapSessionParticipant,
  WhiteboardBackground,
  WhiteboardStrokePoint,
  WhiteboardStroke,
  WhiteboardData,
  WhiteboardSessionInfo,
  WhiteboardSessionBoard,
  NamePickerData,
  GroupGeneratorData,
  GroupWorkTeamsData,
  GroupWorkTeam,
  GroupWorkTeamMember,
  ClassroomTimerData,
  TrafficLightData,
  SpinnerWheelData,
  BinaryConverterData,
  LogicGateBuilderData,
  QuickPollData,
  QuickPollOption,
  StarsOfWeekData,
  ProgrammeMapNode,
  ProgrammeMapStage,
  ProgrammeMapData,
  NeaChecklistItem,
  NeaStage,
  AqaNeaGuideData,
  OoClassDesignerData,
  ProgramStructureData,
  HaskellWorkbenchData,
  BlockCodingIntroData,
  SpreadsheetQaData,
  AiDataExplorerData,
  CpuWalkthroughData,
  CardDeckUnit,
  ExamPaperStyle,
  ExamTypingPolicy,
  RealtimeExamQuestion,
  RealtimeExamData,
  StudentExamAnswer,
  RealtimeExamSubmission,
  RealtimeExamSessionInfo,
} from './typesWidgetData';

export type {
  CardContainerData,
  CardDeckUnit,
  DividerData,
  AiPrompterData,
  BubbleSortData,
  MediaData,
  MicroBitData,
  FlowchartData,
  FlowchartPracticeData,
  FlowchartPracticeQuestionItem,
  VonNeumannInstruction,
  VonNeumannData,
  Cell,
  GridData,
  ExcelData,
  WeeklyPlannerItem,
  WeeklyPlannerWeek,
  WeeklyPlannerTerm,
  WeeklyPlannerTopic,
  WeeklyPlannerData,
  SchemeOfWorkLesson,
  SchemeOfWorkUnit,
  SchemeOfWorkData,
  QuizQuestion,
  QuizData,
  QaQuestion,
  QaData,
  Exercise,
  ExerciseSet,
  SandboxData,
  ResourceItem,
  SpotlightData,
  ActivityItem,
  ActivityData,
  GalleryItem,
  SchedulerSlot,
  DiaryEntry,
  DownloadItem,
  LessonAttachment,
  WebLinkItem,
  YearPlannerWeek,
  YearPlannerTerm,
  YearPlannerYearGroupData,
  YearPlannerData,
  WhatNowData,
  MindMapShapeType,
  MindMapNodeItem,
  MindMapDrawingStroke,
  MindMapShapeItem,
  MindMapData,
  MindMapSessionInfo,
  MindMapSessionParticipant,
  WhiteboardBackground,
  WhiteboardStrokePoint,
  WhiteboardStroke,
  WhiteboardData,
  WhiteboardSessionInfo,
  WhiteboardSessionBoard,
  NamePickerData,
  GroupGeneratorData,
  GroupWorkTeamsData,
  GroupWorkTeam,
  GroupWorkTeamMember,
  ClassroomTimerData,
  TrafficLightData,
  SpinnerWheelData,
  BinaryConverterData,
  LogicGateBuilderData,
  QuickPollData,
  QuickPollOption,
  StarsOfWeekData,
  ProgrammeMapNode,
  ProgrammeMapStage,
  ProgrammeMapData,
  NeaChecklistItem,
  NeaStage,
  AqaNeaGuideData,
  OoClassDesignerData,
  ProgramStructureData,
  HaskellWorkbenchData,
  BlockCodingIntroData,
  SpreadsheetQaData,
  AiDataExplorerData,
  CpuWalkthroughData,
  ExamPaperStyle,
  ExamTypingPolicy,
  RealtimeExamQuestion,
  RealtimeExamData,
  StudentExamAnswer,
  RealtimeExamSubmission,
  RealtimeExamSessionInfo,
};

import {
  AssessmentYoutubeQuestion,
  AssessmentDragDropItem,
  AssessmentDragDropQuestion,
  AssessmentMatchPair,
  AssessmentMatchQuestion,
  AssessmentMultipleChoiceQuestion,
  AssessmentTextQuestion,
  AssessmentData,
  PastExamQuestion,
  PastExamsData
} from './typesAssessment';

export type {
  AssessmentYoutubeQuestion,
  AssessmentDragDropItem,
  AssessmentDragDropQuestion,
  AssessmentMatchPair,
  AssessmentMatchQuestion,
  AssessmentMultipleChoiceQuestion,
  AssessmentTextQuestion,
  AssessmentData,
  PastExamQuestion,
  PastExamsData
};

import { PrepCodingQuestion, PrepCodingData } from './typesPrepCoding';
export type { PrepCodingQuestion, PrepCodingData };

import {
  SlideElement,
  PowerPointSlide,
  PowerPointData,
  WebsiteSlideContent,
  WebsiteSlideLayout
} from './typesPowerPoint';

import {
  TextAdventureData,
  CharacterProfile,
  AdventureItem,
  QuestChapter,
  StoryLogEntry,
  SaveSlot,
  AdventureTheme
} from './components/widgets/games/text-adventure/types';

import {
  TileAdventureData
} from './components/widgets/games/tile-adventure/types';

export type {
  TextAdventureData,
  CharacterProfile,
  AdventureItem,
  QuestChapter,
  StoryLogEntry,
  SaveSlot,
  AdventureTheme,
  TileAdventureData
};

export interface CurriculumBlock {
  id: string;
  type: BlockType;
  title: string;
  content: string; // Generic text, markdown, or HTML content
  locked?: boolean; // Padlock in the teacher toolbar — a locked widget can't be deleted by any route until it's unlocked
  htmlImages?: HtmlImageAsset[];
  codeFiles?: Record<string, string>; // Multi-file code storage for HTML widgets (e.g. script.js, style.css)
  /** HTML widget display settings (and, for some, the page itself or its stored-file URL). */
  htmlAppData?: { html?: string; defaultFullWindow?: boolean; hideStudentWork?: boolean; [key: string]: unknown };
  htmlSourceFileName?: string; // Base filename (no extension) of the .html/.htm or .zip the widget's content was uploaded from — used to name the stored widget file instead of a generic 'widget.html'
  tabbedHtmlTabs?: TabbedHtmlTab[]; // Tabbed HTML widget only: one entry per tab/page, each with its own content/codeFiles/htmlImages
  activeTabbedHtmlTabId?: string; // Tabbed HTML widget only: last-viewed tab, so it reopens where the reader left off
  flowgorithmData?: { subroutines: Subroutine[] }; // Flowgorithm widget only: the saved flowchart program for this specific widget instance
  subSection?: string; // Optional sub-section name/ID
  coverImage?: string; // Optional cover topic (e.g., 'coding', 'security', 'networks', 'robotics', 'ethics', 'none')
  quizData?: QuizData;
  qaData?: QaData;
  sandboxData?: SandboxData;
  resources?: ResourceItem[];
  spotlight?: SpotlightData;
  activities?: ActivityData;
  galleryItems?: GalleryItem[];
  schedulerSlots?: SchedulerSlot[];
  diaryEntries?: DiaryEntry[];
  downloadItems?: DownloadItem[];
  webLinks?: WebLinkItem[];
  youtubeId?: string;
  weeklyPlannerData?: WeeklyPlannerData;
  schemeOfWorkData?: SchemeOfWorkData;
  lessonPlannerData?: LessonPlannerData;
  learningPathData?: any;
  curriculumMapData?: CurriculumMapData;
  yearPlannerData?: YearPlannerData;
  whatNowData?: WhatNowData;
  revisionPlannerData?: RevisionPlannerData;
  dictionaryData?: DictionaryData;
  assessmentData?: AssessmentData;
  pastExamsData?: PastExamsData;
  flowchartPracticeData?: FlowchartPracticeData;
  excelData?: ExcelData;
  powerpointData?: PowerPointData;
  pptPresentationData?: PowerPointData;
  pptAppData?: PptAppData;
  vonNeumannData?: VonNeumannData;
  mediaData?: MediaData;
  bubbleSortData?: BubbleSortData;
  microBitData?: MicroBitData;
  robotGameData?: any;
  aiPrompterData?: AiPrompterData;
  cardContainerData?: CardContainerData;
  dividerData?: DividerData;
  doNowData?: DoNowData;
  staffWelcomeData?: StaffWelcomeData;
  notebookData?: NotebookData;
  mindMapData?: MindMapData;
  whiteboardData?: WhiteboardData;
  namePickerData?: NamePickerData;
  groupGeneratorData?: GroupGeneratorData;
  groupWorkTeamsData?: GroupWorkTeamsData;
  classroomTimerData?: ClassroomTimerData;
  trafficLightData?: TrafficLightData;
  spinnerWheelData?: SpinnerWheelData;
  binaryConverterData?: BinaryConverterData;
  logicGateBuilderData?: LogicGateBuilderData;
  quickPollData?: QuickPollData;
  starsOfWeekData?: StarsOfWeekData;
  programmeMapData?: ProgrammeMapData;
  aqaNeaGuideData?: AqaNeaGuideData;
  ooClassDesignerData?: OoClassDesignerData;
  programStructureData?: ProgramStructureData;
  haskellWorkbenchData?: HaskellWorkbenchData;
  prepCodingData?: PrepCodingData;
  blockCodingIntroData?: BlockCodingIntroData;
  spreadsheetQaData?: SpreadsheetQaData;
  aiDataExplorerData?: AiDataExplorerData;
  cpuWalkthroughData?: CpuWalkthroughData;
  realtimeExamData?: RealtimeExamData;
  aqaPaper1GuideData?: any;
  textAdventureData?: TextAdventureData;
  tileAdventureData?: TileAdventureData;
  queueDsData?: any;
  officeBalloonData?: any;
  linkedBlockData?: LinkedBlockData;
  /** Flowchart widget state — named plain "data" (rather than "flowchartData") for legacy reasons; read/written by FlowchartWidget. */
  data?: FlowchartData;
  lessonAttachments?: LessonAttachment[];
  gridColSpan?: number;
  gridRowSpan?: number;
  displayMode?: 'normal' | 'card';
  htmlCardType?: 'app' | 'presentation' | 'notes' | 'starter' | 'quiz' | 'media' | 'coding' | 'diagram' | 'planner' | 'calculator' | 'file';

  cardDescription?: string;
  isExpansionEnabled?: boolean;
  isFullScreenEnabled?: boolean;
  isVisibleToStudents?: boolean;
  /** Per-role read/write override for this widget — see WIDGET_ACCESS_ROLES / getWidgetAccessLevel in utils/userRoles.ts. A role with no entry here falls back to `isVisibleToStudents` (students) or full write access (every other role), so blocks with no roleAccess set at all behave exactly as before this existed. */
  roleAccess?: WidgetRoleAccess;
  /** Set when this block is a teacher's own "Duplicate as My Copy" (see AdminControlsBar) — the normalized login key (same normalization as cs_logged_in_user elsewhere) of whoever created it. Everyone can still see and READ a personal copy; only its owner, or a role in PERSONAL_COPY_OVERSIGHT_ROLES (utils/widgetAccessResolver.ts — hod/school_admin/super_admin), gets write/edit access to it, regardless of roleAccess. Undefined on every ordinary (non-personal-copy) block, which behaves exactly as before this existed. */
  personalCopyOwner?: string;
  /** Display label for personalCopyOwner (whatever cs_logged_in_user held at duplication time) — shown in the "Personal copy" badge so other staff know whose it is without needing a name lookup. */
  personalCopyOwnerLabel?: string;
  /** When true, this widget's Copy Widget URL link works without logging in. Defaults to false (private — login required, same as the rest of the school). */
  isPubliclyShareable?: boolean;
  isIconVisible?: boolean;
  fullScreenNoMargins?: boolean;
  fullScreenHideHeader?: boolean;
  bannerPosition?: 'behind' | 'subtle-overlay' | 'frosted-glass' | 'above';
  xpRewardEnabled?: boolean;
  xpRewardPoints?: number;
  hideWidgetControls?: boolean;
  hideMarkComplete?: boolean;
}
import type { NotebookData } from './typesPeople';
export type { CurriculumPages, AdminUser, SenChallengeStrategy, SenProfile, MidyisScores, Student, StudentYearGroup, Class, NotebookCell, NotebookData } from './typesPeople';
