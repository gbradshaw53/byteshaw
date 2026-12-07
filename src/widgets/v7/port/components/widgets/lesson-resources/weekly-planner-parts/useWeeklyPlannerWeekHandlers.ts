/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CurriculumBlock, WeeklyPlannerWeek } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';

export function useWeeklyPlannerWeekHandlers(
  block: CurriculumBlock,
  isTeacherMode: boolean,
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void,
  state: WeeklyPlannerState,
) {
  const {
    activePlannerWeekId, setActivePlannerWeekId, setActiveTermId, setEditTab,
    draggedWeekIndex, setDraggedWeekIndex, dragOverWeekIndex, setDragOverWeekIndex,
  } = state;

  const handleWeekDoubleClick = (week: WeeklyPlannerWeek) => {
    if (isTeacherMode) {
      const event = new CustomEvent('trigger-edit-block', { detail: { blockId: block.id } });
      window.dispatchEvent(event);
    }
    setEditTab('weeks');
    if (week.termId) {
      setActiveTermId(week.termId);
    }
    setActivePlannerWeekId(week.id);
  };

  // --- Helper state updates to keep it self contained ---
  const handleAddPlannerWeek = () => {
    if (!block.weeklyPlannerData) return;
    const newWeek: WeeklyPlannerWeek = {
      id: `wp-w-${Date.now()}`,
      weekNumber: block.weeklyPlannerData.weeks.length + 1,
      title: 'New Week Focus',
      objectives: 'Specify core weekly target and milestone outcomes.',
      items: [],
    };
    const weeks = [...block.weeklyPlannerData.weeks, newWeek];
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks,
      },
    });
    if (!activePlannerWeekId) {
      setActivePlannerWeekId(newWeek.id);
    }
  };

  const handleUpdatePlannerWeek = (weekId: string, updatedFields: Partial<WeeklyPlannerWeek>) => {
    if (!block.weeklyPlannerData) return;
    let weeks = block.weeklyPlannerData.weeks.map(w => {
      if (w.id === weekId) {
        return { ...w, ...updatedFields };
      }
      return w;
    });

    // Auto-sort/group weeks if topicId or termId changed
    if (updatedFields.topicId !== undefined && block.weeklyPlannerData.useTopics && block.weeklyPlannerData.topics?.length) {
      const topics = block.weeklyPlannerData.topics;
      const grouped: WeeklyPlannerWeek[] = [];
      topics.forEach(top => {
        grouped.push(...weeks.filter(w => w.topicId === top.id));
      });
      grouped.push(...weeks.filter(w => !w.topicId || !topics.some(t => t.id === w.topicId)));
      weeks = grouped;
    } else if (updatedFields.termId !== undefined && block.weeklyPlannerData.useTerms && block.weeklyPlannerData.terms?.length) {
      const terms = block.weeklyPlannerData.terms;
      const grouped: WeeklyPlannerWeek[] = [];
      terms.forEach(term => {
        grouped.push(...weeks.filter(w => w.termId === term.id));
      });
      grouped.push(...weeks.filter(w => !w.termId || !terms.some(t => t.id === w.termId)));
      weeks = grouped;
    }

    // Recalculate sequential week numbers
    const updatedWeeks = weeks.map((w, index) => ({
      ...w,
      weekNumber: index + 1
    }));

    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks: updatedWeeks,
      },
    });
  };

  const handleMovePlannerWeekUp = (weekId: string) => {
    if (!block.weeklyPlannerData) return;
    const idx = block.weeklyPlannerData.weeks.findIndex(w => w.id === weekId);
    if (idx <= 0) return;
    const weeks = [...block.weeklyPlannerData.weeks];
    const temp = weeks[idx];
    weeks[idx] = weeks[idx - 1];
    weeks[idx - 1] = temp;

    // Recalculate sequential week numbers
    const updatedWeeks = weeks.map((w, index) => ({
      ...w,
      weekNumber: index + 1
    }));

    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks: updatedWeeks,
      },
    });
  };

  const handleMovePlannerWeekDown = (weekId: string) => {
    if (!block.weeklyPlannerData) return;
    const idx = block.weeklyPlannerData.weeks.findIndex(w => w.id === weekId);
    if (idx < 0 || idx === block.weeklyPlannerData.weeks.length - 1) return;
    const weeks = [...block.weeklyPlannerData.weeks];
    const temp = weeks[idx];
    weeks[idx] = weeks[idx + 1];
    weeks[idx + 1] = temp;

    // Recalculate sequential week numbers
    const updatedWeeks = weeks.map((w, index) => ({
      ...w,
      weekNumber: index + 1
    }));

    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks: updatedWeeks,
      },
    });
  };

  const handleDeletePlannerWeek = (weekId: string) => {
    if (!block.weeklyPlannerData) return;
    const weeks = block.weeklyPlannerData.weeks.filter(w => w.id !== weekId);

    // Recalculate sequential week numbers
    const updatedWeeks = weeks.map((w, index) => ({
      ...w,
      weekNumber: index + 1
    }));

    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks: updatedWeeks,
      },
    });
    if (activePlannerWeekId === weekId && updatedWeeks.length > 0) {
      setActivePlannerWeekId(updatedWeeks[0].id);
    }
  };

  // Drag and Drop Handlers for Weeks
  const handleContainerDragStart = (e: React.DragEvent) => {
    const target = e.target as HTMLElement;
    const isWeekRow = target.closest('[data-week-drag-handle]');
    if (!isWeekRow || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleWeekDragStart = (e: React.DragEvent, index: number) => {
    e.stopPropagation();
    setDraggedWeekIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // Firefox compatibility
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleWeekDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedWeekIndex !== index && dragOverWeekIndex !== index) {
      setDragOverWeekIndex(index);
    }
  };

  const handleWeekDragEnd = (e?: React.DragEvent) => {
    if (e) e.stopPropagation();
    setDraggedWeekIndex(null);
    setDragOverWeekIndex(null);
  };

  const handleWeekDrop = (
    e: React.DragEvent, 
    targetIndex: number, 
    targetTopicId?: string | null, 
    targetTermId?: string | null
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggedWeekIndex === null) {
      setDraggedWeekIndex(null);
      setDragOverWeekIndex(null);
      return;
    }

    if (!block.weeklyPlannerData) return;
    const weeks = [...block.weeklyPlannerData.weeks];
    const draggedWeek = { ...weeks[draggedWeekIndex] };

    let changed = false;

    if (targetTopicId !== undefined) {
      const newTopicId = targetTopicId === 'unassigned' ? undefined : targetTopicId || undefined;
      if (draggedWeek.topicId !== newTopicId) {
        draggedWeek.topicId = newTopicId;
        changed = true;
      }
    }

    if (targetTermId !== undefined) {
      const newTermId = targetTermId === 'unassigned' ? undefined : targetTermId || undefined;
      if (draggedWeek.termId !== newTermId) {
        draggedWeek.termId = newTermId;
        changed = true;
      }
    }

    if (draggedWeekIndex !== targetIndex) {
      weeks.splice(draggedWeekIndex, 1);
      weeks.splice(targetIndex, 0, draggedWeek);
      changed = true;
    } else if (changed) {
      weeks[draggedWeekIndex] = draggedWeek;
    }

    if (!changed) {
      setDraggedWeekIndex(null);
      setDragOverWeekIndex(null);
      return;
    }

    // Recalculate sequential week numbers
    const updatedWeeks = weeks.map((w, index) => ({
      ...w,
      weekNumber: index + 1
    }));

    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks: updatedWeeks,
      },
    });

    setDraggedWeekIndex(null);
    setDragOverWeekIndex(null);
  };

  return {
    handleWeekDoubleClick, handleAddPlannerWeek, handleUpdatePlannerWeek,
    handleMovePlannerWeekUp, handleMovePlannerWeekDown, handleDeletePlannerWeek,
    handleContainerDragStart, handleWeekDragStart, handleWeekDragOver,
    handleWeekDragEnd, handleWeekDrop,
  };
}

export type WeeklyPlannerWeekHandlers = ReturnType<typeof useWeeklyPlannerWeekHandlers>;
