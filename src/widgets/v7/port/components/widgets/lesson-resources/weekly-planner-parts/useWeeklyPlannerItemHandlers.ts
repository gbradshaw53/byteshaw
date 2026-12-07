/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, WeeklyPlannerItem } from '../../../../types';

export function useWeeklyPlannerItemHandlers(
  block: CurriculumBlock,
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void,
) {
  const handleAddPlannerItem = (weekId: string) => {
    if (!block.weeklyPlannerData) return;
    const newItem: WeeklyPlannerItem = {
      id: `wp-i-${Date.now()}`,
      day: 'Monday Session',
      title: 'Active Learning Task',
      description: 'Describe standard pupil action or interactive challenge.',
    };
    const weeks = block.weeklyPlannerData.weeks.map(w => {
      if (w.id === weekId) {
        return { ...w, items: [...w.items, newItem] };
      }
      return w;
    });
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks,
      },
    });
  };

  const handleUpdatePlannerItem = (weekId: string, itemId: string, updatedFields: Partial<WeeklyPlannerItem>) => {
    if (!block.weeklyPlannerData) return;
    const weeks = block.weeklyPlannerData.weeks.map(w => {
      if (w.id === weekId) {
        const items = w.items.map(item => {
          if (item.id === itemId) {
            return { ...item, ...updatedFields };
          }
          return item;
        });
        return { ...w, items };
      }
      return w;
    });
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks,
      },
    });
  };

  const handleDeletePlannerItem = (weekId: string, itemId: string) => {
    if (!block.weeklyPlannerData) return;
    const weeks = block.weeklyPlannerData.weeks.map(w => {
      if (w.id === weekId) {
        return { ...w, items: w.items.filter(item => item.id !== itemId) };
      }
      return w;
    });
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks,
      },
    });
  };

  const handleMovePlannerItem = (weekId: string, itemId: string, direction: 'up' | 'down') => {
    if (!block.weeklyPlannerData) return;
    const weeks = block.weeklyPlannerData.weeks.map(w => {
      if (w.id === weekId) {
        const items = [...w.items];
        const idx = items.findIndex(item => item.id === itemId);
        if (idx === -1) return w;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= items.length) return w;
        const temp = items[idx];
        items[idx] = items[targetIdx];
        items[targetIdx] = temp;
        return { ...w, items };
      }
      return w;
    });
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        weeks,
      },
    });
  };

  if (!block.weeklyPlannerData) {
    return null;
  }

  return {
    handleAddPlannerItem, handleUpdatePlannerItem, handleDeletePlannerItem, handleMovePlannerItem,
  };
}

export type WeeklyPlannerItemHandlers = ReturnType<typeof useWeeklyPlannerItemHandlers>;
