/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ExternalLink, GripVertical, Plus, Trash2, X, AlertCircle, CheckCircle2, Info, Sparkles, FolderSync, BookOpen } from 'lucide-react';
import { CurriculumBlock, SchemeOfWorkUnit } from '../../../../types';
import { getTopicSowChain, getWeekTopics } from './yearPlannerUtils';

export const COLOR_PRESETS = [
  { label: 'Emerald', value: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800', dot: 'bg-emerald-500' },
  { label: 'Indigo', value: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800', dot: 'bg-indigo-500' },
  { label: 'Sky', value: 'bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800', dot: 'bg-sky-500' },
  { label: 'Amber', value: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800', dot: 'bg-amber-500' },
  { label: 'Rose', value: 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800', dot: 'bg-rose-500' },
  { label: 'Violet', value: 'bg-violet-100 dark:bg-violet-950 text-violet-800 dark:text-violet-300 border-violet-300 dark:border-violet-800', dot: 'bg-violet-500' },
  { label: 'Teal', value: 'bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-800', dot: 'bg-teal-500' },
  { label: 'Slate', value: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700', dot: 'bg-slate-500' }
];

interface YearPlannerTopicManagerProps {
  yearTopicsList: any[];
  currentYearData: any;
  selectedYearKey: string;
  allBlocks: CurriculumBlock[];
  data: any;
  draggedTopicIndex: number | null;
  setDraggedTopicIndex: (idx: number | null) => void;
  handleAddTopic: (name: string) => void;
  handleReorderTopics: (fromIdx: number, toIdx: number) => void;
  handleRenameTopic: (oldName: string, newName: string) => void;
  handleUpdateTopicColor: (topic: string, colorClass: string) => void;
  handleAssignTopicSow: (topic: string, sowId: string, unitId?: string) => void;
  handleAssignTopicSowUnit?: (topic: string, unitId: string) => void;
  handleAssignTopicSowChain?: (topic: string, chain: string[]) => void;
  handleAddWeeksToSowUnit?: (topic: string, sowBlockId: string, unitId: string, countToAdd: number) => void;
  handleCreateAndOpenSow: (topic: string) => void;
  handleDeleteTopic: (topic: string) => void;
}

export const YearPlannerTopicManager: React.FC<YearPlannerTopicManagerProps> = ({
  yearTopicsList,
  currentYearData,
  selectedYearKey,
  allBlocks,
  data,
  draggedTopicIndex,
  setDraggedTopicIndex,
  handleAddTopic,
  handleReorderTopics,
  handleRenameTopic,
  handleUpdateTopicColor,
  handleAssignTopicSow,
  handleAssignTopicSowUnit,
  handleAssignTopicSowChain,
  handleAddWeeksToSowUnit,
  handleCreateAndOpenSow,
  handleDeleteTopic,
}) => {
  // Calculate allocated weeks for each topic from currentYearData.terms
  const getYearPlanAllocatedWeeks = (topicName: string): number => {
    let count = 0;
    const terms = currentYearData?.terms || [];
    terms.forEach((term: any) => {
      (term.weeks || []).forEach((week: any) => {
        if (getWeekTopics(week).includes(topicName)) {
          count++;
        }
      });
    });
    return count;
  };

  // Build a deduplicated list of real, ACTIVE Scheme of Work widgets that currently exist in allBlocks
  const seenSowIds = new Set<string>();
  const allSowBlocks = allBlocks
    .filter(b => b.type === 'scheme_of_work' && b.schemeOfWorkData?.units && b.schemeOfWorkData.units.length > 0)
    .filter(b => {
      if (!b?.id || seenSowIds.has(b.id)) return false;
      const title = (b.title || b.schemeOfWorkData?.title || '').trim();
      if (!title || title.length <= 1) return false;
      seenSowIds.add(b.id);
      return true;
    });

  const yearId = selectedYearKey.replace(/[^0-9]/g, '');
  const yearTitle = (currentYearData?.yearTitle || '').toLowerCase().trim();

  // Categorize SOWs into Current Year Group vs Other Year Groups
  const recBlocks = allSowBlocks.filter(b => {
    const bTitle = (b.title || '').toLowerCase();
    const sowTitle = (b.schemeOfWorkData?.title || '').toLowerCase();
    
    // Check for exact matching year name or number
    if (yearTitle && (bTitle.includes(yearTitle) || sowTitle.includes(yearTitle))) return true;
    if (yearId && (bTitle.includes(`year ${yearId}`) || bTitle.includes(`y${yearId}`) || sowTitle.includes(`year ${yearId}`) || sowTitle.includes(`y${yearId}`))) return true;
    
    // Specific school year synonyms (e.g. Upper Fifth = Year 11, Lower Fifth = Year 10)
    if (yearTitle.includes('upper fifth') || yearId === '11') {
      if (bTitle.includes('upper fifth') || bTitle.includes('u5') || sowTitle.includes('upper fifth') || sowTitle.includes('u5')) return true;
    }
    if (yearTitle.includes('lower fifth') || yearId === '10') {
      if (bTitle.includes('lower fifth') || bTitle.includes('l5') || sowTitle.includes('lower fifth') || sowTitle.includes('l5')) return true;
    }
    if (yearTitle.includes('lower sixth') || yearId === '12') {
      if (bTitle.includes('lower sixth') || bTitle.includes('l6') || sowTitle.includes('lower sixth') || sowTitle.includes('l6')) return true;
    }
    if (yearTitle.includes('upper sixth') || yearId === '13') {
      if (bTitle.includes('upper sixth') || bTitle.includes('u6') || sowTitle.includes('upper sixth') || sowTitle.includes('u6')) return true;
    }
    return false;
  });

  const otherBlocks = allSowBlocks.filter(b => !recBlocks.includes(b));

  const getSowLabel = (b: CurriculumBlock) => {
    const title = (b.title || b.schemeOfWorkData?.title || '').trim();
    const unitCount = b.schemeOfWorkData?.units?.length || 0;
    const unitSuffix = unitCount > 0 ? ` (${unitCount} ${unitCount === 1 ? 'unit' : 'units'})` : '';
    if (!title || title.length <= 1) {
      return (b.schemeOfWorkData?.title || 'Scheme of Work') + unitSuffix;
    }
    return title + unitSuffix;
  };

  const [newTopicText, setNewTopicText] = React.useState('');

  const handleAddNewTopic = () => {
    const trimmed = newTopicText.trim();
    if (!trimmed) return;
    handleAddTopic(trimmed);
    setNewTopicText('');
  };

  return (
    <div className="space-y-4">
      {/* Add New Topic Input Bar */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={newTopicText}
          onChange={(e) => setNewTopicText(e.target.value)}
          placeholder="Enter new unit/topic name e.g. 1.1 Systems Architecture..."
          onDragStart={(e) => { e.stopPropagation(); }}
          draggable={false}
          className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddNewTopic();
            }
          }}
        />
        <button
          type="button"
          onClick={handleAddNewTopic}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm shrink-0"
        >
          + Add Topic
        </button>
      </div>

      <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
        {yearTopicsList.map((topicItem, idx) => {
          const topic = typeof topicItem === 'string' ? topicItem : (topicItem.title || '');
          const assignedSowId = currentYearData.topicSowMap?.[topic] || 
                                currentYearData.topicSowMap?.[topic.toLowerCase()] || 
                                (typeof topicItem === 'object' ? topicItem.sowWidgetId : '') || '';
          const currentColor = currentYearData.topicColors?.[topic] || (typeof topicItem === 'object' ? topicItem.color : '') || COLOR_PRESETS[0].value;
          
          const linkedSowBlock = assignedSowId ? allSowBlocks.find(b => b.id === assignedSowId) : null;
          const validAssignedSowId = linkedSowBlock ? assignedSowId : '';
          const sowUnits: SchemeOfWorkUnit[] = linkedSowBlock?.schemeOfWorkData?.units || [];

          // Selected unit within SOW
          const assignedUnitId = currentYearData.topicSowUnitMap?.[topic] || currentYearData.topicSowUnitMap?.[topic.toLowerCase()] || '';
          const selectedUnit = sowUnits.find(u => u.id === assignedUnitId) ||
                               sowUnits.find(u => (u.unitTitle || '').toLowerCase().trim() === topic.toLowerCase().trim()) ||
                               sowUnits.find(u => (u.unitTitle || '').toLowerCase().includes(topic.toLowerCase()) || topic.toLowerCase().includes((u.unitTitle || '').toLowerCase())) ||
                               sowUnits[0];
          const selectedUnitId = selectedUnit?.id || '';

          // Week counts
          const yearPlanWeeks = getYearPlanAllocatedWeeks(topic);
          const sowWeeks = selectedUnit?.lessons?.length || 0;
          const weeksDifference = yearPlanWeeks - sowWeeks;

          const isDraggingThis = draggedTopicIndex === idx;

          return (
            <div 
              key={topic} 
              className={`rounded-2xl border p-3.5 space-y-2.5 transition-all ${
                isDraggingThis
                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 opacity-50 scale-[0.99] shadow-md ring-2 ring-indigo-400'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
              }`}
            >
              {/* TOP ROW: Topic Name, Drag, Color, SOW Picker, Unit Picker, Action Buttons */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                {/* Drag Handle & Topic Name */}
                <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                  <div className="flex items-center gap-1 shrink-0">
                    <div
                      draggable={true}
                      onDragStart={(e) => {
                        e.stopPropagation();
                        e.dataTransfer.setData('text/plain', idx.toString());
                        e.dataTransfer.effectAllowed = 'move';
                        setDraggedTopicIndex(idx);
                      }}
                      onDragEnd={(e) => {
                        e.stopPropagation();
                        setDraggedTopicIndex(null);
                      }}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-grab active:cursor-grabbing"
                      title="Click & drag handle to re-order topic"
                    >
                      <GripVertical className="w-4 h-4" />
                    </div>
                    
                    <div className="flex flex-col text-[10px] font-bold text-slate-400">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReorderTopics(idx, idx - 1);
                        }}
                        disabled={idx === 0}
                        className="p-0.5 hover:text-indigo-600 disabled:opacity-20 cursor-pointer transition-colors"
                        title="Move topic up"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReorderTopics(idx, idx + 1);
                        }}
                        disabled={idx === yearTopicsList.length - 1}
                        className="p-0.5 hover:text-indigo-600 disabled:opacity-20 cursor-pointer transition-colors"
                        title="Move topic down"
                      >
                        ▼
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    defaultValue={topic}
                    onDragStart={(e) => { e.stopPropagation(); }}
                    draggable={false}
                    onBlur={(e) => {
                      const val = e.target.value;
                      if (val && val !== topic) {
                        handleRenameTopic(topic, val);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = e.currentTarget.value;
                        if (val && val !== topic) {
                          handleRenameTopic(topic, val);
                        }
                      }
                    }}
                    className="font-extrabold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs w-full focus:ring-2 focus:ring-indigo-500"
                    title="Click to edit topic name"
                  />
                </div>

                {/* SOW & Unit Controls */}
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {/* Color Selector */}
                  <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 px-1">Colour:</span>
                    <div className="flex items-center gap-1">
                      {COLOR_PRESETS.map(p => {
                        const isSelected = currentColor === p.value;
                        return (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => handleUpdateTopicColor(topic, p.value)}
                            title={`Customise topic colour: ${p.label}`}
                            className={`w-3.5 h-3.5 rounded-full transition-all cursor-pointer ${p.dot} ${
                              isSelected ? 'ring-2 ring-indigo-600 ring-offset-1 dark:ring-offset-slate-900 scale-125 z-10' : 'opacity-70 hover:opacity-100 hover:scale-110'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Scheme of Work Link Dropdown */}
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">SOW:</span>
                    <select
                      value={validAssignedSowId}
                      onChange={(e) => {
                        const newSowId = e.target.value;
                        const targetBlock = allSowBlocks.find(b => b.id === newSowId);
                        const firstUnit = targetBlock?.schemeOfWorkData?.units?.[0];
                        handleAssignTopicSow(topic, newSowId, firstUnit?.id || '');
                      }}
                      className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-200 max-w-[200px] truncate cursor-pointer"
                      title="Link to Scheme of Work widget"
                    >
                      <option value="">-- No SOW Linked --</option>
                      {recBlocks.length > 0 && (
                        <optgroup label={`🎯 ${currentYearData.yearTitle || 'This Year Group'}`}>
                          {recBlocks.map(b => (
                            <option key={b.id} value={b.id}>
                              {getSowLabel(b)}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {otherBlocks.length > 0 && (
                        <optgroup label="📁 Other Year Groups & SOWs">
                          {otherBlocks.map(b => (
                            <option key={b.id} value={b.id}>
                              {getSowLabel(b)}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>

                  {/* Unit within Scheme of Work Dropdown */}
                  {validAssignedSowId && sowUnits.length > 0 && (
                    <div className="flex items-center gap-1 bg-indigo-50/70 dark:bg-indigo-950/40 p-1 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60">
                      <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 px-1">Unit in SOW:</span>
                      <select
                        value={selectedUnitId}
                        onChange={(e) => {
                          const unitId = e.target.value;
                          if (handleAssignTopicSowUnit) {
                            handleAssignTopicSowUnit(topic, unitId);
                          } else {
                            handleAssignTopicSow(topic, validAssignedSowId, unitId);
                          }
                        }}
                        className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-700 rounded-lg px-2 py-1 text-xs font-bold text-indigo-900 dark:text-indigo-200 max-w-[210px] truncate cursor-pointer focus:ring-2 focus:ring-indigo-500 shadow-3xs"
                        title="Select the specific unit/topic within this Scheme of Work"
                      >
                        {sowUnits.map(u => (
                          <option key={u.id} value={u.id}>
                            {u.unitTitle || u.topicName || 'Unit'} ({u.lessons?.length || 0} wks)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Open / Create SOW Button */}
                  <button
                    type="button"
                    onClick={() => handleCreateAndOpenSow(topic)}
                    className="px-2.5 py-1 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white rounded-lg text-[11px] font-extrabold shadow-xs transition-all cursor-pointer flex items-center gap-1 shrink-0 hover:scale-105 active:scale-95"
                    title={assignedSowId ? 'Open linked Scheme of Work editor' : 'Create a dedicated Scheme of Work for this topic'}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{assignedSowId ? 'Open SOW' : 'Create SOW'}</span>
                  </button>

                  {/* Delete Topic Button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteTopic(topic)}
                    className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Delete topic"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* BOTTOM ROW: Direct Week Link Sync Status & Quick Add Weeks Button */}
              {validAssignedSowId && selectedUnit && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2">
                    {weeksDifference === 0 ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Direct Link In Sync: Year Plan ({yearPlanWeeks} wks) = SOW ({sowWeeks} wks)</span>
                      </span>
                    ) : weeksDifference > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                        <span>Year Plan allocated {yearPlanWeeks} weeks, but SOW only has {sowWeeks} weeks ({weeksDifference} missing in SOW)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-800">
                        <Info className="w-3.5 h-3.5 text-sky-500" />
                        <span>Year Plan allocated {yearPlanWeeks} weeks | SOW has {sowWeeks} weeks ({Math.abs(weeksDifference)} extra in SOW)</span>
                      </span>
                    )}
                  </div>

                  {/* One-Click Action: Create Missing Weeks in SOW */}
                  {weeksDifference > 0 && handleAddWeeksToSowUnit && (
                    <button
                      type="button"
                      onClick={() => handleAddWeeksToSowUnit(topic, assignedSowId, selectedUnitId, weeksDifference)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-extrabold text-[11px] rounded-lg shadow-xs transition-all cursor-pointer border border-amber-600/30"
                      title={`Automatically append ${weeksDifference} missing week(s) to this unit in the Scheme of Work`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create {weeksDifference} More Week{weeksDifference === 1 ? '' : 's'} in Scheme of Work</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
