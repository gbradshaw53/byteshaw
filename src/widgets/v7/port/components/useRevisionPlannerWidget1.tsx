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
import { type RevisionPlannerWidgetProps, getLoggedInUser, revisionFetch } from './RevisionPlannerWidget';

export function useRevisionPlannerWidget1({ block, isTeacherMode, onUpdateBlock, allBlocks = [] }: RevisionPlannerWidgetProps) {
  const data = block.revisionPlannerData || { topics: [] };
  const topics = data.topics || [];

  const [mode, setMode] = useState<'plan' | 'setup'>(isTeacherMode ? 'setup' : 'plan');
  const [calView, setCalView] = useState<'calendar' | 'overview'>('overview');
  const [sessions, setSessions] = useState<RevisionSession[]>([]);
  const [targetGrade, setTargetGrade] = useState<string>('');
  const [confidence, setConfidence] = useState<Record<string, Confidence>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [sessionsPerWeek, setSessionsPerWeek] = useState<number>(3);
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);
  const [aiStrategyNote, setAiStrategyNote] = useState<string | null>(null);
  const [pickerDate, setPickerDate] = useState<string | null>(null);
  const [pickerTopicId, setPickerTopicId] = useState<string>('');
  const [pickerNotes, setPickerNotes] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loggedInUser = getLoggedInUser();
  // ByteShaw: no pupil accounts. The pupil is "this browser": the plan is kept
  // on this computer (localStorage), so every visitor can build and save one.
  const studentKey = loggedInUser || 'this-browser';
  const storageKey = `byteshaw:revision-plan:${block.id}`;

  // Load this student's own plan on mount. Teachers browsing in "setup"
  // mode never need it — no student identity to load against anyway when
  // just configuring topics.
  useEffect(() => {
    if (isTeacherMode || !studentKey) {
      setIsLoading(false);
      return;
    }
    // ByteShaw: the plan is read from this browser's storage (see storageKey).
    try {
      const raw = localStorage.getItem(storageKey);
      const d = raw ? JSON.parse(raw) : null;
      if (d) {
        setSessions(Array.isArray(d?.sessions) ? d.sessions : []);
        setTargetGrade(typeof d?.targetGrade === 'string' ? d.targetGrade : '');
        setConfidence(d?.confidence && typeof d.confidence === 'object' ? d.confidence : {});
      }
    } catch (err) {
      console.warn('[Revision Planner] Failed to load plan:', err);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id, isTeacherMode, studentKey]);

  const saveSessions = async (
    updated: RevisionSession[],
    grade: string = targetGrade,
    conf: Record<string, Confidence> = confidence
  ) => {
    setSessions(updated);
    if (!studentKey) return;
    setIsSaving(true);
    try {
      // ByteShaw: saved in this browser (included in "Download progress" backups).
      localStorage.setItem(storageKey, JSON.stringify({ sessions: updated, targetGrade: grade, confidence: conf, savedAt: new Date().toISOString() }));
    } catch (err) {
      console.warn('[Revision Planner] Failed to save plan:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // The student's own aspiration for this subject — separate from any
  // teacher-set Markbook target, since not every Revision Planner is tied
  // to one Markbook the same way, and a student should be able to set this
  // the moment they open their plan rather than waiting on anyone else.
  const saveTargetGrade = (grade: string) => {
    setTargetGrade(grade);
    saveSessions(sessions, grade);
  };

  // The student's own "how confident am I on this?" self-rating per topic
  // — the thing that actually targets the plan to THEM, not just to
  // whatever the teacher tagged as high/medium/low priority.
  const rateConfidence = (topicId: string, rating: Confidence) => {
    const updated = { ...confidence, [topicId]: rating };
    setConfidence(updated);
    saveSessions(sessions, targetGrade, updated);
  };

  // ---- Teacher setup: topic list ----

  const updateData = (patch: Partial<NonNullable<CurriculumBlock['revisionPlannerData']>>) => {
    onUpdateBlock({ ...block, revisionPlannerData: { ...data, topics, ...patch } });
  };

  const addTopic = () => {
    const newTopic: RevisionTopic = { id: generateId('rt'), title: 'New topic', priority: 'medium' };
    updateData({ topics: [...topics, newTopic] });
  };

  const updateTopic = (id: string, patch: Partial<RevisionTopic>) => {
    updateData({ topics: topics.map((t) => (t.id === id ? { ...t, ...patch } : t)) });
  };

  const deleteTopic = async (id: string) => {
    if (!(await appConfirm('Delete this revision topic? Any sessions students have already scheduled against it will be kept, but shown as an unknown topic.'))) return;
    updateData({ topics: topics.filter((t) => t.id !== id) });
  };

  // One-click, accurately-sourced replacement for manually typing out (or,
  // worse, lumping into a few whole-unit entries) every individual
  // revisable content point — transcribed directly from the official
  // 1CP2 specification document, not reconstructed from memory (see
  // edexcelGcseCsTopics.ts's own doc comment for why that distinction
  // mattered here). Confirms first since it replaces the existing list.
  const loadEdexcelSpec = async () => {
    if (topics.length > 0 && !(await appConfirm(
      `Replace the current ${topics.length} topic${topics.length === 1 ? '' : 's'} with the full Edexcel GCSE Computer Science specification (${EDEXCEL_GCSE_CS_TOPICS.length} topics)? This can't be undone, though any sessions students have already scheduled will be kept (shown as unknown topics).`
    ))) return;
    updateData({
      topics: EDEXCEL_GCSE_CS_TOPICS.map((title) => ({ id: generateId('rt'), title, priority: 'medium' as const })),
      specLabel: data.specLabel || 'Edexcel GCSE CS Spec',
    });
  };

  const moveTopic = (index: number, dir: -1 | 1) => {
    const next = [...topics];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    updateData({ topics: next });
  };

  // Export/import the topic list as JSON, matching the {title, examDate,
  // topics} shape of RevisionPlannerData directly — same round-trip
  // pattern as the GCSE Python widget's own Export/Upload JSON.
  const exportTopicsJson = () => {
    downloadJsonFile(`revision-planner-topics-${block.id}.json`, {
      title: data.title,
      examDate: data.examDate,
      examLabel: data.examLabel,
      specUrl: data.specUrl,
      specLabel: data.specLabel,
      topics,
    });
  };

  const triggerImport = () => {
    setImportError(null);
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (!Array.isArray(parsed?.topics)) {
          setImportError('Malformed JSON: expected a "topics" array.');
          return;
        }
        const cleanTopics: RevisionTopic[] = parsed.topics.map((t: any) => ({
          id: typeof t?.id === 'string' && t.id ? t.id : generateId('rt'),
          title: typeof t?.title === 'string' && t.title ? t.title : 'Untitled topic',
          priority: t?.priority === 'high' || t?.priority === 'low' ? t.priority : 'medium',
          notes: typeof t?.notes === 'string' ? t.notes : undefined,
          linkedBlockId: typeof t?.linkedBlockId === 'string' ? t.linkedBlockId : undefined,
          url: typeof t?.url === 'string' ? t.url : undefined,
        }));
        updateData({
          title: typeof parsed.title === 'string' ? parsed.title : data.title,
          examDate: typeof parsed.examDate === 'string' ? parsed.examDate : data.examDate,
          examLabel: typeof parsed.examLabel === 'string' ? parsed.examLabel : data.examLabel,
          specUrl: typeof parsed.specUrl === 'string' ? parsed.specUrl : data.specUrl,
          specLabel: typeof parsed.specLabel === 'string' ? parsed.specLabel : data.specLabel,
          topics: cleanTopics,
        });
        setImportError(null);
      } catch (err) {
        setImportError('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  // ---- Student calendar ----

  const today = useMemo(() => new Date(), []);
  const examDate = data.examDate || null;

  // A real month-at-a-time calendar (like a wall planner) rather than a
  // flat 8-week scroll with no sense of which month anything is in —
  // defaults to the current month, with Prev/Next to page through the
  // whole plan right up to the exam.
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => ({ year: today.getFullYear(), month: today.getMonth() }));
  const goPrevMonth = () => setViewMonth((v) => (v.month === 0 ? { year: v.year - 1, month: 11 } : { year: v.year, month: v.month - 1 }));
  const goNextMonth = () => setViewMonth((v) => (v.month === 11 ? { year: v.year + 1, month: 0 } : { year: v.year, month: v.month + 1 }));
  const goToday = () => setViewMonth({ year: today.getFullYear(), month: today.getMonth() });

  const monthGrid = useMemo(() => {
    const first = new Date(viewMonth.year, viewMonth.month, 1);
    const start = startOfWeek(first);
    const weeks: { date: Date; inMonth: boolean }[][] = [];
    const cursor = new Date(start);
    for (let w = 0; w < 6; w++) {
      const row: { date: Date; inMonth: boolean }[] = [];
      for (let d = 0; d < 7; d++) {
        row.push({ date: new Date(cursor), inMonth: cursor.getMonth() === viewMonth.month });
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(row);
      // Stop once we've completed the week that spills into next month —
      // but only once this month's days have actually all appeared.
      if (row[6].date.getMonth() !== viewMonth.month && row.some((c) => c.inMonth)) break;
    }
    return weeks;
  }, [viewMonth]);

  const monthLabel = useMemo(() => new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), [viewMonth]);

  const sessionsByDate = useMemo(() => {
    const map: Record<string, RevisionSession[]> = {};
    sessions.forEach((s) => {
      if (!map[s.date]) map[s.date] = [];
      map[s.date].push(s);
    });
    return map;
  }, [sessions]);

  const topicById = useMemo(() => {
    const map: Record<string, RevisionTopic> = {};
    topics.forEach((t) => { map[t.id] = t; });
    return map;
  }, [topics]);

  const openPicker = (dateIso: string) => {
    setPickerDate(dateIso);
    setPickerTopicId(topics[0]?.id || '');
    setPickerNotes('');
  };

  const confirmAddSession = () => {
    if (!pickerDate || !pickerTopicId) return;
    const newSession: RevisionSession = {
      id: generateId('rs'),
      topicId: pickerTopicId,
      date: pickerDate,
      notes: pickerNotes.trim() || undefined,
      completed: false,
    };
    saveSessions([...sessions, newSession]);
    setPickerDate(null);
  };

  const toggleComplete = (sessionId: string) => {
    saveSessions(sessions.map((s) => (s.id === sessionId ? { ...s, completed: !s.completed } : s)));
  };

  const removeSession = (sessionId: string) => {
    saveSessions(sessions.filter((s) => s.id !== sessionId));
  };

  // Unschedule a topic entirely — removes every session against it (a
  // topic normally has just one, but nothing stops a student adding more
  // than one revision date for the same topic). Used by the Overview
  // board's Scheduled/Completed cards, where "this card" represents the
  // topic, not a single date.
  const unscheduleTopic = (topicId: string) => {
    saveSessions(sessions.filter((s) => s.topicId !== topicId));
  };

  // Auto-build: fills in every not-yet-scheduled topic with a session,
  // spread across the time left until the exam — never touches topics the
  // student has already scheduled themselves, so running it again later
  // (e.g. after the teacher extends the plan for a second exam window)
  // just picks up whatever's new.
  const autoBuildPlan = () => {
    const generated = buildAutoPlan(topicsWithNoSession, examDate, today, sessionsPerWeek, confidence);
    if (generated.length === 0) return;
    saveSessions([...sessions, ...generated]);
  };

  // AI Suggest: a smarter alternative to the deterministic auto-build — the
  // AI reads the actual topic titles/notes and sequences them with real
  // judgement (grouping related topics, pacing difficult ones), not just a
  // priority sort. Falls back to the same deterministic spread server-side
  // if there's no API key or the call fails outright.
  const aiSuggestPlan = async () => {
    if (topicsWithNoSession.length === 0 || isAiSuggesting) return;
    setIsAiSuggesting(true);
    setAiStrategyNote(null);
    try {
      const res = await revisionFetch('/api/ai/revision-plan-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topics: topicsWithNoSession.map((t) => ({ id: t.id, title: t.title, priority: t.priority, notes: t.notes, confidence: confidence[t.id] })),
          examDate,
          sessionsPerWeek,
          today: toIsoDate(today),
        }),
      });
      if (!res.ok) throw new Error(`AI suggestion failed (${res.status})`);
      const resData = await res.json();
      const generated: RevisionSession[] = (Array.isArray(resData.sessions) ? resData.sessions : [])
        .filter((s: any) => s && typeof s.topicId === 'string' && typeof s.date === 'string')
        .map((s: any) => ({ id: generateId('rs'), topicId: s.topicId, date: s.date, completed: false }));
      if (generated.length > 0) await saveSessions([...sessions, ...generated]);
      setAiStrategyNote(typeof resData.strategyNote === 'string' ? resData.strategyNote : null);
    } catch (err) {
      console.warn('[Revision Planner] AI suggestion failed:', err);
      setAiStrategyNote('Could not get an AI suggestion right now — try again, or use "Build my plan" instead.');
    } finally {
      setIsAiSuggesting(false);
    }
  };

  const scheduledTopicIds = new Set<string>(sessions.map((s) => s.topicId));
  const completedCount = sessions.filter((s) => s.completed).length;
  const topicsWithNoSession = topics.filter((t) => !scheduledTopicIds.has(t.id));
  const plannedPct = topics.length > 0 ? (scheduledTopicIds.size / topics.length) * 100 : 0;
  const completedPct = sessions.length > 0 ? (completedCount / sessions.length) * 100 : 0;
  const countdown = examDate ? daysUntil(examDate) : null;

  // At-a-glance grouping for the "Overview" board — a genuinely visual
  // plan of the whole revision programme (every topic, colour-coded by
  // priority, sorted into where it stands), rather than only readable one
  // tiny calendar cell at a time.
  return { block, isTeacherMode, onUpdateBlock, allBlocks, data, topics, mode, setMode, calView, setCalView, sessions, setSessions, targetGrade, setTargetGrade, confidence, setConfidence, isLoading, setIsLoading, isSaving, setIsSaving, sessionsPerWeek, setSessionsPerWeek, isAiSuggesting, setIsAiSuggesting, aiStrategyNote, setAiStrategyNote, pickerDate, setPickerDate, pickerTopicId, setPickerTopicId, pickerNotes, setPickerNotes, importError, setImportError, fileInputRef, loggedInUser, studentKey, saveSessions, saveTargetGrade, rateConfidence, updateData, addTopic, updateTopic, deleteTopic, loadEdexcelSpec, moveTopic, exportTopicsJson, triggerImport, handleImportFile, today, examDate, viewMonth, setViewMonth, goPrevMonth, goNextMonth, goToday, monthGrid, monthLabel, sessionsByDate, topicById, openPicker, confirmAddSession, toggleComplete, removeSession, unscheduleTopic, autoBuildPlan, aiSuggestPlan, scheduledTopicIds, completedCount, topicsWithNoSession, plannedPct, completedPct, countdown };
}

export type RevisionPlannerWidget1State = ReturnType<typeof useRevisionPlannerWidget1>;
