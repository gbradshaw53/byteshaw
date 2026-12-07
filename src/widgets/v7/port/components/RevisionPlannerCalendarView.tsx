import React, { useState } from 'react';
import {
  Plus, Trash2, CalendarClock, CheckCircle2, Circle, X, Link2,
  Sparkles, Trophy, Target, PartyPopper, Wand2,
  ExternalLink, LayoutGrid, CalendarDays, Flame, ChevronLeft, ChevronRight, ChevronDown, Loader2,
  Printer, ListChecks,
} from 'lucide-react';
import { RevisionPlannerData, RevisionSession, RevisionTopic } from '../types';
import { PRIORITY_STYLES, ProgressBar, openTopicLink, toIsoDate, Confidence, CONFIDENCE_STYLES, EDEXCEL_SECTION_TITLES, EDEXCEL_TOPIC_AREA_META } from './revisionPlannerHelpers';
import { useRevisionPlannerCalendarView } from './useRevisionPlannerCalendarView';
import { type RevisionPlannerCalendarViewProps } from './revisionPlannerCalendarViewParts';
import { RevisionPlannerCalendarViewPartA } from './RevisionPlannerCalendarViewPartA';

export function RevisionPlannerCalendarView({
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
  const s = useRevisionPlannerCalendarView({ data, topics, isTeacherMode, studentKey, isSaving, countdown, allDone, scheduledTopicIds, plannedPct, completedCount, completedPct, sessions, targetGrade, saveTargetGrade, confidence, rateConfidence, redCount, areaBreakdown, isLoading, topicsWithNoSession, sessionsPerWeek, setSessionsPerWeek, autoBuildPlan, aiSuggestPlan, isAiSuggesting, aiStrategyNote, calView, setCalView, topicGroups, openPicker, unscheduleTopic, today, monthGrid, monthLabel, goPrevMonth, goNextMonth, goToday, sessionsByDate, examDate, topicById, toggleComplete, removeSession, pickerDate, setPickerDate, pickerTopicId, setPickerTopicId, pickerNotes, setPickerNotes, confirmAddSession, setMode });
  const { tickSheetOpen, setTickSheetOpen, tickSheetFilter, setTickSheetFilter, tickSheetTopics, printTickSheet } = s;
  return (
    // See the matching comment in the teacher-setup view — same fix,
    // needed here too since the calendar/overview view has its own set
    // of clickable chips and cards students interact with.
    <div className="space-y-4" draggable={false} onDragStart={(e) => e.stopPropagation()}>
      {/* Hero header */}
      <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-fuchsia-600 via-purple-600 to-indigo-600 p-5 text-white shadow-lg relative">
        <Sparkles className="w-24 h-24 absolute -right-4 -top-4 text-white/10 rotate-12" />
        <div className="flex flex-wrap items-start justify-between gap-4 relative">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shrink-0">
              {allDone ? <PartyPopper className="w-6 h-6" /> : <Target className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="text-base font-black">{data.title || 'Revision Planner'}</h3>
              <p className="text-[11px] text-white/80">
                {topics.length} topic{topics.length === 1 ? '' : 's'} to revise{isSaving ? ' · saving…' : ''}
              </p>
            </div>
          </div>
          {countdown !== null && (
            <div className="text-right">
              <div className="text-2xl font-black leading-none">{countdown >= 0 ? countdown : 0}</div>
              <div className="text-[10px] font-bold text-white/80 uppercase tracking-wide">{countdown >= 0 ? `days to ${(data.examLabel || 'exam').toLowerCase()}` : `${data.examLabel || 'exam'} has passed`}</div>
            </div>
          )}
          {isTeacherMode && (
            <button
              onClick={() => setMode('setup')}
              className="px-3 py-1.5 bg-white text-fuchsia-700 rounded-lg text-[11px] font-black hover:bg-white/90 cursor-pointer transition-colors"
            >
              Edit topics
            </button>
          )}
        </div>

        {/* My target grade — the student's own aspiration for this subject,
            set and changeable at any time, shown alongside their real
            progress so both sit in the same place. */}
        {studentKey && (
          <div className="flex items-center gap-2 mt-4 bg-white/10 backdrop-blur rounded-xl px-3 py-2 w-fit relative">
            <Target className="w-4 h-4 text-white/80 shrink-0" />
            <label htmlFor="revision-target-grade" className="text-[11px] font-bold text-white/80 uppercase tracking-wide">My target grade</label>
            <select
              id="revision-target-grade"
              value={targetGrade}
              onChange={(e) => saveTargetGrade(e.target.value)}
              className="border-0 bg-white/90 text-slate-800 rounded-lg px-2 py-1 text-xs font-black cursor-pointer"
            >
              <option value="">Not set</option>
              {['9', '8', '7', '6', '5', '4', '3', '2', '1'].map((g) => (
                <option key={g} value={g}>Grade {g}</option>
              ))}
            </select>
          </div>
        )}

        {redCount > 0 && (
          <div className="flex items-center gap-2 mt-3 bg-red-500/20 border border-red-300/40 rounded-xl px-3 py-2 w-fit relative">
            <Flame className="w-4 h-4 text-white shrink-0" />
            <span className="text-[11px] font-black text-white">
              {redCount} topic{redCount === 1 ? '' : 's'} you've said you're not confident on yet — these are scheduled first below.
            </span>
          </div>
        )}

        {topics.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mt-4 relative">
            <div>
              <div className="flex justify-between text-[10px] font-bold text-white/80 uppercase mb-1">
                <span>Topics planned</span><span>{scheduledTopicIds.size}/{topics.length}</span>
              </div>
              <ProgressBar pct={plannedPct} gradient="from-white to-white" />
            </div>
            <div>
              <div className="flex justify-between text-[10px] font-bold text-white/80 uppercase mb-1">
                <span>Sessions done</span><span>{completedCount}/{sessions.length || 0}</span>
              </div>
              <ProgressBar pct={completedPct} gradient="from-white to-white" />
            </div>
          </div>
        )}

        {data.specUrl && (
          <a
            href={data.specUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 backdrop-blur rounded-lg text-[11px] font-bold cursor-pointer transition-colors relative"
          >
            <ExternalLink className="w-3.5 h-3.5" /> {data.specLabel || 'Exam specification'}
          </a>
        )}
      </div>

      {/* Confidence-by-area stats chart — only meaningful (and only shown)
          when topics carry the spec's own numeric codes, e.g. loaded from
          "Load Edexcel GCSE CS Spec". A stacked bar per topic area, status
          colours (never colour alone — each bar is also directly labelled
          with its counts, and a legend names every colour used). */}
      {studentKey && Object.keys(areaBreakdown).length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wide">Confidence by topic area</h4>
            <div className="flex items-center gap-2.5 text-[9px] font-bold text-slate-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" />Not confident</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" />Getting there</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />Confident</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700" />Not rated</span>
            </div>
          </div>
          <div className="space-y-2">
            {Object.entries(areaBreakdown).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([area, b]) => {
              const meta = EDEXCEL_TOPIC_AREA_META[area];
              const AreaIcon = meta?.icon;
              const pct = (n: number) => (b.total > 0 ? (n / b.total) * 100 : 0);
              return (
                <div key={area} className="flex items-center gap-2.5">
                  <div className="w-32 shrink-0 flex items-center gap-1.5">
                    {AreaIcon && (
                      <div className={`w-5 h-5 rounded-md bg-gradient-to-br ${meta.gradient} flex items-center justify-center text-white shrink-0`}>
                        <AreaIcon className="w-3 h-3" />
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 truncate">{meta ? meta.name : area}</span>
                  </div>
                  <div className="flex-1 h-3.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                    {b.red > 0 && <div className="h-full bg-red-500 border-r-2 border-white dark:border-slate-900" style={{ width: `${pct(b.red)}%` }} title={`${b.red} not confident`} />}
                    {b.amber > 0 && <div className="h-full bg-amber-500 border-r-2 border-white dark:border-slate-900" style={{ width: `${pct(b.amber)}%` }} title={`${b.amber} getting there`} />}
                    {b.green > 0 && <div className="h-full bg-emerald-500 border-r-2 border-white dark:border-slate-900" style={{ width: `${pct(b.green)}%` }} title={`${b.green} confident`} />}
                    {b.unrated > 0 && <div className="h-full bg-slate-300 dark:bg-slate-700" style={{ width: `${pct(b.unrated)}%` }} title={`${b.unrated} not yet rated`} />}
                  </div>
                  <span className="w-16 shrink-0 text-right text-[10px] font-black text-slate-400">{b.total - b.unrated}/{b.total} rated</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* First-time explainer — the Overview board and calendar aren't
          self-explanatory the first time anyone opens this, so spell out
          the actual steps once rather than leaving it to be discovered. */}
      {studentKey && topics.length > 0 && (
        <details className="group rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/30 px-3 py-2">
          <summary className="text-[11px] font-black text-indigo-700 dark:text-indigo-300 cursor-pointer select-none">
            How this works
          </summary>
          <ol className="mt-2 space-y-1 text-[11px] text-indigo-700 dark:text-indigo-300 list-decimal list-inside">
            <li>Pick a target grade above, if you want one.</li>
            <li>Schedule each topic onto a date — click "+ Schedule this" on a card below, or the + on a calendar day.</li>
            <li>Or let the planner do it for you: "Build my plan" or "AI Suggest" below spread every unscheduled topic across the time you've got left.</li>
            <li>Tick a session off once you've actually revised it — that's what counts as "Sessions done" above.</li>
            <li>The link icon on a topic jumps you to a helpful resource or lesson for it, where one's been added.</li>
          </ol>
        </details>
      )}

      {allDone && (
        <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-900 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs font-bold">
          <Trophy className="w-4 h-4" /> Every topic planned and completed — brilliant work!
        </div>
      )}

      {!studentKey && !isTeacherMode && (
        <p className="text-xs text-amber-600 dark:text-amber-400 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl">Log in as a student to build and save your own revision plan.</p>
      )}

      <RevisionPlannerCalendarViewPartA s={s} />
      {tickSheetOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setTickSheetOpen(false)}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 w-96 max-w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <ListChecks className="w-4 h-4 text-fuchsia-500" /> Print a tick sheet
              </h4>
              <button onClick={() => setTickSheetOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mb-3">Pick which topics to include — opens a printable checklist in a new tab.</p>
            <div className="space-y-1.5 mb-4">
              {([
                { key: 'all', label: `All topics (${topics.length})` },
                { key: 'red', label: `Not confident (${topics.filter((t) => confidence[t.id] === 'red').length})` },
                { key: 'unrated', label: `Not yet rated (${topics.filter((t) => !confidence[t.id]).length})` },
                { key: 'unscheduled', label: `Not scheduled yet (${topicsWithNoSession.length})` },
              ] as const).map((opt) => (
                <label key={opt.key} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <input
                    type="radio"
                    name="tickSheetFilter"
                    checked={tickSheetFilter === opt.key}
                    onChange={() => setTickSheetFilter(opt.key)}
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{opt.label}</span>
                </label>
              ))}
            </div>
            <button
              onClick={() => { printTickSheet(); setTickSheetOpen(false); }}
              disabled={tickSheetTopics.length === 0}
              className="w-full flex items-center justify-center gap-1.5 py-2 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 disabled:opacity-50 text-white rounded-lg text-xs font-black cursor-pointer transition-all"
            >
              <Printer className="w-3.5 h-3.5" /> Print {tickSheetTopics.length} topic{tickSheetTopics.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      )}

      {/* Add-session picker */}
      {pickerDate && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setPickerDate(null)}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 w-80 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-fuchsia-500" /> Plan for {pickerDate}
              </h4>
              <button onClick={() => setPickerDate(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              value={pickerTopicId}
              onChange={(e) => setPickerTopicId(e.target.value)}
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg px-2.5 py-2 text-xs font-bold mb-2"
            >
              {topics.map((t) => (
                <option key={t.id} value={t.id}>{t.title} ({PRIORITY_STYLES[t.priority].label})</option>
              ))}
            </select>
            <input
              type="text"
              value={pickerNotes}
              onChange={(e) => setPickerNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg px-2.5 py-2 text-xs mb-3"
            />
            <button
              onClick={confirmAddSession}
              disabled={!pickerTopicId}
              className="w-full py-2 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 disabled:opacity-50 text-white rounded-lg text-xs font-black cursor-pointer transition-all"
            >
              Add to my plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
