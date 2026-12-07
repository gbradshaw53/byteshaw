import { YearPlannerData, CurriculumBlock } from '../../../../types';
import { appAlert } from '../../../../utils/appDialog';

/**
 * Topic-to-Scheme-of-Work linking (assign/chain/auto-link) for the Year
 * Planner — split out of useYearPlannerSowActions.ts (which had grown
 * past 500 lines) to keep that file to SOW widget creation/deletion.
 */
export function useYearPlannerSowLinking(
  block: any,
  onUpdateBlock: (updated: any) => void,
  data: YearPlannerData,
  yearPlannerMap: Record<string, any>,
  currentYearData: any,
  selectedYearKey: string,
  yearTopicsList: Array<{ title: string; color: string; sowWidgetId?: string }>,
  allBlocks: CurriculumBlock[]
) {
  const handleAssignTopicSow = (topicTitle: string, sowWidgetId: string, unitId?: string) => {
    const updatedTopicSowMap = { ...(currentYearData.topicSowMap || {}) };
    const updatedTopicSowChain = { ...(currentYearData.topicSowChain || {}) };
    const updatedTopicSowUnitMap = { ...(currentYearData.topicSowUnitMap || {}) };

    if (sowWidgetId) {
      updatedTopicSowMap[topicTitle] = sowWidgetId;
      if (typeof unitId === 'string') {
        if (unitId) {
          updatedTopicSowUnitMap[topicTitle] = unitId;
        } else {
          delete updatedTopicSowUnitMap[topicTitle];
        }
      }
      // Keep chain matching primary sow
      if (updatedTopicSowChain[topicTitle]) {
        updatedTopicSowChain[topicTitle] = [sowWidgetId];
      }
    } else {
      delete updatedTopicSowMap[topicTitle];
      delete updatedTopicSowUnitMap[topicTitle];
      delete updatedTopicSowChain[topicTitle];
    }

    const updatedTopics = yearTopicsList.map(t => {
      const title = typeof t === 'string' ? t : t.title;
      if (title === topicTitle) {
        return typeof t === 'string' ? { title: t, sowWidgetId: sowWidgetId || undefined } : { ...t, sowWidgetId: sowWidgetId || undefined };
      }
      return t;
    });

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: updatedTopics,
            topicSowMap: updatedTopicSowMap,
            topicSowChain: updatedTopicSowChain,
            topicSowUnitMap: updatedTopicSowUnitMap,
          }
        }
      }
    });
  };

  // Sets (or clears, given []) the ordered chain of SOWs a topic pulls its
  // sequential lessons from — the "Link SOW" dropdown becoming a multi-item
  // list in the Topic Manager for a topic that needs lesson 2+ to come from
  // a different Scheme of Work than lesson 1. topicSowMap[topic] is kept
  // mirroring chain[0] throughout (same reasoning as handleAssignTopicSow's
  // comment above: every older read site — the dropdown's own displayed
  // value, handleCreateAndOpenSow's "Open SOW" lookup, the What Now widget —
  // checks topicSowMap first and would otherwise silently miss a
  // chain-only topic).
  const handleAssignTopicSowChain = (topicTitle: string, chain: string[]) => {
    const cleanChain = chain.filter(Boolean);

    const updatedTopicSowChain = { ...(currentYearData.topicSowChain || {}) };
    if (cleanChain.length > 1) {
      updatedTopicSowChain[topicTitle] = cleanChain;
    } else {
      delete updatedTopicSowChain[topicTitle];
    }

    const primarySowId = cleanChain[0] || '';
    const updatedTopicSowMap = { ...(currentYearData.topicSowMap || {}) };
    if (primarySowId) {
      updatedTopicSowMap[topicTitle] = primarySowId;
    } else {
      delete updatedTopicSowMap[topicTitle];
    }

    const updatedTopics = yearTopicsList.map(t => t.title === topicTitle ? { ...t, sowWidgetId: primarySowId || undefined } : t);

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: updatedTopics,
            topicSowMap: updatedTopicSowMap,
            topicSowChain: updatedTopicSowChain
          }
        }
      }
    });
  };

  const handleAssignTopicSowUnit = (topicTitle: string, unitId: string) => {
    const updatedTopicSowUnitMap = { ...(currentYearData.topicSowUnitMap || {}) };
    if (unitId) {
      updatedTopicSowUnitMap[topicTitle] = unitId;
    } else {
      delete updatedTopicSowUnitMap[topicTitle];
    }

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topicSowUnitMap: updatedTopicSowUnitMap
          }
        }
      }
    });
  };

  const handleAutoLinkTopics = () => {
    const sowBlocks = allBlocks.filter(b => b.type === 'scheme_of_work');
    if (sowBlocks.length === 0) {
      void appAlert('No Scheme of Work widgets found in this section.');
      return;
    }

    let linkedCount = 0;
    const updatedTopicSowMap = { ...(currentYearData.topicSowMap || {}) };
    const updatedTopicSowChain = { ...(currentYearData.topicSowChain || {}) };
    const updatedTopics = yearTopicsList.map(t => {
      const topicStr = (typeof t === 'string' ? t : t?.title || '').trim();
      const topicLower = topicStr.toLowerCase();
      const match = sowBlocks.find(b => {
        const bTitle = (b.title || '').toLowerCase();
        return topicLower && bTitle && (bTitle.includes(topicLower) || topicLower.includes(bTitle));
      });
      if (match) {
        linkedCount++;
        // See handleAssignTopicSow — topicSowMap is what read-sites check first.
        updatedTopicSowMap[topicStr] = match.id;
        if (updatedTopicSowChain[topicStr]?.length > 1) {
          updatedTopicSowChain[topicStr] = [match.id, ...updatedTopicSowChain[topicStr].slice(1)];
        }
        return typeof t === 'string' ? { title: t, sowWidgetId: match.id } : { ...t, sowWidgetId: match.id };
      }
      return t;
    });

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        yearPlanners: {
          ...yearPlannerMap,
          [selectedYearKey]: {
            ...currentYearData,
            topics: updatedTopics,
            topicSowMap: updatedTopicSowMap,
            topicSowChain: updatedTopicSowChain
          }
        }
      }
    });

    void appAlert(`Auto-linked ${linkedCount} topic(s) to matching Scheme of Work widgets!`);
  };

  return {
    handleAssignTopicSow,
    handleAssignTopicSowChain,
    handleAssignTopicSowUnit,
    handleAutoLinkTopics,
  };
}
