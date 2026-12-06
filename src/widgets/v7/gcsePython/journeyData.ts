/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Milestone, Submission, CompletionsRecord } from './curriculumTypes';

/** One task's state for one student (see buildJourney). */
export interface TaskState { milestoneId: string; itemId: string; title: string; kind: 'lesson' | 'exercise' | 'challenge' | 'exam'; startedAt?: number; doneAt?: number; doneApprox?: boolean; saves?: number; grade?: number; maxMarks?: number; aiPassed?: boolean }

const WEEK = 7 * 86400000;

/** Every task for one student: done/started and when, plus their pace. */
export function buildJourney(milestones: Milestone[], key: string, submissions: Submission[], completion?: CompletionsRecord) {
  const subs = new Map(submissions.filter((s) => s.studentEmail === key).map((s) => [s.itemId, s]));
  const ticked = new Set(completion?.completedIds || []);
  const tickAt = completion?.completedAtById || {};
  const tasks: TaskState[] = [];
  for (const m of milestones) {
    const items = [
      ...(m.exercises || []).map((e) => ({ id: e.id, title: e.title, kind: e.type as TaskState['kind'], max: undefined as number | undefined })),
      ...(m.examQuestions || []).map((q) => ({ id: q.id, title: q.title, kind: 'exam' as const, max: q.maxMarks })),
    ];
    for (const it of items) {
      const s = subs.get(it.id);
      // Done = ticked off, OR code saved for it (what the class progress %
      // and Markbook already count - most students never use the tick
      // boxes), OR for an exam question, marked. An exam question with
      // code but no mark yet is only "started".
      const hasCode = !!(s?.code && String(s.code).trim());
      const marked = typeof s?.grade === 'number';
      const done = ticked.has(it.id) || (it.kind === 'exam' ? marked : hasCode);
      const doneAt = done ? (tickAt[it.id] || s?.completedAt) : undefined;
      tasks.push({
        milestoneId: m.id, itemId: it.id, title: it.title, kind: it.kind,
        startedAt: s ? (s.firstAt || s.completedAt) : undefined,
        doneAt, doneApprox: done && !tickAt[it.id],
        saves: s?.saves, grade: s?.grade, maxMarks: it.max, aiPassed: s?.aiPassed,
      });
    }
  }
  const done = tasks.filter((t) => t.doneAt);
  const times = tasks.flatMap((t) => [t.startedAt, t.doneAt]).filter((x): x is number => !!x);
  const first = times.length ? Math.min(...times) : undefined;
  const last = times.length ? Math.max(...times) : undefined;
  const spanWeeks = first && last ? Math.max(1, (last - first) / WEEK) : 1;
  const recent = done.filter((t) => t.doneAt! > Date.now() - 4 * WEEK).length;
  return {
    tasks, done, first, last,
    perWeek: done.length / spanWeeks,
    recentPerWeek: recent / 4,
    activeDays: new Set(times.map((t) => new Date(t).toDateString())).size,
  };
}
