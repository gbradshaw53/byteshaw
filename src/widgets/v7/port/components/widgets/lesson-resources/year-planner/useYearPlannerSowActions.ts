import { useState } from 'react';
import { YearPlannerData, CurriculumBlock, SectionConfig } from '../../../../types';
import { createBlankSowBlock } from './yearPlannerUtils';
import { createDefaultBlock } from '../../../../utils/defaultBlockFactory';
import { useYearPlannerSowLinking } from './useYearPlannerSowLinking';

// Every new/relinked SOW widget lands in this subSection so they're grouped
// together under one category, rather than scattered under whatever
// subSection happened to be active elsewhere.
export const SOW_DEFAULT_SUBSECTION = 'Planning';

/**
 * Everything to do with linking, creating, toggling and deleting Scheme of
 * Work widgets from the Year Planner — split out of useYearPlannerEditorActions.ts
 * (which had grown past 500 lines) to keep that file to topic/week CRUD only.
 */
export function useYearPlannerSowActions(
  block: any,
  onUpdateBlock: (updated: any) => void,
  data: YearPlannerData,
  yearPlannerMap: Record<string, any>,
  currentYearData: any,
  selectedYearKey: string,
  yearTopicsList: Array<{ title: string; color: string; sowWidgetId?: string }>,
  allBlocks: CurriculumBlock[],
  sections: SectionConfig[],
  curriculumActions: {
    handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void;
    handleUpdateBlockAnywhere?: (blockId: string, updatedBlock: CurriculumBlock) => void;
    handleDeleteBlockAnywhere?: (blockId: string) => void;
  } | undefined,
  /** The section (year group page id) this Year Planner widget itself lives on. */
  sectionId?: string,
  /** Initial mode for the SOW modal — the settings editor opens straight into
   * editing ('editor', the default), while the read-only view mode opens a
   * preview first ('preview'). */
  initialSowModalMode: 'editor' | 'preview' = 'editor'
) {
  const [activeSowModal, setActiveSowModal] = useState<{ topic: string; block: CurriculumBlock } | null>(null);
  const [sowModalMode, setSowModalMode] = useState<'editor' | 'preview'>(initialSowModalMode);

  const {
    handleAssignTopicSow,
    handleAssignTopicSowChain,
    handleAssignTopicSowUnit,
    handleAutoLinkTopics,
  } = useYearPlannerSowLinking(
    block, onUpdateBlock, data, yearPlannerMap, currentYearData, selectedYearKey, yearTopicsList, allBlocks
  );

  const handleAddWeeksToSowUnit = (topicTitle: string, sowBlockId: string, unitId: string, countToAdd: number) => {
    if (countToAdd <= 0) return;

    let sowBlock = allBlocks.find(b => b.id === sowBlockId && b.type === 'scheme_of_work');
    if (!sowBlock && data.embeddedSowBlocks?.[topicTitle]) {
      sowBlock = data.embeddedSowBlocks[topicTitle] as CurriculumBlock;
    }
    if (!sowBlock) return;

    const units = sowBlock.schemeOfWorkData?.units || [];
    const targetUnit = units.find(u => u.id === unitId) || units[0];

    const currentLessons = targetUnit?.lessons || [];
    const startLessonNum = currentLessons.length;
    const newLessons: any[] = [];

    for (let i = 1; i <= countToAdd; i++) {
      const lessonNum = startLessonNum + i;
      newLessons.push({
        id: `lesson_${Date.now()}_${lessonNum}_${Math.random().toString(36).substring(2, 7)}`,
        lessonNumber: `Lesson ${lessonNum}`,
        title: `${targetUnit ? targetUnit.unitTitle : topicTitle} - Week ${lessonNum}`,
        objectives: `Core learning objectives and concepts for Week ${lessonNum} of ${topicTitle}.`,
        resources: '',
        assessment: '',
        suggestedActivities: '',
        differentiationAndSupport: ''
      });
    }

    let updatedUnits: any[];
    if (targetUnit) {
      const updatedUnit = {
        ...targetUnit,
        duration: `${currentLessons.length + countToAdd} Weeks`,
        lessons: [...currentLessons, ...newLessons]
      };
      updatedUnits = units.map(u => u.id === targetUnit.id ? updatedUnit : u);
    } else {
      const newUnit = {
        id: `unit_${Date.now()}_1`,
        unitTitle: topicTitle,
        duration: `${countToAdd} Weeks`,
        lessons: newLessons
      };
      updatedUnits = [newUnit];
    }

    const updatedSowBlock: CurriculumBlock = {
      ...sowBlock,
      schemeOfWorkData: {
        ...(sowBlock.schemeOfWorkData || { title: sowBlock.title || 'Scheme of Work', units: [] }),
        units: updatedUnits
      }
    };

    if (curriculumActions?.handleUpdateBlockAnywhere && allBlocks.some(b => b.id === updatedSowBlock.id)) {
      curriculumActions.handleUpdateBlockAnywhere(updatedSowBlock.id, updatedSowBlock);
    }

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        embeddedSowBlocks: {
          ...(data.embeddedSowBlocks || {}),
          [topicTitle]: updatedSowBlock
        }
      }
    });

    if (activeSowModal && activeSowModal.block.id === updatedSowBlock.id) {
      setActiveSowModal({ ...activeSowModal, block: updatedSowBlock });
    }
  };

  const handleCreateAndOpenSow = (topicTitle: string) => {
    const assignedSowId = currentYearData?.topicSowMap?.[topicTitle] || (yearTopicsList.find(t => (typeof t === 'string' ? t : t.title) === topicTitle) as any)?.sowWidgetId;
    let sowBlock = assignedSowId ? allBlocks.find(b => b.id === assignedSowId && b.type === 'scheme_of_work') : null;

    // Was this topic's SOW only ever embedded (from before this widget-creation
    // fix existed, or because curriculumActions wasn't available at the time)?
    // Re-materialize it as a real widget below rather than leaving it stuck.
    let cameFromEmbeddedOnly = false;
    if (!sowBlock && data?.embeddedSowBlocks?.[topicTitle]) {
      sowBlock = data.embeddedSowBlocks[topicTitle] as CurriculumBlock;
      cameFromEmbeddedOnly = true;
    }

    if (!sowBlock) {
      sowBlock = allBlocks.find(b =>
        b.type === 'scheme_of_work' && (
          (b.title || '').toLowerCase().includes(topicTitle.toLowerCase()) ||
          topicTitle.toLowerCase().includes((b.title || '').toLowerCase())
        )
      ) || null;
    }

    let isNewlyCreated = false;
    if (!sowBlock) {
      sowBlock = createBlankSowBlock(topicTitle, currentYearData?.yearTitle || selectedYearKey);
      isNewlyCreated = true;

      onUpdateBlock({
        ...block,
        yearPlannerData: {
          ...data,
          embeddedSowBlocks: {
            ...(data.embeddedSowBlocks || {}),
            [topicTitle]: sowBlock
          },
          yearPlanners: {
            ...(data.yearPlanners || {}),
            [selectedYearKey]: {
              ...currentYearData,
              topicSowMap: {
                ...(currentYearData.topicSowMap || {}),
                [topicTitle]: sowBlock.id
              }
            }
          }
        }
      });
    }

    // Create the real widget whenever it doesn't exist yet — whether this SOW
    // was just created above, or it was already sitting as an embedded-only
    // stub from before this fix (cameFromEmbeddedOnly) that never got one.
    if ((isNewlyCreated || cameFromEmbeddedOnly) && !allBlocks.some(b => b.id === sowBlock!.id) && curriculumActions?.handleInsertBlockIntoPage) {
      const sowBlockWithSubSection = {
        ...sowBlock,
        subSection: SOW_DEFAULT_SUBSECTION
      };

      // Find the SectionConfig that matches the selected year key (the
      // pages are indexed by SectionConfig.id, not by the year key);
      // fall back to the section this Year Planner widget itself lives on
      // if no year-specific page matches.
      const targetYearGroup = sections.find(yg => yg.standardYear === selectedYearKey || yg.id === selectedYearKey);
      const targetId = targetYearGroup?.id || sectionId;
      if (targetId) {
        curriculumActions.handleInsertBlockIntoPage(sowBlockWithSubSection, targetId);
      }
    }

    setActiveSowModal({ topic: topicTitle, block: sowBlock });
  };

  const handleUpdateEmbeddedSowBlock = (updatedSowBlock: CurriculumBlock) => {
    if (!activeSowModal) return;
    setActiveSowModal({ ...activeSowModal, block: updatedSowBlock });

    onUpdateBlock({
      ...block,
      yearPlannerData: {
        ...data,
        embeddedSowBlocks: {
          ...(data.embeddedSowBlocks || {}),
          [activeSowModal.topic]: updatedSowBlock
        }
      }
    });

    // Also sync the real widget block in the curriculum pages (if it exists)
    // so edits made inside the year planner modal aren't lost when the SoW
    // is viewed or edited as a standalone widget elsewhere.
    if (curriculumActions?.handleUpdateBlockAnywhere && allBlocks.some(b => b.id === updatedSowBlock.id)) {
      curriculumActions.handleUpdateBlockAnywhere(updatedSowBlock.id, updatedSowBlock);
    }
  };

  // Creates a brand-new, standalone Scheme of Work widget from the "Schemes of
  // Work" tab (as opposed to handleCreateAndOpenSow, which creates one for a
  // specific topic). Lands it on the section this Year Planner widget itself
  // lives on, in the Planning subsection, so it's easy to find alongside it.
  const handleCreateStandaloneSow = (title: string) => {
    if (!title.trim()) return;
    if (!curriculumActions?.handleInsertBlockIntoPage) return;

    const targetId = sectionId || sections[0]?.id;
    if (!targetId) return;

    const newBlock = createDefaultBlock('scheme_of_work', SOW_DEFAULT_SUBSECTION);
    newBlock.title = title.trim();
    curriculumActions.handleInsertBlockIntoPage(newBlock, targetId);
  };

  // Toggles whether a Scheme of Work widget is visible to students/teachers
  // elsewhere in the curriculum, from the "Schemes of Work" tab.
  const handleToggleSowVisibility = (sowBlock: CurriculumBlock, makeAvailable: boolean) => {
    if (!curriculumActions?.handleUpdateBlockAnywhere) return;
    curriculumActions.handleUpdateBlockAnywhere(sowBlock.id, {
      ...sowBlock,
      isVisibleToStudents: makeAvailable,
      subSection: sowBlock.subSection || SOW_DEFAULT_SUBSECTION
    });
  };

  // Deletes a Scheme of Work widget from the "Schemes of Work" tab. Removes it
  // from wherever it lives on the curriculum pages AND scrubs it out of this
  // Year Planner's own embedded/linked references — otherwise a deleted SOW
  // keeps reappearing in the Topic Manager's dropdown (which falls back to
  // embeddedSowBlocks for anything not found in allBlocks) and stays linked
  // to whichever topic pointed at it.
  const handleDeleteSowEverywhere = (blockId: string) => {
    curriculumActions?.handleDeleteBlockAnywhere?.(blockId);

    const cleanedEmbedded = { ...(data.embeddedSowBlocks || {}) };
    let embeddedChanged = false;
    for (const [topicKey, embedded] of Object.entries(cleanedEmbedded)) {
      if ((embedded as CurriculumBlock)?.id === blockId) {
        delete cleanedEmbedded[topicKey];
        embeddedChanged = true;
      }
    }

    const rawYearPlanners = data.yearPlanners || {};
    const cleanedYearPlanners: typeof rawYearPlanners = { ...rawYearPlanners };
    let mapChanged = false;
    for (const [ygKey, ygData] of Object.entries(rawYearPlanners)) {
      const topicSowMap = (ygData as any)?.topicSowMap;
      const topicSowChain = (ygData as any)?.topicSowChain;
      const topics = (ygData as any)?.topics;
      let ygChanged = false;

      let newMap = topicSowMap;
      if (topicSowMap) {
        newMap = { ...topicSowMap };
        for (const [topic, sowId] of Object.entries(newMap)) {
          if (sowId === blockId) {
            delete newMap[topic];
            ygChanged = true;
          }
        }
      }

      // Deleting a chained SOW just drops it from that topic's chain,
      // rather than clearing the whole chain — the remaining SOWs still
      // pull lessons in the same relative order, just with one fewer link.
      // A chain left with 0-1 entries collapses back to a plain topicSowMap
      // entry (or none), same shape handleAssignTopicSowChain itself writes.
      let newChain = topicSowChain;
      if (topicSowChain) {
        newChain = { ...topicSowChain };
        for (const [topic, ids] of Object.entries(newChain)) {
          if (!Array.isArray(ids) || !ids.includes(blockId)) continue;
          ygChanged = true;
          const remaining = ids.filter((id) => id !== blockId);
          if (remaining.length > 1) {
            newChain[topic] = remaining;
          } else {
            delete newChain[topic];
            if (!newMap) newMap = { ...topicSowMap };
            if (remaining[0]) newMap[topic] = remaining[0];
            else delete newMap[topic];
          }
        }
      }

      let newTopics = topics;
      if (Array.isArray(topics)) {
        newTopics = topics.map((t: any) => t?.sowWidgetId === blockId ? { ...t, sowWidgetId: undefined } : t);
        if (newTopics.some((t: any, i: number) => t !== topics[i])) ygChanged = true;
      }

      if (ygChanged) {
        mapChanged = true;
        cleanedYearPlanners[ygKey] = { ...(ygData as any), topicSowMap: newMap, topicSowChain: newChain, topics: newTopics };
      }
    }

    if (embeddedChanged || mapChanged) {
      onUpdateBlock({
        ...block,
        yearPlannerData: {
          ...data,
          embeddedSowBlocks: cleanedEmbedded,
          yearPlanners: cleanedYearPlanners
        }
      });
    }
  };

  return {
    activeSowModal,
    setActiveSowModal,
    sowModalMode,
    setSowModalMode,
    handleAssignTopicSow,
    handleAssignTopicSowUnit,
    handleAssignTopicSowChain,
    handleAddWeeksToSowUnit,
    handleCreateAndOpenSow,
    handleUpdateEmbeddedSowBlock,
    handleAutoLinkTopics,
    handleCreateStandaloneSow,
    handleToggleSowVisibility,
    handleDeleteSowEverywhere,
  };
}
