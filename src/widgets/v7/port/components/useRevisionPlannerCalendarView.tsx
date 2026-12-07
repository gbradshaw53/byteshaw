// Split out of RevisionPlannerCalendarView.tsx (copied from CompshawV7) to keep files under 500 lines.
import React, { useState } from 'react';
import {
  Plus, Trash2, CalendarClock, CheckCircle2, Circle, X, Link2,
  Sparkles, Trophy, Target, PartyPopper, Wand2,
  ExternalLink, LayoutGrid, CalendarDays, Flame, ChevronLeft, ChevronRight, ChevronDown, Loader2,
  Printer, ListChecks,
} from 'lucide-react';
import { RevisionPlannerData, RevisionSession, RevisionTopic } from '../types';
import { PRIORITY_STYLES, ProgressBar, openTopicLink, toIsoDate, Confidence, CONFIDENCE_STYLES, EDEXCEL_SECTION_TITLES, EDEXCEL_TOPIC_AREA_META } from './revisionPlannerHelpers';
import { type RevisionPlannerCalendarViewProps } from './revisionPlannerCalendarViewParts';

export function useRevisionPlannerCalendarView({
  data,
  topics,
  isTeacherMode,
  studentKey,
  isSaving,
  countdown,
  allDone,
  scheduledTopicIds,
  plannedPct,
  completedCount,
  completedPct,
  sessions,
  targetGrade,
  saveTargetGrade,
  confidence,
  rateConfidence,
  redCount,
  areaBreakdown,
  isLoading,
  topicsWithNoSession,
  sessionsPerWeek,
  setSessionsPerWeek,
  autoBuildPlan,
  aiSuggestPlan,
  isAiSuggesting,
  aiStrategyNote,
  calView,
  setCalView,
  topicGroups,
  openPicker,
  unscheduleTopic,
  today,
  monthGrid,
  monthLabel,
  goPrevMonth,
  goNextMonth,
  goToday,
  sessionsByDate,
  examDate,
  topicById,
  toggleComplete,
  removeSession,
  pickerDate,
  setPickerDate,
  pickerTopicId,
  setPickerTopicId,
  pickerNotes,
  setPickerNotes,
  confirmAddSession,
  setMode,
}: RevisionPlannerCalendarViewProps) {
  // Which "column-section" combos are expanded in the Overview board —
  // keyed "notScheduled:4.3" etc. so expanding a section in one column
  // doesn't affect the same section in another. Default collapsed — the
  // header itself now shows the real section name, icon and confidence
  // dots, so collapsed no longer means "no information", just "compact".
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const toggleSection = (key: string) => setOpenSections((prev) => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });
  // Rebuilt fresh every render (not memoized) since it only backs the
  // Expand/Collapse all buttons' onClick, never read during render itself.
  const allSectionKeysRef = React.useRef<string[]>([]);
  allSectionKeysRef.current = [];

  // Printable tick sheet — a physical, offline checklist for whichever
  // subset of topics the student picks (e.g. just the ones they're not
  // confident on), since "open the app and look at it" isn't how everyone
  // actually revises.
  const [tickSheetOpen, setTickSheetOpen] = useState(false);
  const [tickSheetFilter, setTickSheetFilter] = useState<'all' | 'red' | 'unrated' | 'unscheduled'>('all');
  const tickSheetTopics = topics.filter((t) => {
    if (tickSheetFilter === 'red') return confidence[t.id] === 'red';
    if (tickSheetFilter === 'unrated') return !confidence[t.id];
    if (tickSheetFilter === 'unscheduled') return !scheduledTopicIds.has(t.id);
    return true;
  });
  const printTickSheet = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    const rows = tickSheetTopics.map((t) => `
      <div style="display:flex; align-items:flex-start; gap:10px; padding:7px 0; border-bottom:1px solid #e2e8f0;">
        <div style="width:16px; height:16px; border:2px solid #334155; border-radius:4px; flex-shrink:0; margin-top:2px;"></div>
        <div style="font-size:13px; color:#1e293b;">${t.title.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c] as string))}</div>
      </div>`).join('');
    win.document.write(`<!doctype html><html><head><title>${data.title || 'Revision Planner'} — Tick sheet</title>
      <meta charset="utf-8">
      <style>body{font-family:Arial,Helvetica,sans-serif; margin:32px;} h1{font-size:18px; margin:0 0 2px;} p{font-size:12px; color:#64748b; margin:0 0 20px;}</style>
      </head><body>
      <h1>${data.title || 'Revision Planner'} — Tick sheet</h1>
      <p>${tickSheetTopics.length} topic${tickSheetTopics.length === 1 ? '' : 's'}${tickSheetFilter !== 'all' ? ` (${tickSheetFilter === 'red' ? 'not confident' : tickSheetFilter === 'unrated' ? 'not yet rated' : 'not scheduled'})` : ''} — printed ${new Date().toLocaleDateString('en-GB')}</p>
      ${rows}
      </body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };
  const expandAll = () => setOpenSections(new Set(allSectionKeysRef.current));
  const collapseAll = () => setOpenSections(new Set());

  return { data, topics, isTeacherMode, studentKey, isSaving, countdown, allDone, scheduledTopicIds, plannedPct, completedCount, completedPct, sessions, targetGrade, saveTargetGrade, confidence, rateConfidence, redCount, areaBreakdown, isLoading, topicsWithNoSession, sessionsPerWeek, setSessionsPerWeek, autoBuildPlan, aiSuggestPlan, isAiSuggesting, aiStrategyNote, calView, setCalView, topicGroups, openPicker, unscheduleTopic, today, monthGrid, monthLabel, goPrevMonth, goNextMonth, goToday, sessionsByDate, examDate, topicById, toggleComplete, removeSession, pickerDate, setPickerDate, pickerTopicId, setPickerTopicId, pickerNotes, setPickerNotes, confirmAddSession, setMode, openSections, setOpenSections, toggleSection, allSectionKeysRef, tickSheetOpen, setTickSheetOpen, tickSheetFilter, setTickSheetFilter, tickSheetTopics, printTickSheet, expandAll, collapseAll };
}

export type RevisionPlannerCalendarViewState = ReturnType<typeof useRevisionPlannerCalendarView>;
