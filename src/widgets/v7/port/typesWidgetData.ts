/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of types.ts (which was over the project's 500-line convention)
// purely to keep that file a manageable size — these are the per-widget-
// type `*Data` shapes (and their nested item types) that hang off
// CurriculumBlock's optional fields, with no dependency on anything else
// in types.ts. Same pattern already used for typesAssessment.ts and
// typesPowerPoint.ts, both re-exported from types.ts the same way.
//
// This file itself grew past 500 lines, so it's split again into
// src/widgetData/ (contentWidgetData.ts for authoring widgets like
// CardDeck/SchemeOfWork/WeeklyPlanner, toolWidgetData.ts for classroom
// tools like Whiteboard/MindMap/NamePicker) and just re-exports both here
// so every existing `from '../typesWidgetData'` import keeps working.

export * from './widgetData/contentWidgetData';
export * from './widgetData/toolWidgetData';
