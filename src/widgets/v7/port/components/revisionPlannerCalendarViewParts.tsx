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


export interface RevisionPlannerCalendarViewProps {
  data: RevisionPlannerData;
  topics: RevisionTopic[];
  isTeacherMode: boolean;
  studentKey: string;
  isSaving: boolean;
  countdown: number | null;
  allDone: boolean;
  scheduledTopicIds: Set<string>;
  plannedPct: number;
  completedCount: number;
  completedPct: number;
  sessions: RevisionSession[];
  targetGrade: string;
  saveTargetGrade: (grade: string) => void;
  confidence: Record<string, Confidence>;
  rateConfidence: (topicId: string, rating: Confidence) => void;
  redCount: number;
  areaBreakdown: Record<string, { red: number; amber: number; green: number; unrated: number; total: number }>;
  isLoading: boolean;
  topicsWithNoSession: RevisionTopic[];
  sessionsPerWeek: number;
  setSessionsPerWeek: (n: number) => void;
  autoBuildPlan: () => void;
  aiSuggestPlan: () => void;
  isAiSuggesting: boolean;
  aiStrategyNote: string | null;
  calView: 'calendar' | 'overview';
  setCalView: (view: 'calendar' | 'overview') => void;
  topicGroups: { notScheduled: RevisionTopic[]; scheduled: RevisionTopic[]; completed: RevisionTopic[] };
  openPicker: (dateIso: string) => void;
  unscheduleTopic: (topicId: string) => void;
  today: Date;
  monthGrid: { date: Date; inMonth: boolean }[][];
  monthLabel: string;
  goPrevMonth: () => void;
  goNextMonth: () => void;
  goToday: () => void;
  sessionsByDate: Record<string, RevisionSession[]>;
  examDate: string | null;
  topicById: Record<string, RevisionTopic>;
  toggleComplete: (sessionId: string) => void;
  removeSession: (sessionId: string) => void;
  pickerDate: string | null;
  setPickerDate: (date: string | null) => void;
  pickerTopicId: string;
  setPickerTopicId: (id: string) => void;
  pickerNotes: string;
  setPickerNotes: (notes: string) => void;
  confirmAddSession: () => void;
  setMode: (mode: 'plan' | 'setup') => void;
}

// A spec-style topic title like "4.3.4 Searching algorithms" groups under
// "4.3" — collapsible, so a full exam-board template (dozens of topics)
// doesn't dump every single one as a full card on one page. Topics with no
// numeric prefix (a teacher's own short custom list) fall into a single
// "" bucket, which renders flat with no header at all — unchanged from
// before for that simpler, more common case.
export function sectionKeyOf(title: string): string {
  const m = title.match(/^(\d+\.\d+)/);
  return m ? m[1] : '';
}

/** Student (or teacher-preview) "plan" mode of the Revision Planner: the hero header, overview board, calendar grid, and session list. */
