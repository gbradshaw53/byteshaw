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
import type { RevisionPlannerCalendarViewState } from './useRevisionPlannerCalendarView';
import { sectionKeyOf } from './revisionPlannerCalendarViewParts';

export function RevisionPlannerCalendarViewPartA({ s }: { s: RevisionPlannerCalendarViewState }) {
  const { topics, studentKey, sessions, confidence, rateConfidence, isLoading, topicsWithNoSession, sessionsPerWeek, setSessionsPerWeek, autoBuildPlan, aiSuggestPlan, isAiSuggesting, aiStrategyNote, calView, setCalView, topicGroups, openPicker, unscheduleTopic, today, monthGrid, monthLabel, goPrevMonth, goNextMonth, goToday, sessionsByDate, examDate, topicById, toggleComplete, removeSession, openSections, toggleSection, allSectionKeysRef, setTickSheetOpen, expandAll, collapseAll } = s;
  return (
    <>
      {topics.length === 0 ? (
        <div className="text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
          <Sparkles className="w-8 h-8 text-fuchsia-300 dark:text-fuchsia-700 mx-auto mb-2" />
          <p className="text-xs text-slate-400 italic">Your teacher hasn't added any revision topics yet.</p>
        </div>
      ) : isLoading ? (
        <p className="text-xs text-slate-400 p-3">Loading your plan…</p>
      ) : (
        <>
          {topicsWithNoSession.length > 0 && (
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl text-amber-700 dark:text-amber-300 space-y-2">
              <div className="flex items-start gap-2 text-[11px] font-bold">
                <Target className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {topicsWithNoSession.length} topic{topicsWithNoSession.length === 1 ? '' : 's'} not scheduled yet
                  {topicsWithNoSession.length <= 4
                    ? `: ${topicsWithNoSession.map((t) => t.title).join(', ')}`
                    : ' — see the Overview board below, or build a plan automatically:'}
                </span>
              </div>
              {studentKey && (
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-amber-200 dark:border-amber-900/50">
                  <Wand2 className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-bold">Build my plan automatically —</span>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold">
                    <input
                      type="number"
                      min={1}
                      max={7}
                      value={sessionsPerWeek}
                      onChange={(e) => setSessionsPerWeek(Math.max(1, Math.min(7, Number(e.target.value) || 1)))}
                      className="w-12 px-1.5 py-1 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-950 text-center text-amber-700 dark:text-amber-300"
                    />
                    session{sessionsPerWeek === 1 ? '' : 's'}/week
                  </label>
                  <button
                    onClick={autoBuildPlan}
                    disabled={isAiSuggesting}
                    title="Orders topics by priority and spreads them evenly — instant, no AI"
                    className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-white rounded-lg text-[11px] font-black cursor-pointer transition-all shadow-sm"
                  >
                    Build my plan
                  </button>
                  <button
                    onClick={aiSuggestPlan}
                    disabled={isAiSuggesting}
                    title="AI reads the actual topics and sequences them with judgement — groups related topics together, paces difficult ones"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 disabled:opacity-60 text-white rounded-lg text-[11px] font-black cursor-pointer transition-all shadow-sm"
                  >
                    {isAiSuggesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    {isAiSuggesting ? 'Thinking…' : 'AI Suggest'}
                  </button>
                </div>
              )}
              {aiStrategyNote && (
                <p className="text-[11px] italic text-fuchsia-700 dark:text-fuchsia-300 bg-fuchsia-50 dark:bg-fuchsia-950/30 border border-fuchsia-200 dark:border-fuchsia-900/50 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{aiStrategyNote}</span>
                </p>
              )}
            </div>
          )}

          {/* View toggle + expand/collapse-all for the Overview board's
              section headers (sections themselves default collapsed —
              this is the quick way to see everything at once instead of
              clicking each one). */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 w-fit">
              <button
                onClick={() => setCalView('overview')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-black transition-colors cursor-pointer ${calView === 'overview' ? 'bg-fuchsia-600 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Overview
              </button>
              <button
                onClick={() => setCalView('calendar')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-black transition-colors cursor-pointer ${calView === 'calendar' ? 'bg-fuchsia-600 text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
              >
                <CalendarDays className="w-3.5 h-3.5" /> Calendar
              </button>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              {calView === 'overview' && (
                <>
                  <button onClick={expandAll} className="text-fuchsia-600 dark:text-fuchsia-400 hover:underline cursor-pointer">Expand all</button>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <button onClick={collapseAll} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:underline cursor-pointer">Collapse all</button>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                </>
              )}
              {studentKey && topics.length > 0 && (
                <button
                  onClick={() => setTickSheetOpen(true)}
                  className="flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-fuchsia-600 dark:hover:text-fuchsia-400 cursor-pointer"
                >
                  <ListChecks className="w-3.5 h-3.5" /> Print tick sheet
                </button>
              )}
            </div>
          </div>

          {/* Overview board — the whole plan at a glance, grouped by status */}
          {calView === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {([
                { key: 'notScheduled', label: 'Not scheduled', list: topicGroups.notScheduled, tint: 'border-slate-200 dark:border-slate-800' },
                { key: 'scheduled', label: 'Scheduled', list: topicGroups.scheduled, tint: 'border-indigo-200 dark:border-indigo-900' },
                { key: 'completed', label: 'Completed', list: topicGroups.completed, tint: 'border-emerald-200 dark:border-emerald-900' },
              ] as const).map((col) => (
                <div key={col.key} className={`rounded-2xl border-2 border-dashed ${col.tint} p-3 space-y-2 bg-slate-50/50 dark:bg-slate-900/30`}>
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wide">{col.label}</h4>
                    <span className="text-[10px] font-black text-slate-400 bg-white dark:bg-slate-800 rounded-full px-1.5 py-0.5">{col.list.length}</span>
                  </div>
                  {col.list.length === 0 && <p className="text-[10px] text-slate-300 dark:text-slate-700 italic px-1">Nothing here</p>}
                  {(() => {
                    // Group by spec section (e.g. "4.3") when titles carry
                    // one, preserving first-seen order; topics with no
                    // numeric prefix all share the "" bucket, which renders
                    // flat below with no collapsible header at all.
                    const order: string[] = [];
                    const groups = new Map<string, RevisionTopic[]>();
                    col.list.forEach((t) => {
                      const key = sectionKeyOf(t.title);
                      if (!groups.has(key)) { groups.set(key, []); order.push(key); }
                      groups.get(key)!.push(t);
                    });

                    const renderCard = (t: RevisionTopic) => {
                      const style = PRIORITY_STYLES[t.priority];
                      const Icon = style.icon;
                      return (
                        <div key={t.id} className={`p-2.5 bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-xl ${style.card}`}>
                          <div className="flex items-start gap-2">
                            <div className={`w-5 h-5 rounded-md bg-gradient-to-br ${style.solid} flex items-center justify-center text-white shrink-0 mt-0.5`}>
                              <Icon className="w-3 h-3" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">{t.title}</p>
                              {t.notes && <p className="text-[10px] text-slate-400 truncate mt-0.5">{t.notes}</p>}
                            </div>
                          </div>
                          {studentKey && (
                            <div className="mt-2 flex items-center gap-1.5">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide shrink-0">How confident?</span>
                              <div className="flex items-center gap-1">
                                {(['red', 'amber', 'green'] as const).map((rating) => {
                                  const isSelected = confidence[t.id] === rating;
                                  return (
                                    <button
                                      key={rating}
                                      onClick={() => rateConfidence(t.id, rating)}
                                      title={CONFIDENCE_STYLES[rating].label}
                                      className={`w-4 h-4 rounded-full ${CONFIDENCE_STYLES[rating].dot} cursor-pointer transition-all ${
                                        isSelected ? `ring-2 ring-offset-1 ${CONFIDENCE_STYLES[rating].ring} scale-110` : 'opacity-40 hover:opacity-70'
                                      }`}
                                    />
                                  );
                                })}
                              </div>
                            </div>
                          )}
                          {(t.url || t.linkedBlockId) && (
                            <button
                              onClick={() => openTopicLink(t)}
                              className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-indigo-500 hover:text-indigo-600 cursor-pointer"
                              title={t.url ? 'Open revision resource' : 'Jump to lesson content'}
                            >
                              {t.url ? <ExternalLink className="w-3 h-3" /> : <Link2 className="w-3 h-3" />} Get help with this
                            </button>
                          )}
                          {col.key === 'notScheduled' && studentKey && (
                            <button
                              onClick={() => openPicker(toIsoDate(today))}
                              className="mt-2 text-[10px] font-bold text-fuchsia-600 hover:text-fuchsia-700 dark:text-fuchsia-400 cursor-pointer"
                            >
                              + Schedule this
                            </button>
                          )}
                          {col.key !== 'notScheduled' && studentKey && (
                            <button
                              onClick={() => unscheduleTopic(t.id)}
                              className="mt-2 text-[10px] font-bold text-slate-400 hover:text-red-500 cursor-pointer"
                            >
                              − Unschedule
                            </button>
                          )}
                        </div>
                      );
                    };

                    return order.map((sectionKey) => {
                      const items = groups.get(sectionKey)!;
                      if (!sectionKey) return <React.Fragment key="_flat">{items.map(renderCard)}</React.Fragment>;
                      const toggleKey = `${col.key}:${sectionKey}`;
                      allSectionKeysRef.current.push(toggleKey);
                      const isOpen = openSections.has(toggleKey);
                      const sectionName = EDEXCEL_SECTION_TITLES[sectionKey];
                      const area = EDEXCEL_TOPIC_AREA_META[sectionKey.split('.')[0]];
                      const AreaIcon = area?.icon;
                      const redHere = items.filter((t) => confidence[t.id] === 'red').length;
                      const greenHere = items.filter((t) => confidence[t.id] === 'green').length;
                      return (
                        <div key={sectionKey}>
                          <button
                            onClick={() => toggleSection(toggleKey)}
                            className={`w-full flex items-center gap-2 px-2 py-2 rounded-xl border text-left cursor-pointer transition-colors ${
                              area ? `${area.tint}` : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            {AreaIcon && (
                              <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${area.gradient} flex items-center justify-center text-white shrink-0`}>
                                <AreaIcon className="w-3.5 h-3.5" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className={`text-[11px] font-black leading-tight ${area ? area.text : 'text-slate-700 dark:text-slate-200'}`}>
                                {sectionKey} {sectionName || ''}
                              </div>
                              {area && <div className="text-[9px] font-semibold text-slate-400 truncate">{area.name}</div>}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {redHere > 0 && <span className="w-2 h-2 rounded-full bg-red-500" title={`${redHere} not confident`} />}
                              {greenHere > 0 && <span className="w-2 h-2 rounded-full bg-emerald-500" title={`${greenHere} confident`} />}
                              <span className="text-[10px] font-black text-slate-400 bg-white/70 dark:bg-slate-800/70 rounded-full px-1.5 py-0.5">{items.length}</span>
                              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </div>
                          </button>
                          {isOpen && <div className="space-y-2 mt-1.5 pl-1">{items.map(renderCard)}</div>}
                        </div>
                      );
                    });
                  })()}
                </div>
              ))}
            </div>
          )}

          {/* Calendar grid — a real month-at-a-time view, not a flat
              week-by-week scroll with no sense of which month you're in. */}
          {calView === 'calendar' && (
          <div className="overflow-x-auto -mx-1 px-1">
            <div className="min-w-[620px] space-y-2">
              <div className="flex items-center justify-between">
                <button
                  onClick={goPrevMonth}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-fuchsia-600 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/30 cursor-pointer"
                  title="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-black text-slate-700 dark:text-slate-200">{monthLabel}</h4>
                  <button
                    onClick={goToday}
                    className="text-[10px] font-bold text-fuchsia-600 dark:text-fuchsia-400 hover:underline cursor-pointer"
                  >
                    Today
                  </button>
                </div>
                <button
                  onClick={goNextMonth}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-fuchsia-600 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/30 cursor-pointer"
                  title="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1.5 text-[10px] font-black text-slate-400 uppercase text-center">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
              </div>
              {monthGrid.map((row, wIdx) => (
                <div key={wIdx} className="grid grid-cols-7 gap-1.5">
                  {row.map(({ date: day, inMonth }) => {
                    const iso = toIsoDate(day);
                    const daySessions = sessionsByDate[iso] || [];
                    const isPast = iso < toIsoDate(today);
                    const isToday = iso === toIsoDate(today);
                    const isExam = examDate === iso;
                    return (
                      <div
                        key={iso}
                        className={`min-h-[76px] p-1.5 rounded-xl border text-left align-top relative transition-colors ${!inMonth ? 'opacity-40' : ''} ${
                          isExam ? 'bg-gradient-to-br from-red-500 to-rose-600 border-red-600 text-white shadow-md'
                          : isToday ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700 ring-2 ring-indigo-300 dark:ring-indigo-800'
                          : isPast ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-70'
                          : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-fuchsia-300 dark:hover:border-fuchsia-800'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-black ${isExam ? 'text-white' : 'text-slate-400'}`}>{day.getDate()}/{day.getMonth() + 1}</span>
                          {isExam ? (
                            <span className="text-[8px] font-black uppercase flex items-center gap-0.5"><Flame className="w-2.5 h-2.5" />Exam</span>
                          ) : studentKey && (
                            <button
                              onClick={() => openPicker(iso)}
                              className="text-slate-300 hover:text-fuchsia-500 dark:text-slate-600 dark:hover:text-fuchsia-400 cursor-pointer"
                              title="Plan a topic for this day"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <div className="space-y-0.5 mt-0.5">
                          {daySessions.map((s) => {
                            const t = topicById[s.topicId];
                            const style = t ? PRIORITY_STYLES[t.priority] : PRIORITY_STYLES.medium;
                            const canEdit = studentKey;
                            return (
                              <div
                                key={s.id}
                                className={`w-full text-[9px] leading-tight px-1.5 py-0.5 rounded-full border flex items-center gap-1 ${style.chip} ${s.completed ? 'opacity-50 line-through' : ''}`}
                              >
                                <button
                                  onClick={() => (canEdit ? toggleComplete(s.id) : undefined)}
                                  className={`flex items-center gap-1 flex-1 min-w-0 text-left ${canEdit ? 'cursor-pointer' : 'cursor-default'}`}
                                  title={t?.title || 'Unknown topic'}
                                >
                                  {s.completed ? <CheckCircle2 className="w-2.5 h-2.5 shrink-0" /> : <Circle className="w-2.5 h-2.5 shrink-0" />}
                                  <span className="truncate">{t?.title || 'Unknown topic'}</span>
                                </button>
                                {canEdit && (
                                  <button
                                    onClick={() => removeSession(s.id)}
                                    className="shrink-0 hover:text-red-600 cursor-pointer"
                                    title="Remove from plan"
                                  >
                                    <X className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          )}

          {/* Flat session list (with delete + linked resource jump) */}
          {sessions.length > 0 && studentKey && (
            <div className="space-y-1.5">
              <h4 className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5" /> Your scheduled sessions
              </h4>
              {[...sessions].sort((a, b) => a.date.localeCompare(b.date)).map((s) => {
                const t = topicById[s.topicId];
                const style = t ? PRIORITY_STYLES[t.priority] : PRIORITY_STYLES.medium;
                return (
                  <div key={s.id} className={`flex items-center gap-2 p-2.5 bg-white dark:bg-slate-900/50 shadow-sm border border-slate-200 dark:border-slate-800 rounded-xl text-xs ${style.card}`}>
                    <button onClick={() => toggleComplete(s.id)} className="cursor-pointer shrink-0 text-slate-400 hover:text-emerald-500">
                      {s.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4" />}
                    </button>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">{s.date}</span>
                    <span className={`font-bold ${s.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>{t?.title || 'Unknown topic'}</span>
                    <span className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} />
                    {t && (t.url || t.linkedBlockId) && (
                      <button
                        onClick={() => openTopicLink(t)}
                        className="flex items-center gap-1 text-[10px] font-bold text-indigo-500 hover:text-indigo-600 cursor-pointer shrink-0"
                        title={t.url ? 'Open revision resource' : 'Jump to lesson content'}
                      >
                        {t.url ? <ExternalLink className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />} Get help
                      </button>
                    )}
                    {s.notes && <span className="text-slate-400 italic truncate flex-1">{s.notes}</span>}
                    <button onClick={() => removeSession(s.id)} className="ml-auto text-slate-300 hover:text-red-500 cursor-pointer shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Printable tick-sheet picker */}
    </>
  );
}
