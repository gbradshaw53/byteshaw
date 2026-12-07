/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Plus, Trash2, BookMarked, ChevronDown, Eye, Info, RotateCcw } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { UseSchemeOfWorkReturn } from './useSchemeOfWork';
import { getSchoolSkillsLibrary, getSkillSuggestionsForYearGroup } from '../../../../utils/skillsLibraryUtils';
import { getSchoolTheme } from '../../../../utils/schoolThemeUtils';
import { SchemeOfWorkUnitInspectionPanel } from './SchemeOfWorkUnitInspectionPanel';
import { SchemeOfWorkUnitOverviewFields } from './SchemeOfWorkUnitOverviewFields';
import { SchemeOfWorkLessonCard } from './SchemeOfWorkLessonCard';

interface SchemeOfWorkEditorProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  sow: UseSchemeOfWorkReturn;
  onToggleEdit?: () => void;
  hasStaffAccess?: boolean;
  hasLocalEdits?: boolean;
  onResetLocalEdits?: () => void;
}

export function SchemeOfWorkEditor({
  block,
  onUpdateBlock,
  sow,
  onToggleEdit,
  hasStaffAccess = true,
  hasLocalEdits = false,
  onResetLocalEdits,
}: SchemeOfWorkEditorProps) {
  const {
    currentActiveUnitId,
    sortedUnits,
    setActiveSowUnitId,
    aiLoading,
    getLessonLinks,
    handleAddSowUnit,
    handleUpdateSowUnit,
    handleDeleteSowUnit,
    handleAddSowLesson,
    handleUpdateSowLesson,
    handleDeleteSowLesson,
    handleMoveSowLesson,
    handleRemoveLessonLink,
    handleMoveLessonLink,
    handleGenerateAiSuggestions,
    openLinkPicker,
    openCreateLessonPlan,
  } = sow;

  // Autocomplete suggestions for the Skills tag pickers below — the
  // school's shared skills list for whichever year group(s) this SOW is
  // tied to (School Settings > Skills Library), never a restriction: a
  // teacher can always type a custom skill that isn't on the list. Hook
  // called unconditionally (before the schemeOfWorkData null check) so
  // this component's hook order never changes between renders.
  const skillSuggestions = useMemo(
    () => getSkillSuggestionsForYearGroup(block.schemeOfWorkData?.yearGroupId, sow.sections || [], getSchoolSkillsLibrary()),
    [block.schemeOfWorkData?.yearGroupId, sow.sections]
  );

  // School Theme: one shared list for the whole school (School Settings >
  // School Theme), unlike Skills above which is scoped per year group —
  // see schoolThemeUtils.ts.
  const schoolTheme = useMemo(() => getSchoolTheme(), []);
  const themeFieldLabel = schoolTheme.name || 'School Theme';

  if (!block.schemeOfWorkData) return null;

  return (
    <div className="space-y-6 border-2 border-dashed border-fuchsia-200 rounded-2xl p-6 bg-fuchsia-50/10 text-left">
      {!hasStaffAccess && (
        <div className="flex items-center justify-between gap-3 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 rounded-xl text-amber-900 dark:text-amber-200 text-xs">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Local Mode:</strong> You are not logged in. Edits are saved locally in this browser only.
            </span>
          </div>
          {hasLocalEdits && onResetLocalEdits && (
            <button
              type="button"
              onClick={onResetLocalEdits}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-200/80 hover:bg-amber-300 dark:bg-amber-900/60 dark:hover:bg-amber-800 text-amber-900 dark:text-amber-100 rounded-lg text-[11px] font-bold transition-all cursor-pointer shrink-0 shadow-3xs"
              title="Discard local edits and revert to the server version"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to Default</span>
            </button>
          )}
        </div>
      )}

      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-black text-fuchsia-700 uppercase tracking-wider flex items-center gap-1.5">
            <BookMarked className="w-4 h-4 text-fuchsia-600" />
            Scheme of Work Editor
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {onToggleEdit && (
            <button
              type="button"
              onClick={onToggleEdit}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
              title="Close editor and switch to view mode"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Done Editing (View Mode)</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleAddSowUnit}
            className="flex items-center gap-1 px-3.5 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Unit/Topic Header</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-fuchsia-200 rounded-xl p-3.5 space-y-1.5 shadow-xs">
        <label className="block text-[10px] font-black uppercase text-fuchsia-800 tracking-wider">Scheme of Work Widget Title</label>
        <input
          type="text"
          value={block.title || ''}
          onChange={(e) => onUpdateBlock({ ...block, title: e.target.value })}
          className="w-full border border-fuchsia-300 rounded-xl px-3 py-1.5 text-xs font-bold bg-white text-slate-900 focus:ring-2 focus:ring-fuchsia-400"
          placeholder="Enter widget title..."
        />
      </div>

      {/* Removed Course Title input field */}

      {/* Unit / Topic Selection Row for Editor */}
      <div className="flex items-center gap-2.5 border-b border-fuchsia-200 pb-3.5">
        <span className="text-[10px] font-black uppercase text-fuchsia-700 tracking-wider">Active Unit:</span>
        <div className="relative inline-block w-full sm:w-auto min-w-[240px] sm:min-w-[420px] max-w-2xl">
          <select
            value={currentActiveUnitId || ''}
            onChange={(e) => setActiveSowUnitId(e.target.value)}
            className="w-full appearance-none pr-9 pl-3 py-1.5 bg-white border border-fuchsia-200 text-slate-800 text-xs font-extrabold rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-fuchsia-400 transition-all shadow-xs"
          >
            {sortedUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.unitTitle || 'Untitled Unit'} ({unit.duration || '0 Weeks'})
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none text-fuchsia-400">
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Active Unit Editor */}
      {(() => {
        const unit = block.schemeOfWorkData.units?.find(u => u.id === currentActiveUnitId);
        if (!unit) {
          return (
            <div className="text-center py-10 bg-white rounded-2xl border border-slate-200 text-xs text-slate-400 font-semibold">
              Please click "Add Unit/Topic Header" above to create your first curriculum unit.
            </div>
          );
        }
        return (
          <div className="border border-slate-200 rounded-2xl p-5 bg-white space-y-5 shadow-xs">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Unit/Topic Header/Title</label>
                  <input
                    type="text"
                    value={unit.unitTitle}
                    onChange={(e) => handleUpdateSowUnit(unit.id, { unitTitle: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Unit Duration</label>
                  <input
                    type="text"
                    value={unit.duration}
                    onChange={(e) => handleUpdateSowUnit(unit.id, { duration: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold bg-white text-slate-900"
                    placeholder="e.g. 6 Weeks"
                  />
                </div>
              </div>
              <button
                onClick={() => handleDeleteSowUnit(unit.id)}
                className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl shrink-0 self-end cursor-pointer border border-transparent hover:border-rose-100 transition-colors"
                title="Delete Unit"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Unit Overview Fields (Summary of Topic, Prior Knowledge, Core Vocabulary) */}
            <SchemeOfWorkUnitOverviewFields
              unit={unit}
              handleUpdateSowUnit={handleUpdateSowUnit}
              aiLoading={aiLoading}
              handleGenerateAiSuggestions={handleGenerateAiSuggestions}
              skillSuggestions={skillSuggestions}
              schoolTheme={schoolTheme}
              themeFieldLabel={themeFieldLabel}
            />

            <SchemeOfWorkUnitInspectionPanel
              unit={unit}
              onUpdateUnit={(fields) => handleUpdateSowUnit(unit.id, fields)}
            />

            {/* Unit Lessons */}
            <div className="space-y-4 pl-3 sm:pl-4 border-l-2 border-fuchsia-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-slate-600 tracking-wider">Lessons Roadmap ({unit.lessons.length})</span>
                <button
                  onClick={() => handleAddSowLesson(unit.id)}
                  className="flex items-center gap-1 text-xs font-bold text-fuchsia-600 hover:text-fuchsia-800 bg-fuchsia-50 hover:bg-fuchsia-100 px-3 py-1.5 rounded-xl border border-fuchsia-200 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Lesson Module
                </button>
              </div>

              {unit.lessons.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                  No lessons in this unit yet. Click "Add Lesson Module" above to start building.
                </div>
              ) : null}

              {unit.lessons.map((lesson, lessonIdx) => (
                <SchemeOfWorkLessonCard
                  key={lesson.id}
                  unit={unit}
                  lesson={lesson}
                  lessonIdx={lessonIdx}
                  blockId={block.id}
                  allBlocks={sow.allBlocks}
                  aiLoading={aiLoading}
                  skillSuggestions={skillSuggestions}
                  schoolTheme={schoolTheme}
                  themeFieldLabel={themeFieldLabel}
                  handleUpdateSowLesson={handleUpdateSowLesson}
                  handleMoveSowLesson={handleMoveSowLesson}
                  handleDeleteSowLesson={handleDeleteSowLesson}
                  handleGenerateAiSuggestions={handleGenerateAiSuggestions}
                  getLessonLinks={getLessonLinks}
                  openLinkPicker={openLinkPicker}
                  handleMoveLessonLink={handleMoveLessonLink}
                  handleRemoveLessonLink={handleRemoveLessonLink}
                  openCreateLessonPlan={openCreateLessonPlan}
                />
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
