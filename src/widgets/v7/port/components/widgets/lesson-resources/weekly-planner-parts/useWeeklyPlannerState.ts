/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import React from 'react';
import { CurriculumBlock, WeeklyPlannerWeek, WeeklyPlannerItem, WeeklyPlannerTerm, WeeklyPlannerTopic } from '../../../../types';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../../utils/safeStorage';

/**
 * All local state, derived/memoized values, and the two block-normalisation
 * effects for WeeklyPlannerBlock, split out of the original monolithic
 * component. Returned as one bundle so the split-out handler hooks and
 * JSX sub-components can each take a single `state` prop.
 */
export function useWeeklyPlannerState(
  block: CurriculumBlock,
  isTeacherMode: boolean,
  isAdmin: boolean,
  isEditingSettings: boolean,
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void,
  allBlocks: CurriculumBlock[],
  getBlockPathInfo: (targetBlockId: string) => string,
) {
  const [activePlannerWeekId, setActivePlannerWeekId] = useState<string | null>(() => {
    if (block.weeklyPlannerData && block.weeklyPlannerData.weeks.length > 0) {
      return block.weeklyPlannerData.weeks[0].id;
    }
    return null;
  });

  const [activeTermId, setActiveTermId] = useState<string | null>(() => {
    if (block.weeklyPlannerData?.useTerms && block.weeklyPlannerData.terms && block.weeklyPlannerData.terms.length > 0) {
      const autumn1 = block.weeklyPlannerData.terms.find(t => 
        (t?.title?.toLowerCase() || '').includes('autumn term 1') || (t?.id?.toLowerCase() || '').includes('autumn-1')
      );
      if (autumn1) return autumn1.id;
      return block.weeklyPlannerData.terms[0].id;
    }
    return null;
  });

  const [activeTopicId, setActiveTopicId] = useState<string | null>(() => {
    if (block.weeklyPlannerData?.useTopics && block.weeklyPlannerData.topics && block.weeklyPlannerData.topics.length > 0) {
      return 'all';
    }
    return null;
  });

  // Auto-synchronize activeTermId and activeTopicId when activePlannerWeekId changes ONLY if a specific term/topic is explicitly being filtered
  React.useEffect(() => {
    if (activePlannerWeekId) {
      const selectedWeek = block.weeklyPlannerData?.weeks.find(w => w.id === activePlannerWeekId);
      if (selectedWeek) {
        if (block.weeklyPlannerData?.useTerms && selectedWeek.termId && activeTermId !== 'all' && activeTermId !== null && selectedWeek.termId !== activeTermId) {
          setActiveTermId(selectedWeek.termId);
        }
        if (block.weeklyPlannerData?.useTopics && selectedWeek.topicId && activeTopicId !== 'all' && activeTopicId !== null && selectedWeek.topicId !== activeTopicId) {
          setActiveTopicId(selectedWeek.topicId);
        }
      }
    }
  }, [activePlannerWeekId, block.weeklyPlannerData?.weeks, block.weeklyPlannerData?.useTerms, block.weeklyPlannerData?.useTopics, activeTermId, activeTopicId]);

  // Auto-initialize default topics if block has no topics or useTopics is undefined, or fix incorrect topic/term assignments
  React.useEffect(() => {
    if (block.weeklyPlannerData) {
      const data = block.weeklyPlannerData;
      const isTopicsUndefined = data.useTopics === undefined;
      const isTopicsEmpty = !data.topics || data.topics.length === 0;

      const getWeekNum = (w: WeeklyPlannerWeek, idx: number) => {
        if (typeof w.weekNumber === 'number' && w.weekNumber > 0) return w.weekNumber;
        if (w.title) {
          const match = w.title.match(/(?:Week|Wk|W)\s*(\d+)/i);
          if (match && match[1]) {
            const num = parseInt(match[1], 10);
            if (!isNaN(num) && num > 0) return num;
          }
        }
        return idx + 1;
      };

      const getExpectedTermId = (terms: WeeklyPlannerTerm[], weekNum: number) => {
        if (!terms || terms.length === 0) return undefined;
        const findTerm = (key: string) => terms.find(t => (t.id || '').toLowerCase().includes(key) || (t.title || '').toLowerCase().includes(key));
        if (terms.length >= 6 || findTerm('spring-2') || findTerm('spring term 2')) {
          if (weekNum <= 7) return findTerm('autumn-1')?.id || terms[0]?.id;
          if (weekNum <= 13) return findTerm('autumn-2')?.id || terms[1]?.id || terms[0]?.id;
          if (weekNum <= 19) return findTerm('spring-1')?.id || terms[2]?.id || terms[0]?.id;
          if (weekNum <= 25) return findTerm('spring-2')?.id || terms[3]?.id || terms[0]?.id;
          if (weekNum <= 31) return findTerm('summer-1')?.id || terms[4]?.id || terms[0]?.id;
          return findTerm('summer-2')?.id || terms[5]?.id || terms[terms.length - 1]?.id;
        }
        if (terms.length >= 3) {
          if (weekNum <= 13) return findTerm('autumn')?.id || terms[0]?.id;
          if (weekNum <= 25) return findTerm('spring')?.id || terms[1]?.id || terms[0]?.id;
          return findTerm('summer')?.id || terms[2]?.id || terms[terms.length - 1]?.id;
        }
        return terms[0]?.id;
      };

      // 1. If topics need initialization
      if ((isTopicsUndefined || data.useTopics) && isTopicsEmpty) {
        const defaultTopics: WeeklyPlannerTopic[] = [
          { id: 'topic-1', title: 'Topic 1: Fundamentals & Computer Systems', description: 'Core principles, digital representation, and computer systems.' },
          { id: 'topic-2', title: 'Topic 2: Algorithms & Programming Logic', description: 'Flowcharts, pseudocode, selection, iteration, and Python coding.' }
        ];

        const updatedWeeks = data.weeks.map((w, idx) => {
          const weekNum = getWeekNum(w, idx);
          const topicId = (weekNum >= 21 || idx >= 20) ? defaultTopics[1].id : defaultTopics[0].id;
          const termId = data.useTerms && data.terms ? getExpectedTermId(data.terms, weekNum) || w.termId : w.termId;
          return { ...w, topicId, termId };
        });

        onUpdateBlock({
          ...block,
          weeklyPlannerData: {
            ...data,
            useTopics: true,
            topics: defaultTopics,
            weeks: updatedWeeks,
          }
        });
        setActiveTopicId('all');
      } else {
        const hasTopics = data.useTopics && data.topics && data.topics.length >= 2;
        const topic1Id = hasTopics ? data.topics![0].id : null;
        const topic2Id = hasTopics ? data.topics![1].id : null;

        let needsChange = false;
        const updatedWeeks = data.weeks.map((w, idx) => {
          const weekNum = getWeekNum(w, idx);
          let newTopicId = w.topicId;
          let newTermId = w.termId;

          // Topic auto-correction for week >= 21
          if (hasTopics && (weekNum >= 21 || idx >= 20) && (w.topicId === topic1Id || !w.topicId)) {
            newTopicId = topic2Id!;
          }

          // Term auto-correction if terms enabled & 3+ terms configured
          if (data.useTerms && data.terms && data.terms.length >= 3) {
            const expectedTerm = getExpectedTermId(data.terms, weekNum);
            if (expectedTerm && (w.termId !== expectedTerm && (weekNum >= 20 || !w.termId))) {
              newTermId = expectedTerm;
            }
          }

          if (newTopicId !== w.topicId || newTermId !== w.termId) {
            needsChange = true;
            return { ...w, topicId: newTopicId, termId: newTermId };
          }
          return w;
        });

        if (needsChange) {
          onUpdateBlock({
            ...block,
            weeklyPlannerData: {
              ...data,
              weeks: updatedWeeks,
            }
          });
        }
      }
    }
  }, [block.weeklyPlannerData?.useTopics, block.weeklyPlannerData?.useTerms, block.weeklyPlannerData?.topics?.length, block.weeklyPlannerData?.terms?.length, block.weeklyPlannerData?.weeks]);

  const [completedPlannerItems, setCompletedPlannerItems] = useState<string[]>(() => {
    try {
      const saved = safeLocalStorageGet(`wp-completed-${block.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveCompletedItems = (items: string[]) => {
    setCompletedPlannerItems(items);
    if (items.length > 0) {
      safeLocalStorageSet(`wp-completed-${block.id}`, JSON.stringify(items));
    }
  };

  const [selectedLessonItem, setSelectedLessonItem] = useState<{ item: WeeklyPlannerItem; weekTitle: string } | null>(null);
  const [isPathView, setIsPathView] = useState<boolean>(false);
  const [isYearView, setIsYearView] = useState<boolean>(false);
  const [isReorderWeeksOpen, setIsReorderWeeksOpen] = useState<boolean>(false);
  
  // Teacher Settings Editor active tab
  const [editTab, setEditTab] = useState<'weeks' | 'settings'>('weeks');
  
  // HTML5 Drag and drop state for week reordering
  const [draggedWeekIndex, setDraggedWeekIndex] = useState<number | null>(null);
  const [dragOverWeekIndex, setDragOverWeekIndex] = useState<number | null>(null);

  // States for interactive folder widget selection modal
  const [linkingItemInfo, setLinkingItemInfo] = useState<{ weekId: string; itemId: string; title?: string; position?: { x: number; y: number } | null } | null>(null);
  const [selectedYgFolder, setSelectedYgFolder] = useState<string | null>(null);
  const [selectedSectionFolder, setSelectedSectionFolder] = useState<string | null>(null);

  // States for URL Overlay Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState('');
  const [selectedTitle, setSelectedTitle] = useState('');
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isTeacherExportModalOpen, setIsTeacherExportModalOpen] = useState(false);
  const [isEditTopicsOpen, setIsEditTopicsOpen] = useState(false);

  // Helper to parse path info: e.g., "[Year 7 > Algorithms]" into { yearGroup, subSection }
  const parsePathInfo = (pathStr: string) => {
    if (!pathStr) return { yearGroup: 'General Overview', subSection: 'General' };
    const cleaned = pathStr.replace(/^\[|\]$/g, ''); // "Year 7 > Algorithms"
    const parts = cleaned.split(' > ');
    const yearGroup = parts[0] || 'General Overview';
    const subSection = parts[1] || 'General';
    return { yearGroup, subSection };
  };

  // Memoized grouped blocks by Year Group folder and Section folder
  const availableBlocksGrouped = useMemo(() => {
    const groups: Record<string, Record<string, CurriculumBlock[]>> = {};
    
    allBlocks.forEach(b => {
      if (b.id === block.id) return; // Don't link to itself
      
      const pathInfo = getBlockPathInfo(b.id);
      const parsed = parsePathInfo(pathInfo);
      
      if (!groups[parsed.yearGroup]) {
        groups[parsed.yearGroup] = {};
      }
      if (!groups[parsed.yearGroup][parsed.subSection]) {
        groups[parsed.yearGroup][parsed.subSection] = [];
      }
      groups[parsed.yearGroup][parsed.subSection].push(b);
    });
    
    return groups;
  }, [allBlocks, block.id, getBlockPathInfo]);

  // Helper to get all combined links for an item
  const getNormalizedLinks = (item: WeeklyPlannerItem) => {
    const list: { id: string; type: 'widget' | 'external'; title: string; linkToBlockId?: string; externalUrl?: string; blockType?: string }[] = [];
    
    if (item.linkToBlockId) {
      const linkedBlock = allBlocks.find(b => b.id === item.linkToBlockId);
      list.push({
        id: `legacy-widget-${item.linkToBlockId}`,
        type: 'widget',
        title: linkedBlock ? linkedBlock.title || 'Interactive Widget' : 'Linked Widget',
        linkToBlockId: item.linkToBlockId,
        blockType: linkedBlock?.type
      });
    }
    
    if (item.externalUrl) {
      list.push({
        id: `legacy-external-${item.id}`,
        type: 'external',
        title: item.externalUrl,
        externalUrl: item.externalUrl
      });
    }
    
    if (item.links) {
      item.links.forEach(l => {
        // Prevent double rendering if it's the exact same linkToBlockId or externalUrl
        if (l.type === 'widget' && l.linkToBlockId === item.linkToBlockId) return;
        if (l.type === 'external' && l.externalUrl === item.externalUrl) return;
        
        // l's own type has no blockType field — this always started
        // undefined and was only ever set below, for a widget-type link
        // whose target block resolves; external links (or an unresolvable
        // widget link) keep it undefined, same as before.
        let blockType: string | undefined = undefined;
        let title = l.title;
        if (l.type === 'widget' && l.linkToBlockId) {
          const linkedBlock = allBlocks.find(b => b.id === l.linkToBlockId);
          if (linkedBlock) {
            blockType = linkedBlock.type;
            const resolvedTitle = (linkedBlock.type === 'lesson_planner' && linkedBlock.lessonPlannerData?.subjectTopic?.trim())
              ? linkedBlock.lessonPlannerData.subjectTopic.trim()
              : linkedBlock.title;
            if (resolvedTitle) {
              title = resolvedTitle;
            }
          }
        }
        list.push({
          ...l,
          title,
          blockType
        });
      });
    }

    return list;
  };

  const useTerms = !!block.weeklyPlannerData.useTerms && !!block.weeklyPlannerData.terms && block.weeklyPlannerData.terms.length > 0;
  const useTopics = !!block.weeklyPlannerData.useTopics && !!block.weeklyPlannerData.topics && block.weeklyPlannerData.topics.length > 0;

  const currentActiveTermId = activeTermId !== null ? activeTermId : (useTerms ? block.weeklyPlannerData.terms?.[0]?.id : null);
  const currentActiveTopicId = activeTopicId !== null ? activeTopicId : (useTopics ? 'all' : null);

  const displayedWeeks = useMemo(() => {
    let list = block.weeklyPlannerData!.weeks;
    if (useTerms && currentActiveTermId && currentActiveTermId !== 'all') {
      list = list.filter(w => w.termId === currentActiveTermId);
    }
    if (useTopics && currentActiveTopicId && currentActiveTopicId !== 'all') {
      if (currentActiveTopicId === 'unassigned') {
        list = list.filter(w => !w.topicId || !block.weeklyPlannerData!.topics?.some(t => t.id === w.topicId));
      } else {
        const topics = block.weeklyPlannerData!.topics || [];
        const isTopic1 = topics.length >= 1 && topics[0].id === currentActiveTopicId;
        const isTopic2 = topics.length >= 2 && topics[1].id === currentActiveTopicId;

        const getWeekNum = (w: WeeklyPlannerWeek, idx: number) => {
          if (typeof w.weekNumber === 'number' && w.weekNumber > 0) return w.weekNumber;
          if (w.title) {
            const match = w.title.match(/(?:Week|Wk|W)\s*(\d+)/i);
            if (match && match[1]) {
              const num = parseInt(match[1], 10);
              if (!isNaN(num) && num > 0) return num;
            }
          }
          return idx + 1;
        };

        const filtered = list.filter((w, idx) => {
          const weekNum = getWeekNum(w, idx);
          if (isTopic1 && weekNum >= 21) return false;
          if (isTopic2 && weekNum >= 21) return true;
          return w.topicId === currentActiveTopicId;
        });

        if (filtered.length === 0) {
          list = block.weeklyPlannerData!.weeks.filter((w, idx) => {
            const weekNum = getWeekNum(w, idx);
            if (isTopic1 && weekNum >= 21) return false;
            if (isTopic2 && weekNum >= 21) return true;
            return w.topicId === currentActiveTopicId;
          });
        } else {
          list = filtered;
        }
      }
    }
    return list;
  }, [useTerms, currentActiveTermId, useTopics, currentActiveTopicId, block.weeklyPlannerData.weeks, block.weeklyPlannerData.topics]);

  // Double check that activePlannerWeekId points to a real week in our currently displayed set
  const currentActiveWeekId = useMemo(() => {
    if (isTeacherMode && isEditingSettings && isAdmin) {
      if (activePlannerWeekId && block.weeklyPlannerData!.weeks.some(w => w.id === activePlannerWeekId)) {
        return activePlannerWeekId;
      }
      return block.weeklyPlannerData!.weeks[0]?.id || null;
    }
    if (activePlannerWeekId && displayedWeeks.some(w => w.id === activePlannerWeekId)) {
      return activePlannerWeekId;
    }
    return displayedWeeks[0]?.id || null;
  }, [activePlannerWeekId, displayedWeeks, isTeacherMode, isEditingSettings, isAdmin, block.weeklyPlannerData.weeks]);

  return {
    activePlannerWeekId, setActivePlannerWeekId,
    activeTermId, setActiveTermId,
    activeTopicId, setActiveTopicId,
    completedPlannerItems, setCompletedPlannerItems, saveCompletedItems,
    selectedLessonItem, setSelectedLessonItem,
    isPathView, setIsPathView,
    isYearView, setIsYearView,
    isReorderWeeksOpen, setIsReorderWeeksOpen,
    editTab, setEditTab,
    draggedWeekIndex, setDraggedWeekIndex,
    dragOverWeekIndex, setDragOverWeekIndex,
    linkingItemInfo, setLinkingItemInfo,
    selectedYgFolder, setSelectedYgFolder,
    selectedSectionFolder, setSelectedSectionFolder,
    isModalOpen, setIsModalOpen,
    selectedUrl, setSelectedUrl,
    selectedTitle, setSelectedTitle,
    position, setPosition,
    isTeacherExportModalOpen, setIsTeacherExportModalOpen,
    isEditTopicsOpen, setIsEditTopicsOpen,
    parsePathInfo, availableBlocksGrouped, getNormalizedLinks,
    useTerms, useTopics, currentActiveTermId, currentActiveTopicId,
    displayedWeeks, currentActiveWeekId,
  };
}

export type WeeklyPlannerState = ReturnType<typeof useWeeklyPlannerState>;
