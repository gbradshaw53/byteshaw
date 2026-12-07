import { YearPlannerData, YearPlannerWeek, SectionConfig } from '../../../../types';
import { computeMissingWeeks } from './yearPlannerWeekGeneration';
import { getWeekTopics } from './yearPlannerUtils';

/**
 * Week CRUD (add/update/delete/reorder/toggle-topic/fill-remaining/apply-
 * AI-plan/apply-batch-topic) for the Year Planner — split out of
 * useYearPlannerEditorActions.ts (which had grown past 500 lines) to keep
 * that file to topic CRUD and top-level state.
 */
export function useYearPlannerWeekActions(
  block: any,
  onUpdateBlock: (updated: any) => void,
  data: YearPlannerData,
  yearPlannerMap: Record<string, any>,
  currentYearData: any,
  selectedYearKey: string,
  terms: any[],
  currentTerm: any,
  sections: SectionConfig[],
  yearTopicsList: Array<{ title: string; color: string; sowWidgetId?: string }>,
  batchTopic: string,
  batchStartWeek: number,
  batchEndWeek: number
) {
  const handleUpdateWeek = (weekId: string, field: keyof YearPlannerWeek, value: any) => {
    if (!currentTerm) return;
    const updatedWeeks = currentTerm.weeks.map((w: any) => w.id === weekId ? { ...w, [field]: value } : w);
    const updatedTerms = terms.map(t => t.id === currentTerm.id ? { ...t, weeks: updatedWeeks } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            terms: updatedTerms
          }
        }
      }
    });
  };

  // Toggles one topic on/off a week, allowing more than one topic to be
  // assigned at once. `topic` (the legacy single-topic field, still read by
  // the Table/Matrix/Cards views and PDF/print exports for their visual
  // Toggles or adds/removes topic occurrences on a week, supporting multiple
  // lessons of the same topic in a single week (e.g. Lesson 1 & Lesson 2).
  const handleToggleWeekTopic = (
    weekId: string,
    topicName: string,
    action?: 'add' | 'remove' | 'removeIndex',
    index?: number
  ) => {
    if (!currentTerm || !topicName) return;
    const updatedWeeks = currentTerm.weeks.map((w: any) => {
      if (w.id !== weekId) return w;
      const current = getWeekTopics(w);
      let nextTopics: string[];

      if (action === 'removeIndex' && typeof index === 'number') {
        nextTopics = current.filter((_, i) => i !== index);
      } else if (action === 'add') {
        nextTopics = [...current, topicName];
      } else if (action === 'remove') {
        const lastIdx = current.lastIndexOf(topicName);
        nextTopics = lastIdx >= 0 ? current.filter((_, i) => i !== lastIdx) : current;
      } else {
        // Default toggle
        nextTopics = current.includes(topicName)
          ? current.filter(t => t !== topicName)
          : [...current, topicName];
      }

      return { ...w, topics: nextTopics, topic: nextTopics[0] || '' };
    });
    const updatedTerms = terms.map(t => t.id === currentTerm.id ? { ...t, weeks: updatedWeeks } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            terms: updatedTerms
          }
        }
      }
    });
  };

  const handleAddWeek = () => {
    if (!currentTerm) return;
    const newWeekNumber = currentTerm.weeks.length > 0 ? Math.max(...currentTerm.weeks.map((w: any) => w.weekNumber)) + 1 : 1;
    const newWeek: YearPlannerWeek = {
      id: `yw-${Date.now()}`,
      weekNumber: newWeekNumber,
      title: `Week ${newWeekNumber}: New Topic`,
      topic: 'Core Curriculum',
      objectives: 'Enter learning objectives here...',
      activities: 'Enter lesson activities here...',
      assessment: ''
    };

    const updatedTerms = terms.map(t => t.id === currentTerm.id ? { ...t, weeks: [...t.weeks, newWeek] } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            terms: updatedTerms
          }
        }
      }
    });
  };

  // Blank weeks stop wherever a teacher last clicked "+ Add Week" — nothing
  // otherwise prompts them toward the term's real length, so a term half
  // filled in (e.g. stopping right at the half-term break) looks identical
  // to a genuinely short term everywhere that reads `weeks.length` (the
  // Matrix view, printing, "What Now?"), silently dropping every week after
  // whatever point data entry stopped. Tops the term up to the teaching
  // week count School Settings' own configured dates define — see
  // computeMissingWeeks for the full rationale.
  const handleFillRemainingWeeks = () => {
    if (!currentTerm) return;
    const newWeeks = computeMissingWeeks(currentTerm, data, sections);
    if (newWeeks.length === 0) return;

    const updatedTerms = terms.map(t => t.id === currentTerm.id ? { ...t, weeks: [...t.weeks, ...newWeeks] } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            terms: updatedTerms
          }
        }
      }
    });
  };

  const handleDeleteWeek = (weekId: string) => {
    if (!currentTerm) return;
    const updatedWeeks = currentTerm.weeks.filter((w: any) => w.id !== weekId).map((w: any, idx: number) => ({ ...w, weekNumber: idx + 1 }));
    const updatedTerms = terms.map(t => t.id === currentTerm.id ? { ...t, weeks: updatedWeeks } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            terms: updatedTerms
          }
        }
      }
    });
  };

  const handleMoveWeek = (index: number, direction: 'up' | 'down') => {
    if (!currentTerm) return;
    const weeks = [...currentTerm.weeks];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= weeks.length) return;

    const temp = weeks[index];
    weeks[index] = weeks[targetIndex];
    weeks[targetIndex] = temp;

    const reindexedWeeks = weeks.map((w, idx) => ({ ...w, weekNumber: idx + 1 }));
    const updatedTerms = terms.map(t => t.id === currentTerm.id ? { ...t, weeks: reindexedWeeks } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            terms: updatedTerms
          }
        }
      }
    });
  };

  // Applies AI-suggested topics + a week-by-week plan in a single update —
  // deliberately not built out of repeated handleAddTopic/handleUpdateWeek
  // calls, which would each read the same not-yet-updated currentYearData/
  // terms closures and clobber one another instead of composing.
  // weekUpdates targets weeks by id (from YearPlannerAiSuggestModal's
  // per-row toggles, so a teacher can skip weeks they don't want touched)
  // rather than assuming array order/position.
  const handleApplyAiWeekPlan = (payload: {
    newTopics: { title: string; color: string }[];
    weekUpdates: { weekId: string; topic: string; title: string; objectives: string; activities: string; assessment: string }[];
  }) => {
    if (!currentTerm) return;

    const existingTitles = new Set(yearTopicsList.map(t => (t.title || '').toLowerCase()));
    const mergedTopics = [
      ...yearTopicsList,
      ...payload.newTopics.filter(t => t.title && !existingTitles.has((t.title || '').toLowerCase())),
    ];

    const updatesById = new Map(payload.weekUpdates.map(u => [u.weekId, u]));
    const updatedWeeks = currentTerm.weeks.map((w: any) => {
      const u = updatesById.get(w.id);
      if (!u) return w;
      return {
        ...w,
        topic: u.topic,
        topics: [u.topic],
        title: u.title,
        objectives: u.objectives,
        activities: u.activities,
        assessment: u.assessment,
      };
    });
    const updatedTerms = terms.map(t => t.id === currentTerm.id ? { ...t, weeks: updatedWeeks } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: mergedTopics,
            terms: updatedTerms
          }
        }
      }
    });
  };

  const handleApplyBatchTopic = () => {
    if (!currentTerm || !batchTopic) return;
    // Adds batchTopic to each week in range alongside whatever topics it
    // already has, rather than replacing them — so applying a second topic
    // across an overlapping range doesn't wipe out the first one.
    const updatedWeeks = currentTerm.weeks.map((w: any) => {
      if (w.weekNumber >= batchStartWeek && w.weekNumber <= batchEndWeek) {
        const current = getWeekTopics(w);
        const nextTopics = current.includes(batchTopic) ? current : [...current, batchTopic];
        return { ...w, topics: nextTopics, topic: nextTopics[0] || '' };
      }
      return w;
    });

    const updatedTerms = terms.map(t => t.id === currentTerm.id ? { ...t, weeks: updatedWeeks } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            terms: updatedTerms
          }
        }
      }
    });
  };

  return {
    handleUpdateWeek,
    handleToggleWeekTopic,
    handleAddWeek,
    handleFillRemainingWeeks,
    handleDeleteWeek,
    handleMoveWeek,
    handleApplyAiWeekPlan,
    handleApplyBatchTopic,
  };
}
