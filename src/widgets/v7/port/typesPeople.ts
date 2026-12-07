// Split out of types.ts (copied from CompshawV7) to keep files under 500 lines.
import type { CurriculumBlock, SectionConfig } from './types';

export interface CurriculumPages {
  [key: string]: CurriculumBlock[];
}

export interface AdminUser {
  username: string;
  password?: string;
  createdAt?: string;
  assignedYearGroupIds?: string[];
  /** Classes (from the `classes` collection) this teacher's roster view defaults to — same "default, not a restriction" semantics as assignedYearGroupIds. */
  assignedClassIds?: string[];
}

/** One "Challenges to learning" row from an Individual Learning Plan —
 * the ILP document's own unit of structure, a named difficulty paired
 * with its own numbered list of strategies, repeated per challenge. */
export interface SenChallengeStrategy {
  challenge: string;
  strategies: string[];
}

export interface SenProfile {
  typeOfSupport?: string;
  supportCategory?: string;
  lsTeacher?: string;
  amountOfSupport?: string;
  supportBegan?: string;
  startDate?: string;
  reviewDate?: string;
  accessArrangements?: string[];
  strengths?: string;
  /** MidYIS cognitive-ability sub-scores, distinct from the whole-student
   * baseScore/baseScoreType fields below (which hold just the overall
   * Score for use in target-setting/the AI Prognosis tool) — this keeps
   * the full breakdown as shown on the ILP itself. */
  midyis?: { band?: string; maths?: number; nvr?: number; skills?: number; vocab?: number; score?: number };
  challenges?: SenChallengeStrategy[];
  additionalNotes?: string;
}

export interface MidyisScores {
  band?: string;
  score?: number;
  maths?: number;
  nvr?: number;
  skills?: number;
  vocab?: number;
}

export interface Student {
  id: string;
  name: string;
  classId: string;
  schoolId: string;
  username: string;
  password?: string;
  /** The student's real school/Microsoft email — separate from the synthetic
   * student_{schoolId}_{username}@robocode.internal address their Firebase
   * Auth account is actually registered under. Only used to match a
   * "Sign in with Microsoft" identity back to this student; never used as
   * the Auth login email itself. */
  email?: string;
  xp?: number;
  yearGroupId?: string;
  /** Synced from the student's own device (see useStudentXp.ts) — completed-block/claimed-badge ids, keyed by CurriculumBlock.id / badge id. Only present once that student has actually used the site since this sync was added; older/inactive accounts won't have it yet. */
  completedBlockIds?: Record<string, boolean>;
  claimedBadgeIds?: Record<string, boolean>;
  /** Markbook fields — plain (not encrypted like name), editable from the Markbook grid. senNotes is sensitive special-category data (SEN accommodation details); stored as a plain string like every other non-name field today. */
  house?: string;
  eal?: boolean;
  sen?: boolean;
  senNotes?: string;
  /** Structured Individual Learning Plan detail — distinct from the free-text
   * senNotes above, which stays for a class teacher's own quick ad-hoc
   * accommodation notes. This mirrors the school's own ILP document
   * structure (LS/Learning Skills department), so it can be imported
   * directly from that source and displayed the same shape a teacher
   * already recognises, rather than flattened into prose. */
  senProfile?: SenProfile;
  /** Pupil Premium funding flag — a standard UK school metric, tracked the same way as EAL/SEN. */
  pupilPremium?: boolean;
  /** Seating Plan preference a teacher can factor in when placing this student (e.g. SEN/vision/hearing needs, or behaviour management). */
  seatingPreference?: 'front' | 'middle' | 'back' | 'edge' | 'no-distraction';
  /** Baseline cognitive-ability test score (e.g. MidYIS, CAT4) — a whole-student attribute, not tied to any one class, used as context for target-setting and the AI Prognosis tool. Deliberately just stored, never used to auto-calculate a "real" target grade — schools' own baseline-to-target conversion charts are proprietary/exam-board-specific and this app has no way to reproduce them accurately. */
  baseScore?: number;
  baseScoreType?: string;
  /** Percentage score from the student's most recent previous exam/year (0-100) — a whole-student attribute like baseScore, shown alongside it in the Markbook grid as extra prior-attainment context for target-setting. Deliberately just a plain percentage, not tied to any particular subject/exam board. */
  previousExamPercent?: number;
  /** CEM (Centre for Evaluation and Monitoring, e.g. Yellis) subject-related predicted or baseline grade for GCSE pupils (Year 10/11 - Lower 5th and Upper 5th). */
  cemGrade?: string;
  /** Full MidYIS breakdown scores — Maths, Non-Verbal Reasoning (NVR), Overall Score, Skills, and Vocabulary (Vocab). */
  midyisScores?: MidyisScores;
  /** An individually-uploaded pupil photo (e.g. for the Seating Plan / Student Profile) — served via /api/media/, same unauthenticated-GET model every other uploaded image in this app already uses. */
  photoUrl?: string;
  /** When this student last signed in — stamped server-side on every login
   * (see /api/auth/record-login) onto their mirrored users/{uid} doc, then
   * merged back onto this Student for display. Absent for an account that's
   * never signed in since this field was added. */
  lastLoginAt?: string;
  /** When this student's device last confirmed it's actually open right
   * now — stamped every ~90s while their tab is visible (see
   * useLiveHeartbeat.ts and POST /api/auth/heartbeat), NOT just at sign-in
   * like lastLoginAt. A session left open for hours still shows a recent
   * lastLoginAt; this is what tells "Live Now" filtering apart from that —
   * treat anything more than a couple of minutes old as no longer live. */
  lastActiveAt?: string;
  /** A rolling snapshot of the last few curriculum areas this student has
   * navigated to, most-recently-visited first — synced from their own
   * device's activity timeline (see timelineUtils.ts) the same debounced
   * way XP/completions are, so a teacher/admin can see roughly what
   * they've been looking at without needing device access. Absent if
   * they've never navigated anywhere since this field was added, or their
   * device hasn't synced yet this session. */
  recentAreas?: { areaTitle: string; subSection?: string; timestamp: number }[];
  /** A quick summary (not the full diagram — that stays in the student's own
   * browser localStorage) of each OO Class Designer widget this student has
   * clicked "Save" on, keyed by CurriculumBlock.id — lets a teacher's
   * Student Profile panel in Markbook show "this has been worked on" even
   * though the teacher's own browser has no access to the student's
   * localStorage. Synced from OoClassDesignerBlock.tsx's own Save button. */
  ooClassDesigns?: Record<string, { title?: string; classCount: number; relationshipCount: number; savedAt: string }>;
  /** Same idea as ooClassDesigns above, for the Program Structure Diagram
   * widget — synced from ProgramStructureBlock.tsx's own Save button. */
  programStructures?: Record<string, { title?: string; nodeCount: number; savedAt: string }>;
  /** Same idea as ooClassDesigns/programStructures above, for the Haskell
   * Workbench widget — synced whenever a student passes an activity's
   * checks (see haskellActivities.ts's syncWorkbenchSummaryToServer). */
  haskellWorkbenches?: Record<string, { title?: string; completedCount: number; totalActivities: number; savedAt: string }>;
}

// A school-defined enrollment grouping (independent of the curriculum
// navigation "categories" in SectionConfig above). Each group can be
// linked to a subset of curriculum categories to control which content
// students enrolled in it can see.
export interface StudentYearGroup {
  id: string;
  title: string;
  categoryMode: 'all' | 'selected';
  categoryIds?: string[]; // SectionConfig ids this group's students can view, when categoryMode === 'selected'
  /** The SectionConfig id a student enrolled in this group should land on
   * when they first load the app. Left unset/blank: falls back to whatever
   * Section's title contains "Department" (the school's convention for a
   * shared department home page), and if none exists, to the existing
   * categoryIds/first-visible-section behaviour — see useStudentXp.ts. */
  defaultSectionId?: string;
}

export interface Class {
  id: string;
  name: string;
  schoolId: string;
}

export interface NotebookCell {
  id: string;
  type: 'code' | 'markdown';
  content: string;
  output?: string;
  executionCount?: number | null;
}

export interface NotebookData {
  title?: string;
  cells: NotebookCell[];
}
