// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  BookOpen, Calendar, Layers
} from 'lucide-react';
import { YearPlannerData, YearPlannerWeek, CurriculumBlock, SectionConfig, YearGroupConfig } from '../../../../types';
import { getSchoolYearGroupConfigs, fetchSchoolYearGroupConfigs, YearGroupDefinition } from '../../../../utils/yearGroupUtils';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { YEAR_PLANNER_DEFAULT_DATA } from './yearPlannerDefaultData';
import { getSchoolCalendarData, calculateTermWeeksFromCalendar } from './yearPlannerDateUtils';
import { buildYearPlannerMap, getWeekTopics, getTopicScheduleOrder, sortByTopicScheduleOrder } from './yearPlannerUtils';
import { isEventRelevantToYearGroup } from './yearPlannerWeekEvents';
import { useYearPlannerTermSelection } from './useYearPlannerTermSelection';
import { useYearPlannerSowActions } from './useYearPlannerSowActions';
import { YearPlannerExportModal } from './YearPlannerExportModal';
import { YearPlannerSowModal } from './YearPlannerSowModal';
import { YearPlannerViewHeader } from './YearPlannerViewHeader';
import { YearPlannerFolderTabs } from './YearPlannerFolderTabs';
import { YearPlannerTableView } from './YearPlannerTableView';
import { YearPlannerMatrixView } from './YearPlannerMatrixView';
import { YearPlannerCardsView } from './YearPlannerCardsView';

export interface YearPlannerViewProps {
  block: { id: string; yearPlannerData?: YearPlannerData; [key: string]: any };
  data?: YearPlannerData;
  blockId?: string;
  isTeacherMode?: boolean;
  onOpenExport?: () => void;
  allBlocks?: CurriculumBlock[];
  getBlockPathInfo?: (id: string) => string;
  sections?: SectionConfig[];
  yearGroups?: YearGroupConfig[];
  onUpdateBlock?: (updatedBlock: any) => void;
  /** The section (year group page id) this Year Planner widget itself lives on —
   * needed so "Open Scheme of Work" from the Topics tab can create a real widget
   * there instead of leaving it as an in-memory/embedded-only stub. */
  sectionId?: string;
  curriculumActions?: {
    handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void;
    handleUpdateBlockAnywhere?: (blockId: string, updatedBlock: CurriculumBlock) => void;
    handleDeleteBlockAnywhere?: (blockId: string) => void;
  };
  /** Pre-initialised term selection shared with YearPlannerEditor, owned by YearPlannerBlock
   * so it survives switching between edit and student view — see
   * useYearPlannerTermSelection's own comment for why. Optional with a local
   * fallback so any other/older caller that doesn't pass it still works. */
  termSelection?: ReturnType<typeof useYearPlannerTermSelection>;
}

export function YearPlannerView({ block, data: propData, blockId, isTeacherMode, onOpenExport, allBlocks = [], getBlockPathInfo, sections = [], yearGroups = [], onUpdateBlock, sectionId, curriculumActions, termSelection }: YearPlannerViewProps) {
  // Seeded synchronously from the local cache for an immediate label, then
  // replaced with the real backend-saved value once fetched — see
  // useYearPlannerEditorActions.ts's matching fix for why the sync-only
  // lookup alone isn't reliable (depends on another screen having already
  // populated that cache this session).
  const [schoolYearGroupConfigs, setSchoolYearGroupConfigs] = useState<YearGroupDefinition[]>(() => getSchoolYearGroupConfigs());
  useEffect(() => {
    let cancelled = false;
    fetchSchoolYearGroupConfigs().then((configs) => {
      if (!cancelled) setSchoolYearGroupConfigs(configs);
    });
    return () => { cancelled = true; };
  }, []);

  const data: YearPlannerData = block.yearPlannerData || YEAR_PLANNER_DEFAULT_DATA;
  const rawMap = data.yearPlanners || {};

  // Uses the same shared buildYearPlannerMap as the settings editor (rather
  // than this view keeping its own hand-copied version) — otherwise the two
  // can silently drift apart, which is exactly what happened here: this
  // view's copy fell back to whichever year group's data happened to be
  // first in the saved map when a year had none of its own, showing the
  // wrong year's topics/terms/weeks under e.g. "Year 11".
  const { schoolTermDates, schoolHalfTerms } = useMemo(() => getSchoolCalendarData(sections), [sections]);
  const yearPlannerMap: Record<string, any> = useMemo(
    () => buildYearPlannerMap(rawMap, schoolYearGroupConfigs, schoolTermDates),
    [rawMap, schoolYearGroupConfigs, schoolTermDates]
  );

  // Always called (rules-of-hooks — can't call a hook conditionally on
  // whether the termSelection prop was passed), but its result is only
  // actually used as a fallback for a caller that doesn't pass one.
  const localTermSelection = useYearPlannerTermSelection(data, sections);
  const { selectedYearKey, setSelectedYearKey, selectedTermId, setSelectedTermId } = termSelection || localTermSelection;

  const [activeViewTab, setActiveViewTab] = useState<'weeks' | 'dates' | 'topics'>('weeks');
  const [viewLayoutMode, setViewLayoutMode] = useState<'table' | 'matrix' | 'cards'>('table');

  // The Table/Matrix/Cards views' "Mark"/"Done" status button was wired up
  // to a permanent no-op stub (completedKeys={[]}, toggleWeekDone={() =>
  // {}}) — fully styled and clickable, but never actually tracked anything.
  // Kept per-browser (like OO Class Designer/Program Structure's own
  // progress) rather than on the shared block: whoever is viewing this
  // uses it to tick off weeks they've personally covered/caught up on,
  // which isn't something every other viewer of the page should see or
  // have overwritten by someone else's ticks.
  const completedWeeksStorageKey = `year-planner-completed-weeks-${block.id}`;
  const [completedWeekIds, setCompletedWeekIds] = useState<string[]>(() => {
    try {
      const saved = safeLocalStorageGet(completedWeeksStorageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const toggleWeekDone = (weekId: string) => {
    setCompletedWeekIds((prev) => {
      const next = prev.includes(weekId) ? prev.filter((id) => id !== weekId) : [...prev, weekId];
      safeLocalStorageSet(completedWeeksStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const currentYearData = yearPlannerMap[selectedYearKey];

  const autumnWeeks = calculateTermWeeksFromCalendar('term-1', data, sections);
  const springWeeks = calculateTermWeeksFromCalendar('term-2', data, sections);
  const summerWeeks = calculateTermWeeksFromCalendar('term-3', data, sections);
  const terms: any[] = currentYearData?.terms || [];
  const currentTerm = terms.find(t => t.id === selectedTermId) || terms[0];

  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('ALL');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // A week can be assigned more than one topic — both of these collect every
  // topic across the relevant weeks, not just each week's single primary one.
  const uniqueTopicsInYear = useMemo(() => {
    const topicsSet = new Set<string>();
    terms.forEach(t => {
      (t.weeks || []).forEach((w: any) => {
        getWeekTopics(w).forEach(top => topicsSet.add(top));
      });
    });
    return Array.from(topicsSet);
  }, [terms]);

  const termAllocatedTopics = useMemo(() => {
    if (!currentTerm?.weeks) return [];
    const set = new Set<string>();
    currentTerm.weeks.forEach((w: any) => {
      getWeekTopics(w).forEach(top => set.add(top));
    });
    return Array.from(set);
  }, [currentTerm]);

  const selectedYearGroupConfig = schoolYearGroupConfigs.find(yg => String(yg.key) === selectedYearKey);
  const activeYgLabel = selectedYearGroupConfig?.customName || selectedYearGroupConfig?.defaultName || selectedYearKey;

  const allSchoolEventsList = useMemo(() => {
    const formatDateStr = (dStr: string) => {
      if (!dStr) return '';
      const parts = dStr.split('-');
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      }
      return dStr;
    };

    const customEvents = (data.schoolEvents || []).map(e => ({
      id: e.id,
      date: formatDateStr(e.date),
      sortDate: e.date || '',
      title: e.title,
      category: e.category || 'event',
      yearGroups: e.yearGroups
    }));

    const halfTermEvents = (schoolHalfTerms || []).map(ht => ({
      id: ht.id,
      date: `${formatDateStr(ht.startDate)}${ht.endDate && ht.endDate !== ht.startDate ? ` to ${formatDateStr(ht.endDate)}` : ''}`,
      sortDate: ht.startDate || '',
      title: ht.title,
      category: ht.type || 'holiday',
      yearGroups: ht.yearGroups
    }));

    const allEvents = [...halfTermEvents, ...customEvents]
      .filter(evt => isEventRelevantToYearGroup(evt.yearGroups, evt.title, activeYgLabel))
      .sort((a, b) => a.sortDate.localeCompare(b.sortDate));
    
    // Deduplicate by title and date
    return allEvents.filter((evt, index, self) => 
      index === self.findIndex((t) => t.title === evt.title && t.sortDate === evt.sortDate)
    );
  }, [data.schoolEvents, schoolHalfTerms, activeYgLabel]);

  const rawYearTopicsList: Array<{ title: string; color: string; sowWidgetId?: string }> = currentYearData?.topics || [
    { title: 'Computational Thinking', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
    { title: 'Python Programming', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' },
    { title: 'Computer Systems & Hardware', color: 'bg-blue-500/20 text-blue-400 border-blue-500/40' },
    { title: 'Cybersecurity & Networks', color: 'bg-rose-500/20 text-rose-400 border-rose-500/40' }
  ];

  // Topics & SOW Units tab (below) lists these in the order they've been
  // placed in the weekly schedule, not the teacher-curated Topic Manager
  // order — matches the same sort already applied to the settings editor's
  // Topics tab and the SOW unit dropdowns.
  const yearTopicsList = sortByTopicScheduleOrder(
    rawYearTopicsList, (t) => t.title, getTopicScheduleOrder(terms)
  );

  const getTopicColorBadge = (topicName: string) => {
    const matched = yearTopicsList.find(t => t.title === topicName);
    return matched?.color || 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40';
  };

  // "Open Scheme of Work" from the Topics tab used to have its own separate,
  // incomplete copy of this lookup/create logic here — it fell all the way
  // through to a blank in-memory SOW that was never actually saved as a real
  // widget (and referenced createBlankSowBlock without even importing it).
  // Reuse the same hook the settings editor uses so both places share one
  // working implementation: creating a new SOW here now also creates the
  // real widget via curriculumActions, not just an in-memory/embedded stub.
  const {
    activeSowModal,
    setActiveSowModal,
    sowModalMode,
    setSowModalMode,
    handleUpdateEmbeddedSowBlock,
    handleCreateAndOpenSow: handleOpenTopicSow,
  } = useYearPlannerSowActions(
    block, (updated) => onUpdateBlock?.(updated), data, yearPlannerMap, currentYearData, selectedYearKey,
    yearTopicsList, allBlocks, sections, curriculumActions, sectionId, 'preview'
  );

  const filteredWeeks: YearPlannerWeek[] = useMemo(() => {
    if (!currentTerm?.weeks) return [];
    if (selectedTopicFilter === 'ALL') return currentTerm.weeks;
    return currentTerm.weeks.filter((w: any) => getWeekTopics(w).includes(selectedTopicFilter));
  }, [currentTerm, selectedTopicFilter]);

  const termIdx = terms.findIndex(t => t.id === currentTerm?.id);

  return (
    <div className="space-y-6 text-left font-sans">
      <YearPlannerViewHeader
        data={data}
        schoolYearGroupConfigs={schoolYearGroupConfigs}
        selectedYearKey={selectedYearKey}
        setSelectedYearKey={setSelectedYearKey}
        selectedTermId={selectedTermId}
        setSelectedTermId={setSelectedTermId}
        selectedTopicFilter={selectedTopicFilter}
        setSelectedTopicFilter={setSelectedTopicFilter}
        uniqueTopicsInYear={uniqueTopicsInYear}
        termAllocatedTopics={termAllocatedTopics}
        terms={terms}
        setIsExportModalOpen={setIsExportModalOpen}
        activeViewTab={activeViewTab}
        setActiveViewTab={setActiveViewTab}
        viewLayoutMode={viewLayoutMode}
        setViewLayoutMode={setViewLayoutMode}
      />

      {/* TAB 1: SCHEDULE VIEW */}
      {activeViewTab === 'weeks' && (
        <div className="space-y-4 animate-fade-in">
          {/* LAYOUT MODE A: TABLE SCHEDULE VIEW */}
          {viewLayoutMode === 'table' && (
            <div className="space-y-0">
              {currentTerm && (
                <YearPlannerTableView
                  term={{ ...currentTerm, weeks: filteredWeeks }}
                  termIdx={termIdx >= 0 ? termIdx : 0}
                  terms={terms}
                  data={data}
                  sections={sections}
                  completedKeys={completedWeekIds}
                  isTeacherMode={false}
                  getTopicColorClasses={getTopicColorBadge}
                  currentYearGroup={activeYgLabel}
                  handleOpenSchemeOfWork={(e, topic) => {
                    e.preventDefault();
                    handleOpenTopicSow(topic);
                  }}
                  handleUpdateWeekTitle={() => {}}
                  toggleWeekDone={toggleWeekDone}
                />
              )}
            </div>
          )}

          {/* LAYOUT MODE B: FULL YEAR MATRIX VIEW (3 TERMS STACKED VERITCALLY MATCHING SPREADSHEET SCREENSHOT) */}
          {viewLayoutMode === 'matrix' && (
            <YearPlannerMatrixView
              terms={terms}
              data={data}
              sections={sections}
              completedKeys={completedWeekIds}
              getTopicColorClasses={getTopicColorBadge}
              currentYearGroup={activeYgLabel}
              toggleWeekDone={toggleWeekDone}
              handleOpenSchemeOfWork={(topic) => handleOpenTopicSow(topic)}
            />
          )}

          {/* LAYOUT MODE C: CARDS GRID VIEW */}
          {viewLayoutMode === 'cards' && (
            <YearPlannerCardsView
              term={{ ...currentTerm, weeks: filteredWeeks }}
              currentTerm={{ ...currentTerm, weeks: filteredWeeks }}
              termIdx={termIdx >= 0 ? termIdx : 0}
              terms={terms}
              data={data}
              sections={sections}
              completedKeys={completedWeekIds}
              getTopicColorClasses={getTopicColorBadge}
              currentYearGroup={activeYgLabel}
              handleOpenSchemeOfWork={(e, topic) => {
                e.preventDefault();
                handleOpenTopicSow(topic);
              }}
              toggleWeekDone={toggleWeekDone}
            />
          )}
        </div>
      )}

      {/* TAB 2: TERM DATES & EVENTS */}
      {activeViewTab === 'dates' && (
        <div className="space-y-6 animate-fade-in p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl text-left">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-base font-black text-white">Academic Calendar, Term Dates & School Events</h3>
              <p className="text-xs text-slate-400 font-medium">Official term start dates, half-terms, holidays, exams, and key school events</p>
            </div>
          </div>

          {/* 3 Term Dates Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-sky-950/80 to-slate-900 border border-sky-500/40 shadow-md space-y-1.5">
              <span className="text-[11px] font-black text-sky-300 uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-500/30 inline-block">
                {schoolTermDates[0]?.title || 'Autumn Term'}
              </span>
              <p className="text-base font-black text-sky-400">{schoolTermDates[0]?.startDate || data.autumnStart || '2026-09-02'}</p>
              <p className="text-xs text-slate-300 font-medium">Starts in {new Date(autumnWeeks.startDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} ({terms[0]?.weeks?.length || autumnWeeks.teachingWeeks} Weeks)</p>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-emerald-950/80 to-slate-900 border border-emerald-500/40 shadow-md space-y-1.5">
              <span className="text-[11px] font-black text-emerald-300 uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 inline-block">
                {schoolTermDates[1]?.title || 'Spring Term'}
              </span>
              <p className="text-base font-black text-emerald-400">{schoolTermDates[1]?.startDate || data.springStart || '2027-01-04'}</p>
              <p className="text-xs text-slate-300 font-medium">Starts in {new Date(springWeeks.startDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} ({terms[1]?.weeks?.length || springWeeks.teachingWeeks} Weeks)</p>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-amber-950/80 to-slate-900 border border-amber-500/40 shadow-md space-y-1.5">
              <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 inline-block">
                {schoolTermDates[2]?.title || 'Summer Term'}
              </span>
              <p className="text-base font-black text-amber-400">{schoolTermDates[2]?.startDate || data.summerStart || '2027-04-12'}</p>
              <p className="text-xs text-slate-300 font-medium">Starts in {new Date(summerWeeks.startDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} ({terms[2]?.weeks?.length || summerWeeks.teachingWeeks} Weeks)</p>
            </div>
          </div>

          {/* Key School Events & Holidays List */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="text-xs font-black uppercase text-indigo-300 tracking-wider flex items-center gap-2">
                <span>Key School Events, Half-Terms & Holidays</span>
              </h4>
              <span className="text-[11px] text-indigo-400 font-bold bg-indigo-950/80 px-2.5 py-1 rounded-xl border border-indigo-800">
                {allSchoolEventsList.length} Scheduled Events
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {allSchoolEventsList.length === 0 ? (
                <p className="text-xs text-slate-400 italic p-4 bg-slate-950 rounded-2xl border border-slate-800 col-span-2 text-center">
                  No school events scheduled yet.
                </p>
              ) : (
                allSchoolEventsList.map((evt, idx) => {
                  const isHoliday = evt.category === 'holiday' || evt.category === 'half-term' || evt.category === 'exeat';
                  const isInset = evt.category === 'inset';
                  const isExam = evt.category === 'exam';

                  const badgeStyle = isHoliday
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : isInset
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : isExam
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                    : 'bg-purple-500/20 text-purple-300 border-purple-500/40';

                  const categoryLabel = isHoliday ? '🌴 Holiday / Half Term' : isInset ? '🎓 INSET Day' : isExam ? '📝 Exam' : '📌 School Event';

                  return (
                    <div key={`evt-${evt.id || idx}`} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/90 flex items-center justify-between gap-3 shadow-md hover:border-indigo-500/40 transition-all">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-md border ${badgeStyle}`}>
                            {categoryLabel}
                          </span>
                          <span className="text-xs font-black text-white">{evt.title}</span>
                        </div>
                        <p className="text-[11px] font-extrabold text-indigo-300 flex items-center gap-1">
                          🗓️ Date: {evt.date}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TOPICS OVERVIEW */}
      {activeViewTab === 'topics' && (
        <div className="space-y-4 animate-fade-in p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-black text-white">Topics & Scheme of Work Units ({currentYearData?.yearTitle || `Year ${selectedYearKey}`})</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Shows only the teacher-curated topic list (yearTopicsList) — the
                same one the settings editor's Topic Manager shows — rather than
                also unioning in uniqueTopicsInYear (every distinct string found
                on any individual week's topic field). That union used to pull in
                stray/leftover/duplicate values from old data entry or renames
                that were never added to the curated list, making this "overview"
                show topics nobody actually configured and diverge from the
                editor's own list. */}
            {Array.from(new Set(
              (yearTopicsList || []).map(t => typeof t === 'string' ? t : t.title)
            )).filter(Boolean).map((topicTitle) => {
              const weekCount = terms.reduce((acc, t) => {
                return acc + (t.weeks || []).filter((w: any) => getWeekTopics(w).includes(topicTitle)).length;
              }, 0);

              return (
                <div key={topicTitle} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 shadow-md hover:border-indigo-500/50 transition-all">
                  <div className="space-y-1 text-left">
                    <span className={`text-xs font-black px-3 py-1 rounded-lg border inline-block ${getTopicColorBadge(topicTitle)}`}>
                      {topicTitle}
                    </span>
                    <p className="text-xs text-slate-400 pt-1 font-medium">
                      Allocated across <span className="font-extrabold text-white">{weekCount} {weekCount === 1 ? 'week' : 'weeks'}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenTopicSow(topicTitle)}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md shrink-0 hover:scale-105"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Scheme of Work</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Export Modal */}
      {isExportModalOpen && (
        <YearPlannerExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          block={block as any}
          yearPlannerData={data}
          sections={sections}
          allBlocks={allBlocks}
          initialYearKey={selectedYearKey}
        />
      )}

      {/* Sow View Modal */}
      {activeSowModal && (
        <YearPlannerSowModal
          activeSowModal={activeSowModal}
          onClose={() => setActiveSowModal(null)}
          sowModalMode={sowModalMode}
          setSowModalMode={setSowModalMode}
          handleUpdateEmbeddedSowBlock={handleUpdateEmbeddedSowBlock}
          allBlocks={allBlocks}
          getBlockPathInfo={getBlockPathInfo}
          sections={sections}
          curriculumActions={curriculumActions}
        />
      )}
    </div>
  );
}
