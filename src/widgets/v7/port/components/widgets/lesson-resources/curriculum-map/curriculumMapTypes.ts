/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Data model for the Curriculum Map widget — an animated, poster-style map of a
// subject's journey across year groups (chevron "road" segments per year, a
// pulsing year badge, checkable topic checklists, a "Further Study / Career
// Paths / Skills / Interest" hero panel, and an AO1/AO2/AO3 strip).
//
// Teacher-authored structure (this whole type) is persisted via onUpdateBlock
// like every other widget's *Data field. Per-student checklist tick progress is
// NOT part of this type — it's kept client-side in localStorage per logged-in
// user, matching the convention used by GCSE Python / Robot Game.

export interface CurriculumMapChecklistGroup {
  id: string;
  title: string;
  color: 'blue' | 'gold';
  items: string[];
}

export interface CurriculumMapYear {
  id: string;
  num: string; // e.g. "7", "12/13"
  tag?: string; // short caption shown beside the year badge, e.g. "Trial Exams"
  reverse?: boolean; // reverse the chevron row's direction
  mascot?: boolean; // show the illustrated mascot at the end of this year's row
  connectorAssessment?: string; // assessment-style tag shown above this year's block, e.g. "Assessment"
  upper: CurriculumMapChecklistGroup[]; // plain rounded boxes above the chevron row
  chevron: CurriculumMapChecklistGroup[]; // chevron road segments either side of the year badge
  badgeIndex: number; // how many chevron segments render before the pulsing year badge slot (0..chevron.length)
  leftNotes?: string[];
  rightNotes?: string[];
  noteAfter?: string;
}

export interface CurriculumMapAoObjective {
  label: string; // "AO1"
  title: string; // "Key Concepts"
  desc: string;
}

export interface CurriculumMapData {
  heading: string; // banner title, e.g. "CS CURRICULUM MAP"
  issues: string[]; // "Issues & Impacts" checklist
  review: string[]; // "Review" checklist
  furtherStudy: string[];
  careerPaths: string[];
  skills: string[];
  interestNote: string;
  aoObjectives: CurriculumMapAoObjective[]; // typically 3 (AO1/AO2/AO3)
  years: CurriculumMapYear[]; // rendered top-to-bottom in array order
  customPositions?: Record<string, { x: number; y: number }>;
}
