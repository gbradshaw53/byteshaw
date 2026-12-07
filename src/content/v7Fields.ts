/**
 * Data fields of the widgets copied from CompshawV7 (src/widgets/v7/port/),
 * under V7's names so imported widgets keep their data. Their shapes are V7's
 * (src/widgets/v7/port/types.ts); the server keeps them as given.
 */
export const V7_DATA_FIELDS = [
  'htmlSourceFileName', 'tabbedHtmlTabs', 'activeTabbedHtmlTabId', 'flowgorithmData', 'coverImage', 'sandboxData', 'downloadItems',
  'weeklyPlannerData', 'schemeOfWorkData', 'lessonPlannerData', 'learningPathData', 'curriculumMapData', 'yearPlannerData', 'whatNowData',
  'revisionPlannerData', 'pastExamsData', 'flowchartPracticeData', 'excelData', 'microBitData', 'robotGameData', 'aiPrompterData',
  'doNowData', 'mindMapData', 'whiteboardData', 'classroomTimerData', 'trafficLightData', 'spinnerWheelData', 'quickPollData',
  'programmeMapData', 'aqaNeaGuideData', 'ooClassDesignerData', 'programStructureData', 'haskellWorkbenchData', 'prepCodingData',
  'spreadsheetQaData', 'aiDataExplorerData', 'cpuWalkthroughData', 'aqaPaper1GuideData', 'textAdventureData', 'tileAdventureData',
  'officeBalloonData', 'lessonAttachments', 'displayMode', 'htmlCardType', 'assessmentData',
] as const;

export type V7DataField = (typeof V7_DATA_FIELDS)[number];

/** On ByteShaw these are opaque: only the V7 widget code reads them. */
export type V7WidgetFields = { [K in V7DataField]?: unknown };

/** Widget types copied from CompshawV7 (see src/widgets/v7/PortedWidgets*.tsx). */
export const V7_BLOCK_TYPES = [
  'tabbed_html', 'sandbox', 'turtle', 'microbit', 'program_structure', 'prep_coding', 'cpu_walkthrough', 'network_topology',
  'oo_class_designer', 'haskell_workbench', 'data_structures_exam', 'past_exams', 'aqa_paper1_2027', 'aqa_nea_guide', 'downloads',
  'excel', 'spreadsheet_qa', 'mind_map', 'flowgorithm', 'flowchart_practice', 'ai_prompter', 'ai_data_explorer',
  'adaptive_computers_quiz', 'classroom_timer', 'spinner_wheel', 'traffic_light', 'quick_poll', 'do_now', 'what_now', 'whiteboard',
  'blooket_game', 'bytepoly', 'hex_clash', 'robot_game', 'text_adventure', 'tile_adventure', 'office_balloon', 'scheme_of_work',
  'lesson_planner', 'year_planner', 'weekly_planner', 'revision_planner', 'curriculum_map', 'programme_map', 'learning_path', 'news',
  'assessment',
] as const;
