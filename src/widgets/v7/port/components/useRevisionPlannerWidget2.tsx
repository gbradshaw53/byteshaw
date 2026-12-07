// Split out of RevisionPlannerWidget.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CurriculumBlock, RevisionTopic, RevisionSession } from '../types';
import { getFreshIdToken } from '../utils/firebaseClient';
import { downloadJsonFile } from '../utils/curriculumExport';
import { generateId, toIsoDate, startOfWeek, daysUntil, buildAutoPlan, Confidence, CONFIDENCE_RANK, topLevelKeyOf } from './revisionPlannerHelpers';
import { RevisionPlannerSetupView } from './RevisionPlannerSetupView';
import { RevisionPlannerCalendarView } from './RevisionPlannerCalendarView';
import { appConfirm } from '../utils/appDialog';
import { EDEXCEL_GCSE_CS_TOPICS } from '../data/edexcelGcseCsTopics';
import type { RevisionPlannerWidget1State } from './useRevisionPlannerWidget1';


export function useRevisionPlannerWidget2(prev: RevisionPlannerWidget1State) {
  const { topics, mode, sessions, confidence, scheduledTopicIds, completedCount } = prev;
  const topicGroups = useMemo(() => {
    const notScheduled: RevisionTopic[] = [];
    const scheduled: RevisionTopic[] = [];
    const completed: RevisionTopic[] = [];
    topics.forEach((t) => {
      const own = sessions.filter((s) => s.topicId === t.id);
      if (own.length === 0) notScheduled.push(t);
      else if (own.every((s) => s.completed)) completed.push(t);
      else scheduled.push(t);
    });
    // Weakest-first within each column — the whole point of rating
    // confidence is that a student sees what needs work before anything
    // else, not buried wherever it happened to sit in the teacher's list.
    const byWeakness = (a: RevisionTopic, b: RevisionTopic) =>
      CONFIDENCE_RANK[confidence[a.id] || 'unrated'] - CONFIDENCE_RANK[confidence[b.id] || 'unrated'];
    return {
      notScheduled: [...notScheduled].sort(byWeakness),
      scheduled: [...scheduled].sort(byWeakness),
      completed: [...completed].sort(byWeakness),
    };
  }, [topics, sessions, confidence]);
  const allDone = topics.length > 0 && completedCount === topics.length && scheduledTopicIds.size === topics.length;
  const redCount = topics.filter((t) => confidence[t.id] === 'red').length;

  // Confidence breakdown per top-level topic area, for the stats chart —
  // only meaningful (and only rendered) when topics carry the spec's own
  // numeric codes, e.g. loaded from "Load Edexcel GCSE CS Spec".
  const areaBreakdown = useMemo(() => {
    const byArea: Record<string, { red: number; amber: number; green: number; unrated: number; total: number }> = {};
    topics.forEach((t) => {
      const area = topLevelKeyOf(t.title);
      if (!area) return;
      if (!byArea[area]) byArea[area] = { red: 0, amber: 0, green: 0, unrated: 0, total: 0 };
      const c = confidence[t.id];
      if (c === 'red') byArea[area].red++;
      else if (c === 'amber') byArea[area].amber++;
      else if (c === 'green') byArea[area].green++;
      else byArea[area].unrated++;
      byArea[area].total++;
    });
    return byArea;
  }, [topics, confidence]);

  // ---- Render: Teacher setup mode ----

  return { ...prev, topicGroups, allDone, redCount, areaBreakdown };
}

export type RevisionPlannerWidgetState = ReturnType<typeof useRevisionPlannerWidget2>;
