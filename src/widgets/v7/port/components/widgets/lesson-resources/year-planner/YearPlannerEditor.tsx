// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Layers, BookOpen } from 'lucide-react';
import { CurriculumBlock, SectionConfig, YearGroupConfig } from '../../../../types';
import { useYearPlannerEditorActions } from './useYearPlannerEditorActions';
import { YearPlannerTopicManager } from './YearPlannerTopicManager';
import { YearPlannerEditorHeader, YearPlannerEditorTab } from './YearPlannerEditorHeader';
import { YearPlannerWeeklyPlanningTab } from './YearPlannerWeeklyPlanningTab';
import { YearPlannerDatesTab } from './YearPlannerDatesTab';
import { YearPlannerSowModal } from './YearPlannerSowModal';
import { YearPlannerSchemesOfWorkTab } from './YearPlannerSchemesOfWorkTab';
import { YearPlannerAiSuggestModal } from './YearPlannerAiSuggestModal';
import { YearPlannerAiTopicsModal } from './YearPlannerAiTopicsModal';
import { YearPlannerAiWeeksModal } from './YearPlannerAiWeeksModal';
import { calculateTermWeeksFromCalendar } from './yearPlannerDateUtils';
import { getWeekTopics } from './yearPlannerUtils';
import { useYearPlannerTermSelection } from './useYearPlannerTermSelection';

export interface YearPlannerEditorProps {
  block: any;
  onUpdateBlock: (updatedBlock: any) => void;
  allBlocks?: CurriculumBlock[];
  getBlockPathInfo?: (id: string) => string;
  sections?: SectionConfig[];
  yearGroups?: YearGroupConfig[];
  /** The section (year group page id) this Year Planner widget itself lives on. */
  sectionId?: string;
  onOpenExport?: () => void;
  curriculumActions?: {
    handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void;
    handleUpdateBlockAnywhere?: (blockId: string, updatedBlock: CurriculumBlock) => void;
    handleDeleteBlock?: (blockId: string) => void;
    handleDeleteBlockAnywhere?: (blockId: string) => void;
  };
  /** Selected year-group tab + term pill, owned by the parent YearPlannerBlock
   * so it survives switching between edit and student view — see
   * useYearPlannerTermSelection's own comment for why. */
  termSelection?: ReturnType<typeof useYearPlannerTermSelection>;
}

export function YearPlannerEditor({ block, onUpdateBlock, allBlocks = [], getBlockPathInfo, sections = [], yearGroups = [], sectionId, onOpenExport, curriculumActions, termSelection }: YearPlannerEditorProps) {
  const {
    data,
    schoolYearGroupConfigs,
    yearGroupKeys,
    selectedYearKey,
    setSelectedYearKey,
    selectedTermId,
    setSelectedTermId,
    currentYearData,
    terms,
    currentTerm,
    yearTopicsList,
    activeSowModal,
    setActiveSowModal,
    sowModalMode,
    setSowModalMode,
    draggedTopicIndex,
    setDraggedTopicIndex,
    editingTopicFilter,
    setEditingTopicFilter,
    batchTopic,
    setBatchTopic,
    batchStartWeek,
    setBatchStartWeek,
    batchEndWeek,
    setBatchEndWeek,
    handleAddTopic,
    handleRenameTopic,
    handleReorderTopics,
    handleDeleteTopic,
    handleAssignTopicSow,
    handleAssignTopicSowUnit,
    handleAssignTopicSowChain,
    handleAddWeeksToSowUnit,
    handleCreateAndOpenSow,
    handleUpdateEmbeddedSowBlock,
    handleAutoLinkTopics,
    handleUpdateTopicColor,
    handleUpdateTitle,
    handleUpdateDescription,
    handleUpdateWeek,
    handleToggleWeekTopic,
    handleAddWeek,
    handleFillRemainingWeeks,
    handleDeleteWeek,
    handleMoveWeek,
    handleResetDefaults,
    handleApplyBatchTopic,
    handleApplyAiWeekPlan,
    handleCreateStandaloneSow,
    handleToggleSowVisibility,
    handleDeleteSowEverywhere,
  } = useYearPlannerEditorActions(block, onUpdateBlock, allBlocks, sections, curriculumActions, sectionId, termSelection);

  const [activeEditorTab, setActiveEditorTab] = useState<'weeks' | 'dates' | 'topics' | 'sow'>('weeks');
  const [isAiSuggestOpen, setIsAiSuggestOpen] = useState(false);
  const [isAiTopicsOpen, setIsAiTopicsOpen] = useState(false);
  const [isAiWeeksOpen, setIsAiWeeksOpen] = useState(false);

  const currentTermCalculatedWeeks = useMemo(() => {
    if (!currentTerm) return { calendarWeeks: 14, teachingWeeks: 14 };
    return calculateTermWeeksFromCalendar(currentTerm.id, data, sections);
  }, [currentTerm, data, sections]);

  // Extract topics allocated to the selected term specifically — a week can
  // now be assigned more than one topic, so this collects every topic across
  // every week rather than just each week's single primary one.
  const termAllocatedTopics = useMemo(() => {
    if (!currentTerm || !currentTerm.weeks) return [];
    const set = new Set<string>();
    currentTerm.weeks.forEach((w: any) => {
      getWeekTopics(w).forEach(t => set.add(t));
    });
    return Array.from(set);
  }, [currentTerm]);

  const filteredWeeksForEditing = useMemo(() => {
    if (!currentTerm) return [];
    if (editingTopicFilter === 'ALL') return currentTerm.weeks;
    return currentTerm.weeks.filter((w: any) => getWeekTopics(w).includes(editingTopicFilter));
  }, [currentTerm, editingTopicFilter]);

  const sowTopics = useMemo(() => {
    const topics = new Set<string>();
    const yearIdentifier = selectedYearKey.replace(/[^0-9]/g, '');
    const yearTitle = (currentYearData?.yearTitle || '').toLowerCase();

    if (allBlocks) {
      const sowBlocks = allBlocks.filter(b => b.type === 'scheme_of_work' || b.schemeOfWorkData);
      const matchingSowBlocks = sowBlocks.filter(b => {
        const bTitle = (b.title || '').toLowerCase();
        const sowTitle = (b.schemeOfWorkData?.title || '').toLowerCase();
        if (yearIdentifier && (bTitle.includes(`year ${yearIdentifier}`) || bTitle.includes(`y${yearIdentifier}`) || sowTitle.includes(`year ${yearIdentifier}`) || sowTitle.includes(`y${yearIdentifier}`))) {
          return true;
        }
        if (yearTitle && (bTitle.includes(yearTitle) || yearTitle.includes(bTitle) || sowTitle.includes(yearTitle) || yearTitle.includes(sowTitle))) {
          return true;
        }
        return false;
      });

      matchingSowBlocks.forEach(b => {
        if (b.schemeOfWorkData && b.schemeOfWorkData.units) {
          b.schemeOfWorkData.units.forEach(u => {
            if (u.unitTitle) topics.add(u.unitTitle);
          });
        }
      });
    }
    return Array.from(topics);
  }, [allBlocks, selectedYearKey, currentYearData]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 p-6 md:p-8 shadow-xl space-y-6 text-left font-sans">
      <YearPlannerEditorHeader
        onOpenExport={onOpenExport}
        handleResetDefaults={handleResetDefaults}
        data={data}
        handleUpdateTitle={handleUpdateTitle}
        handleUpdateDescription={handleUpdateDescription}
        onUpdateBlock={onUpdateBlock}
        block={block}
        activeEditorTab={activeEditorTab}
        setActiveEditorTab={setActiveEditorTab}
      />

      {/* TAB 1: WEEKLY PLANNING */}
      {activeEditorTab === 'weeks' && (
        <YearPlannerWeeklyPlanningTab
          yearGroupKeys={yearGroupKeys}
          selectedYearKey={selectedYearKey}
          setSelectedYearKey={setSelectedYearKey}
          schoolYearGroupConfigs={schoolYearGroupConfigs}
          currentYearData={currentYearData}
          terms={terms}
          selectedTermId={selectedTermId}
          setSelectedTermId={setSelectedTermId}
          currentTerm={currentTerm}
          termAllocatedTopics={termAllocatedTopics}
          setIsAiTopicsOpen={setIsAiTopicsOpen}
          setIsAiWeeksOpen={setIsAiWeeksOpen}
          setIsAiSuggestOpen={setIsAiSuggestOpen}
          currentTermCalculatedWeeks={currentTermCalculatedWeeks}
          filteredWeeksForEditing={filteredWeeksForEditing}
          editingTopicFilter={editingTopicFilter}
          setEditingTopicFilter={setEditingTopicFilter}
          yearTopicsList={yearTopicsList}
          batchTopic={batchTopic}
          setBatchTopic={setBatchTopic}
          batchStartWeek={batchStartWeek}
          setBatchStartWeek={setBatchStartWeek}
          batchEndWeek={batchEndWeek}
          setBatchEndWeek={setBatchEndWeek}
          sowTopics={sowTopics}
          handleAddWeek={handleAddWeek}
          handleFillRemainingWeeks={handleFillRemainingWeeks}
          handleApplyBatchTopic={handleApplyBatchTopic}
          handleUpdateWeek={handleUpdateWeek}
          handleToggleWeekTopic={handleToggleWeekTopic}
          handleMoveWeek={handleMoveWeek}
          handleDeleteWeek={handleDeleteWeek}
          handleUpdateTopicColor={handleUpdateTopicColor}
        />
      )}

      {/* TAB 2: DATES & TERMS CALENDAR */}
      {activeEditorTab === 'dates' && (
        <YearPlannerDatesTab
          data={data}
          block={block}
          onUpdateBlock={onUpdateBlock}
          sections={sections}
        />
      )}

      {/* TAB 3: TOPICS & SCHEMES OF WORK */}
      {activeEditorTab === 'topics' && (
        <div className="space-y-4 animate-fade-in">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-500">Year Group:</span>
              {yearGroupKeys.map(ygKey => {
                const isSelected = selectedYearKey === ygKey;
                return (
                  <button
                    key={ygKey}
                    type="button"
                    onClick={() => setSelectedYearKey(ygKey)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {schoolYearGroupConfigs.find(y => String(y.key) === ygKey)?.shortName || `Y${ygKey}`}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleAutoLinkTopics}
              className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white rounded-xl text-xs font-extrabold shadow-md transition-all cursor-pointer flex items-center gap-1.5 hover:scale-105 active:scale-95 shrink-0"
              title="Automatically match topics to Scheme of Work blocks for this Year Group"
            >
              <span>⚡ Auto-Link All Topics</span>
            </button>
          </div>

          {currentYearData && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
              <div>
                <h4 className="text-xs font-black uppercase text-indigo-900 dark:text-indigo-300 tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  Topic Manager & Scheme of Work Links ({currentYearData.yearTitle})
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add topics for this year group, configure color badges, and link directly to interactive Schemes of Work.
                </p>
              </div>

              <YearPlannerTopicManager
                yearTopicsList={yearTopicsList}
                currentYearData={currentYearData}
                selectedYearKey={selectedYearKey}
                allBlocks={allBlocks}
                data={data}
                draggedTopicIndex={draggedTopicIndex}
                setDraggedTopicIndex={setDraggedTopicIndex}
                handleAddTopic={handleAddTopic}
                handleReorderTopics={handleReorderTopics}
                handleRenameTopic={handleRenameTopic}
                handleUpdateTopicColor={handleUpdateTopicColor}
                handleAssignTopicSow={handleAssignTopicSow}
                handleAssignTopicSowUnit={handleAssignTopicSowUnit}
                handleAssignTopicSowChain={handleAssignTopicSowChain}
                handleAddWeeksToSowUnit={handleAddWeeksToSowUnit}
                handleCreateAndOpenSow={handleCreateAndOpenSow}
                handleDeleteTopic={handleDeleteTopic}
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SCHEMES OF WORK MANAGEMENT */}
      {activeEditorTab === 'sow' && (
        <div className="space-y-5 animate-fade-in">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
            <div>
              <h4 className="text-xs font-black uppercase text-indigo-900 dark:text-indigo-300 tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                Schemes of Work Database
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Create, manage, and enable Schemes of Work as curriculum widgets.
              </p>
            </div>

            <YearPlannerSchemesOfWorkTab
              allBlocks={allBlocks}
              onCreateSow={handleCreateStandaloneSow}
              onToggleVisibility={handleToggleSowVisibility}
              onDeleteSow={handleDeleteSowEverywhere}
            />
          </div>
        </div>
      )}

      {/* SOW Preview / Edit Modal */}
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

      {/* AI Suggest Topics & Weekly Plan Modal (combined, full term) */}
      {currentTerm && (
        <YearPlannerAiSuggestModal
          isOpen={isAiSuggestOpen}
          onClose={() => setIsAiSuggestOpen(false)}
          subject={data.title || data.description || 'General Curriculum'}
          yearGroupLabel={currentYearData?.yearTitle || schoolYearGroupConfigs.find(y => String(y.key) === selectedYearKey)?.shortName || `Year ${selectedYearKey}`}
          termName={currentTerm.name}
          weeks={currentTerm.weeks}
          existingTopics={yearTopicsList.map((t: any) => t.title)}
          onApply={handleApplyAiWeekPlan}
        />
      )}

      {/* AI Suggest Topics Only Modal */}
      <YearPlannerAiTopicsModal
        isOpen={isAiTopicsOpen}
        onClose={() => setIsAiTopicsOpen(false)}
        subject={data.title || data.description || 'General Curriculum'}
        yearGroupLabel={currentYearData?.yearTitle || schoolYearGroupConfigs.find(y => String(y.key) === selectedYearKey)?.shortName || `Year ${selectedYearKey}`}
        existingTopics={yearTopicsList.map((t: any) => t.title)}
        onApply={(payload) => handleApplyAiWeekPlan({ newTopics: payload.newTopics, weekUpdates: [] })}
      />

      {/* AI Plan Weeks for a Single Topic Modal */}
      {currentTerm && (
        <YearPlannerAiWeeksModal
          isOpen={isAiWeeksOpen}
          onClose={() => setIsAiWeeksOpen(false)}
          subject={data.title || data.description || 'General Curriculum'}
          yearGroupLabel={currentYearData?.yearTitle || schoolYearGroupConfigs.find(y => String(y.key) === selectedYearKey)?.shortName || `Year ${selectedYearKey}`}
          weeks={currentTerm.weeks}
          existingTopics={yearTopicsList.map((t: any) => t.title)}
          onApply={handleApplyAiWeekPlan}
        />
      )}
    </div>
  );
}
