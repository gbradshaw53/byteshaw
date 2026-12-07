import { YearPlannerData } from '../../../../types';
import { COLOR_PRESETS } from './YearPlannerTopicManager';
import { appConfirm } from '../../../../utils/appDialog';

/**
 * Topic list CRUD (add/rename/reorder/delete/recolor) for the Year
 * Planner — split out of useYearPlannerEditorActions.ts (which had grown
 * past 500 lines) to keep that file to week CRUD and top-level state.
 */
export function useYearPlannerTopicActions(
  block: any,
  onUpdateBlock: (updated: any) => void,
  data: YearPlannerData,
  yearPlannerMap: Record<string, any>,
  currentYearData: any,
  selectedYearKey: string,
  yearTopicsList: Array<{ title: string; color: string; sowWidgetId?: string }>,
  terms: any[]
) {
  const handleAddTopic = (topicName: string, colorPreset?: string) => {
    if (!topicName || !topicName.trim()) return;
    const cleanName = topicName.trim();
    const exists = yearTopicsList.some(t => (t.title || '').toLowerCase() === cleanName.toLowerCase());
    if (exists) return;

    const newTopic = {
      title: cleanName,
      color: colorPreset || COLOR_PRESETS[yearTopicsList.length % COLOR_PRESETS.length]?.value || 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40'
    };

    const updatedTopics = [...yearTopicsList, newTopic];

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: updatedTopics
          }
        }
      }
    });
  };

  const handleRenameTopic = (oldTitle: string, newTitle: string) => {
    if (!newTitle.trim() || oldTitle === newTitle) return;
    const trimmedNew = newTitle.trim();
    const updatedTopics = yearTopicsList.map(t => t.title === oldTitle ? { ...t, title: trimmedNew } : t);

    // Rename the topic everywhere it's assigned on a week — both the legacy
    // single `topic` field and inside the `topics` array, so a multi-topic
    // week doesn't end up with a stale name alongside the renamed one.
    const updatedTerms = terms.map(t => ({
      ...t,
      weeks: t.weeks.map((w: any) => {
        const hasOld = w.topic === oldTitle || (w.topics || []).includes(oldTitle);
        if (!hasOld) return w;
        const newTopics = w.topics ? w.topics.map((tp: string) => tp === oldTitle ? trimmedNew : tp) : undefined;
        return {
          ...w,
          topic: w.topic === oldTitle ? trimmedNew : w.topic,
          ...(newTopics ? { topics: newTopics } : {})
        };
      })
    }));

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: updatedTopics,
            terms: updatedTerms
          }
        }
      }
    });
  };

  const handleReorderTopics = (dragIndex: number, hoverIndex: number) => {
    const updated = [...yearTopicsList];
    const [moved] = updated.splice(dragIndex, 1);
    updated.splice(hoverIndex, 0, moved);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: updated
          }
        }
      }
    });
  };

  const handleDeleteTopic = async (topicTitle: string) => {
    if (!(await appConfirm(`Delete unit topic "${topicTitle}"?`))) return;
    const updatedTopics = yearTopicsList.filter(t => t.title !== topicTitle);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: updatedTopics
          }
        }
      }
    });
  };

  const handleUpdateTopicColor = (topicTitle: string, colorClass: string) => {
    const updatedTopics = yearTopicsList.map(t => t.title === topicTitle ? { ...t, color: colorClass } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: updatedTopics,
            topicColors: {
              ...(currentYearData?.topicColors || {}),
              [topicTitle]: colorClass
            }
          }
        }
      }
    });
  };

  return {
    handleAddTopic,
    handleRenameTopic,
    handleReorderTopics,
    handleDeleteTopic,
    handleUpdateTopicColor,
  };
}
