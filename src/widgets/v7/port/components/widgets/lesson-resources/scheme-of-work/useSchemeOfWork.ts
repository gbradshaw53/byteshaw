/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CurriculumBlock, SchemeOfWorkUnit, SchemeOfWorkLesson, SectionConfig } from '../../../../types';
import { copySowForOneNote } from './sowOneNoteExport';
import { exportSowPdf } from './sowPdfExport';
import { getNormalizedLinks } from './sowExportHelpers';
import { useSowLessonLinks } from './useSowLessonLinks';
import { useCreateLessonPlanFromSow } from './useCreateLessonPlanFromSow';
import { useSowAiSuggestions } from './useSowAiSuggestions';
import { getTopicScheduleOrder, sortByTopicScheduleOrder } from '../year-planner/yearPlannerUtils';

interface UseSchemeOfWorkParams {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allBlocks: CurriculumBlock[];
  curriculumActions?: { handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void };
  sections?: SectionConfig[];
}

// Opening a linked widget (a Lesson Plan in particular) from a Scheme of
// Work lesson navigates the whole app away to the standalone full-window
// view and back — which unmounts this SOW block instance entirely, and
// with it every piece of local React state. Without persisting which unit
// was active, "closing" the widget landed back on the right SOW block but
// reset to its first unit — reported as the SOW not being "where it was".
// sessionStorage survives that round trip (same tab) without needing to
// touch the saved block data itself.
const sowActiveUnitStorageKey = (blockId: string) => `sow-active-unit-${blockId}`;

export function useSchemeOfWork({ block, onUpdateBlock, allBlocks, curriculumActions, sections = [] }: UseSchemeOfWorkParams) {
  // A brief confirmation toast for actions that otherwise give no feedback
  // at all beyond a new unit silently appearing further down the page —
  // "Add Unit Header" gave no acknowledgement whatsoever that anything had
  // happened, easy to miss on a long scheme of work.
  const [sowToast, setSowToast] = useState<string | null>(null);
  const showSowToast = (message: string) => {
    setSowToast(message);
    setTimeout(() => setSowToast(null), 3000);
  };

  const [activeSowUnitId, setActiveSowUnitIdState] = useState<string | null>(() => {
    try {
      const stored = sessionStorage.getItem(sowActiveUnitStorageKey(block.id));
      if (stored && block.schemeOfWorkData?.units.some((u) => u.id === stored)) return stored;
    } catch {
      // sessionStorage unavailable (private browsing, etc.) — fall through to the default below.
    }
    if (block.schemeOfWorkData && block.schemeOfWorkData.units.length > 0) {
      return block.schemeOfWorkData.units[0].id;
    }
    return null;
  });

  const setActiveSowUnitId = (unitId: string | null) => {
    setActiveSowUnitIdState(unitId);
    try {
      if (unitId) sessionStorage.setItem(sowActiveUnitStorageKey(block.id), unitId);
      else sessionStorage.removeItem(sowActiveUnitStorageKey(block.id));
    } catch {
      // sessionStorage unavailable — the active unit just won't survive a remount, no worse than before.
    }
  };
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportInitialUnitId, setExportInitialUnitId] = useState<string>('all');
  const [expandedOverview, setExpandedOverview] = useState<Record<string, boolean>>({
    summary: true,
    prior: true,
    vocab: true
  });
  const [expandedLessonRows, setExpandedLessonRows] = useState<Record<string, boolean>>({});

  const toggleOverviewSection = (key: string) => {
    setExpandedOverview(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleLessonRow = (lessonId: string) => {
    setExpandedLessonRows(prev => ({ ...prev, [lessonId]: !prev[lessonId] }));
  };

  // --- Export handlers (delegate the heavy lifting to sowExport.ts) ---
  const handleCopyForOneNote = () => {
    copySowForOneNote(block, allBlocks, () => {
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 3000);
    });
  };

  const handleExportPdf = () => {
    exportSowPdf(block, allBlocks);
  };

  const openExportModal = (unitId: string = 'all') => {
    setExportInitialUnitId(unitId);
    setIsExportModalOpen(true);
  };

  // --- SOW Edits Self-Contained Handlers ---
  const handleAddSowUnit = () => {
    if (!block.schemeOfWorkData) return;
    const newUnit: SchemeOfWorkUnit = {
      id: `sow-u-${Date.now()}`,
      unitTitle: 'New Unit Header',
      duration: '4 Weeks',
      summaryOfTopic: 'Provide a brief summary of what students will explore in this unit.',
      priorKnowledge: '* Basic computing literacy\n* Simple logical thinking skills',
      coreVocabulary: '* **Algorithm**: Step-by-step instructions\n* **Syntax**: Language rules',
      lessons: [],
    };
    const units = [...block.schemeOfWorkData.units, newUnit];
    onUpdateBlock({
      ...block,
      schemeOfWorkData: {
        ...block.schemeOfWorkData,
        units,
      },
    });
    setActiveSowUnitId(newUnit.id);
    showSowToast('Unit added!');
  };

  const handleUpdateSowUnit = (unitId: string, updatedFields: Partial<SchemeOfWorkUnit>) => {
    if (!block.schemeOfWorkData) return;
    const units = block.schemeOfWorkData.units.map(u => {
      if (u.id === unitId) {
        return { ...u, ...updatedFields };
      }
      return u;
    });
    onUpdateBlock({
      ...block,
      schemeOfWorkData: {
        ...block.schemeOfWorkData,
        units,
      },
    });
  };

  const handleDeleteSowUnit = (unitId: string) => {
    if (!block.schemeOfWorkData) return;
    const units = block.schemeOfWorkData.units.filter(u => u.id !== unitId);
    onUpdateBlock({
      ...block,
      schemeOfWorkData: {
        ...block.schemeOfWorkData,
        units,
      },
    });
    if (activeSowUnitId === unitId && units.length > 0) {
      setActiveSowUnitId(units[0].id);
    }
  };

  const handleAddSowLesson = (unitId: string) => {
    if (!block.schemeOfWorkData) return;
    const newLesson: SchemeOfWorkLesson = {
      id: `sow-l-${Date.now()}`,
      lessonNumber: `${block.schemeOfWorkData.units.findIndex(u => u.id === unitId) + 1}.${(block.schemeOfWorkData.units.find(u => u.id === unitId)?.lessons.length || 0) + 1}`,
      title: 'New Lesson Objective',
      objectives: 'State precise technical outcomes.',
      suggestedActivities: '**1. Starter**: Retrieval task\n**2. Main**: Practical coding lab\n**3. Plenary**: Exit check',
      differentiationAndSupport: '**Support**: Scaffolding code templates\n**Extension**: Advanced challenge task',
      resources: 'Reference coursebooks, worksheets, or folders.',
      assessment: 'End of lesson exercise or ticket.',
    };
    const units = block.schemeOfWorkData.units.map(u => {
      if (u.id === unitId) {
        return { ...u, lessons: [...u.lessons, newLesson] };
      }
      return u;
    });
    onUpdateBlock({
      ...block,
      schemeOfWorkData: {
        ...block.schemeOfWorkData,
        units,
      },
    });
    showSowToast('Lesson added!');
  };

  const handleUpdateSowLesson = (unitId: string, lessonId: string, updatedFields: Partial<SchemeOfWorkLesson>) => {
    if (!block.schemeOfWorkData) return;
    const units = block.schemeOfWorkData.units.map(u => {
      if (u.id === unitId) {
        const lessons = u.lessons.map(l => {
          if (l.id === lessonId) {
            return { ...l, ...updatedFields };
          }
          return l;
        });
        return { ...u, lessons };
      }
      return u;
    });
    onUpdateBlock({
      ...block,
      schemeOfWorkData: {
        ...block.schemeOfWorkData,
        units,
      },
    });
  };

  const handleDeleteSowLesson = (unitId: string, lessonId: string) => {
    if (!block.schemeOfWorkData) return;
    const units = block.schemeOfWorkData.units.map(u => {
      if (u.id === unitId) {
        return { ...u, lessons: u.lessons.filter(l => l.id !== lessonId) };
      }
      return u;
    });
    onUpdateBlock({
      ...block,
      schemeOfWorkData: {
        ...block.schemeOfWorkData,
        units,
      },
    });
  };

  const handleMoveSowLesson = (unitId: string, lessonId: string, direction: 'up' | 'down') => {
    if (!block.schemeOfWorkData) return;
    const units = block.schemeOfWorkData.units.map(u => {
      if (u.id === unitId) {
        const lessons = [...u.lessons];
        const idx = lessons.findIndex(l => l.id === lessonId);
        if (idx === -1) return u;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= lessons.length) return u;
        const temp = lessons[idx];
        lessons[idx] = lessons[targetIdx];
        lessons[targetIdx] = temp;
        return { ...u, lessons };
      }
      return u;
    });
    onUpdateBlock({
      ...block,
      schemeOfWorkData: {
        ...block.schemeOfWorkData,
        units,
      },
    });
  };

  const links = useSowLessonLinks({ block, allBlocks, handleUpdateSowLesson });
  const createLessonPlan = useCreateLessonPlanFromSow({ block, curriculumActions, handleUpdateSowLesson });
  const ai = useSowAiSuggestions({ block, handleUpdateSowUnit, handleUpdateSowLesson });

  const currentActiveUnitId = activeSowUnitId || (block.schemeOfWorkData?.units[0]?.id || null);

  const getLessonLinks = (lesson: SchemeOfWorkLesson) => getNormalizedLinks(lesson, allBlocks);

  // Units ordered to match the weekly schedule (the sibling Year Planner
  // widget for this SOW's year group) rather than creation order — each
  // unit's topicName is matched against where that topic first appears
  // across the term/week grid. A unit whose topic was never scheduled
  // (or when there's simply no Year Planner widget on this page/school to
  // check against) keeps its original position, so nothing disappears or
  // gets shuffled for lack of a schedule to compare against.
  const sortedUnits = (() => {
    const units = block.schemeOfWorkData?.units || [];
    const yearGroupId = block.schemeOfWorkData?.yearGroupId;
    if (!yearGroupId) return units;
    const yearPlannerBlock = allBlocks.find((b) => b.type === 'year_planner');
    const terms = yearPlannerBlock?.yearPlannerData?.yearPlanners?.[yearGroupId]?.terms;
    if (!terms) return units;
    return sortByTopicScheduleOrder(units, (u) => u.topicName, getTopicScheduleOrder(terms));
  })();

  return {
    // state
    allBlocks,
    activeSowUnitId,
    currentActiveUnitId,
    sortedUnits,
    copiedNotification,
    isExportModalOpen,
    exportInitialUnitId,
    expandedOverview,
    expandedLessonRows,

    // brief action-confirmation toast (e.g. "Unit added!")
    sowToast,

    // setters used directly by view/editor for simple UI state
    setActiveSowUnitId,
    setIsExportModalOpen,

    // derived helpers
    getLessonLinks,
    toggleOverviewSection,
    toggleLessonRow,

    // export
    handleCopyForOneNote,
    handleExportPdf,
    openExportModal,

    // unit/lesson CRUD
    handleAddSowUnit,
    handleUpdateSowUnit,
    handleDeleteSowUnit,
    handleAddSowLesson,
    handleUpdateSowLesson,
    handleDeleteSowLesson,
    handleMoveSowLesson,

    // links (picker, add, remove, reorder)
    ...links,

    // create-lesson-plan-from-lesson
    sections,
    ...createLessonPlan,

    // AI
    ...ai,
  };
}

export type UseSchemeOfWorkReturn = ReturnType<typeof useSchemeOfWork>;
