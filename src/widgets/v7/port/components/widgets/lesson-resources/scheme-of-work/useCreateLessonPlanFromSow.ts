/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CurriculumBlock, SchemeOfWorkLesson } from '../../../../types';
import { LinkingLessonInfo, NormalizedLink } from './types';
import { buildLessonPlanFromSow } from './sowToLessonPlan';

interface UseCreateLessonPlanFromSowParams {
  block: CurriculumBlock;
  curriculumActions?: { handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void };
  handleUpdateSowLesson: (unitId: string, lessonId: string, updatedFields: Partial<SchemeOfWorkLesson>) => void;
}

// Drives the "New Lesson Plan" flow from a Scheme of Work lesson: prompts for
// a target category/section, creates the widget there pre-filled from the
// lesson's fields, then links it back into that lesson's resources.
export function useCreateLessonPlanFromSow({ block, curriculumActions, handleUpdateSowLesson }: UseCreateLessonPlanFromSowParams) {
  const [creatingLessonPlanInfo, setCreatingLessonPlanInfo] = useState<LinkingLessonInfo | null>(null);

  const openCreateLessonPlan = (unitId: string, lessonId: string, title: string) => {
    setCreatingLessonPlanInfo({ unitId, lessonId, title });
  };

  const handleCreateLessonPlan = (targetYearGroup: string, subSection: string | undefined) => {
    if (!creatingLessonPlanInfo || !block.schemeOfWorkData || !curriculumActions?.handleInsertBlockIntoPage) {
      setCreatingLessonPlanInfo(null);
      return;
    }
    const unit = block.schemeOfWorkData.units?.find(u => u.id === creatingLessonPlanInfo.unitId);
    const lesson = unit?.lessons?.find(l => l.id === creatingLessonPlanInfo.lessonId);
    if (!unit || !lesson) {
      setCreatingLessonPlanInfo(null);
      return;
    }

    const newBlockId = `lesson_planner-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const newBlock: CurriculumBlock = {
      id: newBlockId,
      type: 'lesson_planner',
      title: lesson.title || 'Structured Lesson Plan',
      content: `Lesson plan imported from Scheme of Work — ${unit.unitTitle}.`,
      subSection,
      displayMode: 'card',
      lessonPlannerData: buildLessonPlanFromSow(unit, lesson),
    };

    curriculumActions.handleInsertBlockIntoPage(newBlock, targetYearGroup);

    const newLink: NormalizedLink = {
      id: `link-${Date.now()}`,
      type: 'widget',
      title: newBlock.title,
      linkToBlockId: newBlockId,
    };
    const currentLinks = lesson.links || [];
    handleUpdateSowLesson(creatingLessonPlanInfo.unitId, creatingLessonPlanInfo.lessonId, {
      links: [...currentLinks, newLink],
    });

    setCreatingLessonPlanInfo(null);

    // Navigate to the newly created block so the user can see it immediately.
    // The block may not be in the DOM yet, so retry a few times with increasing delay.
    const scrollToBlock = (attempt = 0) => {
      const el = document.getElementById(`block-lesson_planner-${newBlockId}`) ||
                 document.getElementById(`block-${newBlockId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.outline = '2px solid #a855f7';
        el.style.transition = 'outline 0.3s';
        setTimeout(() => { el.style.outline = ''; }, 2000);
      } else if (attempt < 8) {
        setTimeout(() => scrollToBlock(attempt + 1), 200 + attempt * 100);
      }
    };
    setTimeout(() => scrollToBlock(), 300);
  };

  return {
    creatingLessonPlanInfo,
    setCreatingLessonPlanInfo,
    openCreateLessonPlan,
    handleCreateLessonPlan,
  };
}
