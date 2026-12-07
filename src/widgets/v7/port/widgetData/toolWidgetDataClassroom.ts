// Split out of toolWidgetData.ts (copied from CompshawV7) to keep files under 500 lines.


// --- Teacher Tools: quick classroom-engagement widgets --------------------

/** Random Name Picker — cold-calling / random-selection tool. names is the
 * teacher's full roster (pasted or typed); pickedNames tracks who's
 * already come up when excludeAfterPick is on, so the same student isn't
 * picked twice in a row until the pool is reset. */
export interface NamePickerData {
  title?: string;
  names: string[];
  excludeAfterPick?: boolean;
  pickedNames?: string[];
}

/** Group Generator — splits the same kind of name list into groups,
 * either a fixed NUMBER of groups or a fixed group SIZE. lastGroups is
 * kept so the most recent shuffle survives a page reload instead of
 * vanishing (a teacher mid-lesson switching tabs shouldn't lose it). */
export interface GroupGeneratorData {
  title?: string;
  names: string[];
  groupMode: 'byCount' | 'bySize';
  groupValue: number;
  lastGroups?: string[][];
}

/** A student's name (and SEN flag, shown only to a teacher viewer) baked
 * directly into the generated team at the moment of generation — not just
 * a studentId needing a live roster lookup to display. This is what makes
 * the RESULT safely displayable to a class (e.g. on a whiteboard): once
 * generated, rendering it needs no further access to the real student
 * roster at all (which a student's own session can't query anyway — GET
 * /api/students is teacher/admin-only), and a non-teacher renderer can
 * simply omit `sen` from what it shows. */
export interface GroupWorkTeamMember {
  studentId: string;
  name: string;
  sen?: boolean;
}

/** One generated team — members, in whatever order they were last placed
 * (click-to-move editing re-orders this array). */
export interface GroupWorkTeam {
  id: string;
  members: GroupWorkTeamMember[];
}

/** Group Work Team Members — unlike Group Generator above (a free-typed
 * name list, pure random shuffle), this pulls a REAL class roster (Year
 * Group -> Class, same cascading filter Markbook's own toolbar uses) and
 * can balance teams by prior attainment (baseScore) or spread SEN students
 * evenly, not just shuffle names. Configuring/generating/editing is
 * teacher-only, but the RESULT (team membership) is shown to everyone —
 * e.g. displayed on a whiteboard so a class can see which team they're
 * in — with each member's SEN flag shown only to a teacher viewer
 * (GroupWorkTeamsBlock.tsx), never in the student-facing render. teams is
 * kept after generating so the editable result survives a page reload,
 * same as GroupGeneratorData.lastGroups. */
export interface GroupWorkTeamsData {
  title?: string;
  yearGroupId?: string;
  classId?: string;
  /** Target number of students per team — team COUNT is derived from this and the roster size, same "Students per Group" convention as GroupGeneratorData's bySize mode (this widget only ever works by size, not by a fixed group count, since a real roster's size isn't something a teacher is choosing). */
  groupSize: number;
  mixType: 'random' | 'mixed-ability' | 'sen-mixed';
  teams?: GroupWorkTeam[];
}

/** Classroom Timer — a big, fullscreen-friendly countdown/stopwatch.
 * Derived from an absolute startedAt timestamp (not a per-client
 * interval) so it reads correctly even after a reload while running,
 * same technique as the Whiteboard Session's shared timer. */
export interface ClassroomTimerData {
  title?: string;
  mode: 'countdown' | 'stopwatch';
  durationSeconds: number;
  isRunning?: boolean;
  startedAt?: string;
  /** Elapsed/remaining seconds banked from the last start/pause cycle —
   * combined with startedAt to resume from the right place. */
  bankedSeconds?: number;
}

/** Traffic Light — a big three-state noise/behaviour indicator (Green =
 * independent work, Amber = quiet discussion, Red = whole-class
 * attention) a teacher clicks to change; labels are editable per-school
 * convention since not every department uses the same wording. */
export interface TrafficLightData {
  title?: string;
  status: 'green' | 'amber' | 'red';
  labels?: { green: string; amber: string; red: string };
}

/** Spinner Wheel — segments is the labelled pie-slice list (names, topics,
 * rewards, whatever); lastResult is kept so the winning slice stays shown
 * after a page reload instead of resetting to blank. */
export interface SpinnerWheelData {
  title?: string;
  segments: string[];
  lastResult?: string;
}

/** Binary/Denary/Hex Converter — a live front-of-class conversion demo.
 * bits is the current 8/16-bit pattern (index 0 = most significant bit);
 * denary/hex are always DERIVED from bits, never stored separately, so
 * the three representations can never drift out of sync with each other. */
export interface BinaryConverterData {
  title?: string;
  bitWidth: 8 | 16;
  bits: boolean[];
}

/** Logic Gate Truth Table — picks a gate (AND/OR/NOT/XOR/NAND/NOR/XNOR)
 * and input count, auto-generates the full truth table. inputCount is
 * ignored for NOT (always 1 input). */
export interface LogicGateBuilderData {
  title?: string;
  gate: 'AND' | 'OR' | 'NOT' | 'XOR' | 'NAND' | 'NOR' | 'XNOR';
  inputCount: number;
}

export interface QuickPollOption {
  id: string;
  label: string;
  votes: number;
}

/** Quick Poll — a live class vote. Each student can vote once per
 * ROUND (see round below) — enforced client-side via a per-student
 * localStorage flag keyed by blockId+round, the same "which login voted"
 * pattern used by the Assessment widget's progress persistence, rather
 * than a server-side identity check (consistent with how lightweight the
 * rest of this widget family is). Bumping round (via "New Round") makes
 * every previous vote flag irrelevant without needing to reach into
 * every student's own browser storage. */
export interface QuickPollData {
  title?: string;
  question: string;
  options: QuickPollOption[];
  round: number;
}

/** Stars of the Week — a live top-10 XP leaderboard for one Year Group.
 * Picked in edit mode from School Settings' own Year Group list (the fixed
 * 7-13 YearGroupDefinition naming system, same one the Markbook and
 * Student Analysis use) rather than the school's raw student-year-group
 * roster docs directly — that roster commonly has several docs meaning the
 * same year (a short-code import like "R" alongside a proper "Year 7"),
 * which is confusing to pick from and easy to get wrong. standardYear
 * ("7".."13") is resolved to whichever concrete roster doc id(s) match it
 * at fetch time instead (see studentYearGroupUtils.ts). The top 10
 * themselves are never stored here — always fetched fresh from
 * GET /api/students/leaderboard so this always reflects current XP, for
 * teacher and student view alike. */
export interface StarsOfWeekData {
  title?: string;
  standardYear: string;
  /** Cached only for display in edit mode without an extra fetch — not
   * relied on for anything else, since a Year Group can be renamed after
   * this was set. */
  yearGroupName?: string;
}

/** One stop on the generated programme map — usually one category/topic's
 * worth of content, not one widget, so the map stays readable even when a
 * category holds many blocks. */
export interface ProgrammeMapNode {
  id: string;
  title: string;
  summary: string;
  skills?: string[];
  /** The category/sub-section this was drawn from, when the AI could tell —
   * shown as a small badge, purely informational (never used to look
   * anything up, since categories can be renamed or deleted afterwards). */
  sourceCategory?: string;
}

/** A named grouping of consecutive nodes (e.g. "Term 1: Foundations") —
 * purely a display grouping, order is what carries the sequencing. */
export interface ProgrammeMapStage {
  id: string;
  label: string;
  nodeIds: string[];
}

/** Programme Map — an AI-generated interactive overview of everything filed
 * under one Section (Year Group): every category's widgets are summarised
 * into a handful of stage-grouped "stops" a teacher or student can click
 * through, rather than scrolling every category in turn. Regenerated on
 * demand (never automatically, since it re-reads the whole section every
 * time) via POST /api/ai/programme-map; the last result is persisted here
 * so the map still shows something before the next regeneration. */
export interface ProgrammeMapData {
  title?: string;
  overview?: string;
  nodes: ProgrammeMapNode[];
  stages: ProgrammeMapStage[];
  /** ISO timestamp of the last successful generation, shown as "Updated ...". */
  generatedAt?: string;
}

export interface NeaChecklistItem {
  id: string;
  text: string;
}

/** One stage of the NEA project (Analysis, Documented Design, Technical
 * Solution, Testing, Evaluation) — every field is teacher-editable text.
 * The seeded guidance/marksNote/checklists are sourced from AQA's own
 * specification (section 4.14, "Non-exam assessment — the computing
 * practical project"), not approximated — but marksNote stays free text
 * rather than a number since a future specification revision could still
 * change the split, and a teacher should be able to correct it in place
 * without a code change. */
export interface NeaStage {
  id: string;
  title: string;
  summary: string;
  guidance: string;
  tips: string[];
  checklist: NeaChecklistItem[];
  marksNote?: string;
  /** A concrete worked example for this stage — deliberately illustrative,
   * not prescriptive, since every student's NEA is their own individual
   * problem. Seeded as one running example (a school clubs/attendance
   * tracker) carried across all five stages, so a student can see how one
   * project's Analysis connects to its own Design, Development, Testing,
   * and Evaluation, rather than five disconnected snippets. */
  example?: string;
}

/** AQA NEA Guide — interactive, teacher-editable walkthrough of the
 * Non-Exam Assessment programming project: an overview, one tab per stage
 * (guidance, tips, a tickable checklist), and a common-pitfalls tab.
 * Checklist ticks are per-browser, not tied to a login (same convention
 * ActivitiesBlock already uses for its own checklist — see `completed-`
 * key in AqaNeaGuideBlock.tsx), since this is study guidance rather than
 * markbook-tracked work. */
export interface AqaNeaGuideData {
  title?: string;
  level?: string;
  totalMarksNote?: string;
  overview?: string;
  deadlineNote?: string;
  stages: NeaStage[];
  commonPitfalls: string[];
}

/** OO Class Designer — a UML-style class diagram builder, meant to help a
 * student sketch out their own NEA Documented Design section (data
 * structures/OOP model). Only the widget-level title/instructions live on
 * the shared block, teacher-editable like any other widget — the actual
 * classes/relationships a student builds are their own individual design
 * work, not something every viewer of the page should share or overwrite
 * each other's, so that part is kept client-side in localStorage per
 * browser (see OoClassDesignerBlock.tsx) rather than on this data. */
export interface OoClassDesignerData {
  title?: string;
  instructions?: string;
}

/** Block Coding Basics — a Year 7 ("Remove") introduction to Scratch-style
 * block coding: a Learn/Practise tab (concept explainer, category
 * explorer, a block-sorting task, and a rover/maze sequencing puzzle)
 * paired with a separate scored Quiz tab. Same "shared widget shell,
 * individual student work" split as OoClassDesignerData above — only the
 * widget-level title is teacher-editable here; the actual lesson content
 * (categories, sort items, maze levels, quiz questions) is fixed
 * curriculum content defined in blockCodingContent.ts, not per-instance
 * data, and each student's own progress/answers are kept client-side. */
export interface BlockCodingIntroData {
  title?: string;
}

/** GCSE Computer Science CPU walkthrough — Components, then Von Neumann
 * architecture, then the Fetch-Execute cycle. Same split as
 * BlockCodingIntroData above: only the widget-level title is teacher-
 * editable here, the actual lesson content (component definitions, quiz
 * questions, fetch-execute steps, exam-style questions) is fixed
 * curriculum content in cpuWalkthroughContent.ts, and each student's own
 * progress/answers are backed up via widgetProgressSync.ts. */
export interface CpuWalkthroughData {
  title?: string;
}

/** Year 7/8 Spreadsheet Q&A — a free-text "ask anything about spreadsheets"
 * AI helper. No per-instance question content (it's open-ended, not a
 * fixed question bank) — just the teacher-editable framing shown above the
 * chat box. Each student's own conversation history is kept client-side
 * (localStorage), same as this app's other unscored practice tools. */
export interface SpreadsheetQaData {
  title?: string;
  instructions?: string;
}

/** Year 8 AI Data Explorer — a student types a topic ("tallest mountains",
 * "populations of countries"), and the AI returns a table of REAL, genuine
 * facts/statistics on that topic sized for a KS3 spreadsheet lesson,
 * deliberately PRESENTED with a few realistic messy-data problems (blanks,
 * inconsistent capitalisation, a duplicate row) for the student to clean
 * up before analysing it — the facts/numbers themselves are always real
 * and accurate, never altered to create the messiness. No per-instance
 * dataset content lives here — every generation is a fresh request/
 * response (aiDataExplorerRoutes.ts), same "shared widget shell, ephemeral
 * student-side content" split as SpreadsheetQaData above. */
export interface AiDataExplorerData {
  title?: string;
  instructions?: string;
}

/** Same "shared widget shell, individual student work" split as
 * OoClassDesignerData above: only the widget-level title/instructions live
 * on the shared block; the actual structure diagram each student builds is
 * their own, kept client-side in localStorage per browser (see
 * ProgramStructureBlock.tsx) rather than on this data. */
export interface ProgramStructureData {
  title?: string;
  instructions?: string;
}

/** Same "shared widget shell, individual student work" split as
 * OoClassDesignerData/ProgramStructureData above: only the widget-level
 * title/instructions live on the shared block; each student's own code and
 * progress through the 5 activities is kept client-side in localStorage per
 * browser (see haskell-workbench/haskellActivities.ts) rather than on this
 * data. */
export interface HaskellWorkbenchData {
  title?: string;
  instructions?: string;
}

