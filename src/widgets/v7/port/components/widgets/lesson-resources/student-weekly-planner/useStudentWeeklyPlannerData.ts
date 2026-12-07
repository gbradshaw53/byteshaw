import { useMemo, useState, useEffect } from 'react';
import { CurriculumBlock, WeeklyPlannerWeek, WeeklyPlannerItem, WeeklyPlannerTerm, SectionConfig } from '../../../../types';
import { getPlannerTheme } from '../theme';
import { resolveWeeks, getWeekSowLinks } from '../weekly-planner-parts/weeklyPlannerSowLink';

export interface UseStudentWeeklyPlannerDataProps {
  block: CurriculumBlock;
  isPathView: boolean;
  setIsPathView: (val: boolean) => void;
  isYearView: boolean;
  setIsYearView: (val: boolean) => void;
  completedPlannerItems: string[];
  saveCompletedItems: (items: string[]) => void;
  onStudentScoreChange: (score: number) => void;
  allBlocks: CurriculumBlock[];
  isTeacherMode: boolean;
  activePlannerWeekId: string | null;
  setActivePlannerWeekId: (id: string) => void;
  activeTermId: string | null;
  setActiveTermId: (id: string) => void;
  activeTopicId?: string | null;
  setActiveTopicId?: (id: string) => void;
  handleWeekDoubleClick: (week: WeeklyPlannerWeek) => void;
  selectedLessonItem: { item: WeeklyPlannerItem; weekTitle: string } | null;
  setSelectedLessonItem: (val: { item: WeeklyPlannerItem; weekTitle: string } | null) => void;
  getNormalizedLinks: (item: WeeklyPlannerItem) => any[];
  onUpdateBlock?: (block: CurriculumBlock) => void;
  getBlockPathInfo?: (targetBlockId: string) => string;
  sections?: SectionConfig[];
  isEditTopicsOpen: boolean;
  setIsEditTopicsOpen: (val: boolean) => void;
}

export function useStudentWeeklyPlannerData({
  block: rawBlock,
  isPathView,
  setIsPathView,
  isYearView,
  setIsYearView,
  completedPlannerItems,
  saveCompletedItems,
  onStudentScoreChange,
  allBlocks,
  isTeacherMode,
  activePlannerWeekId,
  setActivePlannerWeekId,
  activeTermId,
  setActiveTermId,
  activeTopicId,
  setActiveTopicId,
  handleWeekDoubleClick,
  selectedLessonItem,
  setSelectedLessonItem,
  getNormalizedLinks,
  onUpdateBlock,
  getBlockPathInfo,
  sections,
  isEditTopicsOpen,
  setIsEditTopicsOpen,
}: UseStudentWeeklyPlannerDataProps) {
  // A week that's sowLink'd to a Scheme of Work lesson reads its real
  // title/objectives/items fresh from that lesson every render rather than
  // trusting whatever's stored on the week itself (which is only ever a
  // fallback cache — see WeeklyPlannerWeek's own doc comment) — this is
  // the one place that resolution happens for every student-facing
  // surface (Weekly View, My Journey, Year View, exports) at once, since
  // they all consume `block` off this hook's return rather than the raw
  // prop. Skips the object rebuild entirely when nothing in this planner
  // is actually linked.
  const block = useMemo(() => {
    const weeks = rawBlock.weeklyPlannerData?.weeks;
    if (!weeks || !weeks.some(w => getWeekSowLinks(w).length > 0)) return rawBlock;
    return {
      ...rawBlock,
      weeklyPlannerData: { ...rawBlock.weeklyPlannerData!, weeks: resolveWeeks(weeks, allBlocks) },
    };
  }, [rawBlock, allBlocks]);

  const t = useMemo(() => getPlannerTheme(block.weeklyPlannerData?.theme || 'fun'), [block.weeklyPlannerData?.theme]);

  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState('');
  const [selectedTitle, setSelectedTitle] = useState('');
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const useTerms = block.weeklyPlannerData?.useTerms;
  const useTopics = block.weeklyPlannerData?.useTopics && block.weeklyPlannerData.topics && block.weeklyPlannerData.topics.length > 0;
  const topics = block.weeklyPlannerData?.topics || [];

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

  // Helper to determine expected term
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

  // Auto-correct any week >= 21 incorrectly assigned to Topic 1 or missing topic/term
  useEffect(() => {
    if (block.weeklyPlannerData?.weeks && onUpdateBlock) {
      const weeks = block.weeklyPlannerData.weeks;
      const terms = block.weeklyPlannerData.terms || [];
      const hasTopics = useTopics && topics.length >= 2;
      const topic1Id = hasTopics ? topics[0].id : null;
      const topic2Id = hasTopics ? topics[1].id : null;

      let needsChange = false;
      const fixedWeeks = weeks.map((w, idx) => {
        const weekNum = getWeekNum(w, idx);
        let newTopicId = w.topicId;
        let newTermId = w.termId;

        if (hasTopics && (weekNum >= 21 || idx >= 20) && (w.topicId === topic1Id || !w.topicId)) {
          newTopicId = topic2Id!;
        }

        if (useTerms && terms.length >= 3) {
          const expectedTerm = getExpectedTermId(terms, weekNum);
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
            ...block.weeklyPlannerData,
            weeks: fixedWeeks,
          }
        });
      }
    }
  }, [useTopics, topics, useTerms, block.weeklyPlannerData?.terms, block.weeklyPlannerData?.weeks, onUpdateBlock]);

  const [localActiveTopicId, setLocalActiveTopicId] = useState<string | null>(() => {
    if (useTopics && topics.length > 0) {
      return 'all';
    }
    return null;
  });

  const currentActiveTermId = activeTermId;
  const currentActiveTopicId = activeTopicId !== undefined ? activeTopicId : localActiveTopicId;
  const currentActiveWeekId = activePlannerWeekId;

  const handleSelectTerm = (termId: string) => {
    setActiveTermId(termId);
    if (setActiveTopicId) {
      setActiveTopicId('all');
    } else {
      setLocalActiveTopicId('all');
    }
    if (block.weeklyPlannerData?.weeks) {
      const firstWeekInTerm = termId === 'all'
        ? block.weeklyPlannerData.weeks[0]
        : block.weeklyPlannerData.weeks.find(w => w.termId === termId);
      if (firstWeekInTerm) {
        setActivePlannerWeekId(firstWeekInTerm.id);
      }
    }
  };

  const handleSelectTopic = (topicId: string) => {
    if (setActiveTopicId) {
      setActiveTopicId(topicId);
    } else {
      setLocalActiveTopicId(topicId);
    }
    if (block.weeklyPlannerData?.weeks) {
      let matchingWeek: WeeklyPlannerWeek | undefined;
      if (topicId === 'all') {
        matchingWeek = (useTerms && currentActiveTermId && currentActiveTermId !== 'all')
          ? block.weeklyPlannerData.weeks.find(w => w.termId === currentActiveTermId) || block.weeklyPlannerData.weeks[0]
          : block.weeklyPlannerData.weeks[0];
      } else if (topicId === 'unassigned') {
        matchingWeek = block.weeklyPlannerData.weeks.find(w =>
          (!w.topicId || !topics.some(t => t.id === w.topicId)) &&
          (!useTerms || !currentActiveTermId || currentActiveTermId === 'all' || w.termId === currentActiveTermId)
        );
      } else {
        const isTopic1 = topics.length >= 1 && topics[0].id === topicId;
        const isTopic2 = topics.length >= 2 && topics[1].id === topicId;

        const topicWeeks = block.weeklyPlannerData.weeks.filter((w, idx) => {
          const weekNum = getWeekNum(w, idx);
          if (isTopic1 && weekNum >= 21) return false;
          if (isTopic2 && weekNum >= 21) return true;
          return w.topicId === topicId;
        });

        const weeksInCurrentTerm = topicWeeks.filter(w => !useTerms || !currentActiveTermId || currentActiveTermId === 'all' || w.termId === currentActiveTermId);

        if (weeksInCurrentTerm.length > 0) {
          matchingWeek = weeksInCurrentTerm[0];
        } else if (topicWeeks.length > 0) {
          matchingWeek = topicWeeks[0];
          if (matchingWeek.termId && useTerms) {
            setActiveTermId(matchingWeek.termId);
          } else {
            setActiveTermId('all');
          }
        }
      }
      if (matchingWeek) {
        setActivePlannerWeekId(matchingWeek.id);
      }
    }
  };

  const displayedWeeks = useMemo(() => {
    if (!block.weeklyPlannerData?.weeks) return [];
    let list = block.weeklyPlannerData.weeks;

    if (useTerms && currentActiveTermId && currentActiveTermId !== 'all') {
      list = list.filter(w => w.termId === currentActiveTermId);
    }

    if (useTopics && currentActiveTopicId && currentActiveTopicId !== 'all') {
      if (currentActiveTopicId === 'unassigned') {
        list = list.filter(w => !w.topicId || !topics.some(t => t.id === w.topicId));
      } else {
        const isTopic1 = topics.length >= 1 && topics[0].id === currentActiveTopicId;
        const isTopic2 = topics.length >= 2 && topics[1].id === currentActiveTopicId;

        const filtered = list.filter((w, idx) => {
          const weekNum = getWeekNum(w, idx);
          if (isTopic1 && weekNum >= 21) return false;
          if (isTopic2 && weekNum >= 21) return true;
          return w.topicId === currentActiveTopicId;
        });

        if (filtered.length === 0) {
          list = block.weeklyPlannerData.weeks.filter((w, idx) => {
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
  }, [block.weeklyPlannerData?.weeks, useTerms, currentActiveTermId, useTopics, currentActiveTopicId, topics]);

  return {
    block, isPathView, setIsPathView, isYearView, setIsYearView, completedPlannerItems, saveCompletedItems,
    onStudentScoreChange, allBlocks, isTeacherMode, activePlannerWeekId, setActivePlannerWeekId,
    activeTermId, setActiveTermId, activeTopicId, handleWeekDoubleClick,
    selectedLessonItem, setSelectedLessonItem, getNormalizedLinks,

    t, useTerms, useTopics, topics,

    isUrlModalOpen, setIsUrlModalOpen, selectedUrl, setSelectedUrl,
    selectedTitle, setSelectedTitle, position, setPosition,
    isExportModalOpen, setIsExportModalOpen,
    isEditTopicsOpen, setIsEditTopicsOpen,

    currentActiveTermId, currentActiveTopicId, currentActiveWeekId,
    handleSelectTerm, handleSelectTopic, displayedWeeks,
    onUpdateBlock, getBlockPathInfo, sections,
  };
}

export type StudentWeeklyPlannerData = ReturnType<typeof useStudentWeeklyPlannerData>;
