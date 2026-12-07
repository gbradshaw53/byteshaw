/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock } from '../../../../types';

export interface LinkedSowSummary {
  unitTitle?: string;
  summaryOfTopic?: string;
  lessonTitle?: string;
  objectives?: string;
  priorKnowledge?: string;
  coreVocabulary?: string;
  suggestedActivities?: string;
  differentiationAndSupport?: string;
  assessment?: string;
  unitThemeTags?: string[];
  unitThemeTagNotes?: Record<string, string>;
  lessonThemeTags?: string[];
  lessonThemeTagNotes?: Record<string, string>;
}

/**
 * Reverse-lookup: given this Lesson Plan's block id, find the Scheme of
 * Work unit/lesson that links to it. A SOW lesson's "New Lesson Plan" /
 * "Link Lesson Widget" actions only ever store a link *from* the SOW
 * lesson *to* this block (see useCreateLessonPlanFromSow.ts, ResourceLinkItem.tsx)
 * — there's no link stored the other way round on the Lesson Plan itself —
 * so finding "which SOW lesson is this plan for" means scanning every SOW
 * block's units/lessons for a link pointing back here.
 *
 * Used to ground the "AI Suggest" buttons on each Lesson Plan section in
 * the real Scheme of Work content this lesson is actually for, rather than
 * suggestions based only on whatever's already typed into the plan.
 */
export function findLinkedSowSummary(blockId: string, allBlocks: CurriculumBlock[] = []): LinkedSowSummary | null {
  if (!allBlocks || !Array.isArray(allBlocks)) return null;
  for (const b of allBlocks) {
    if (b.type !== 'scheme_of_work' || !b.schemeOfWorkData) continue;
    for (const unit of b.schemeOfWorkData.units || []) {
      for (const lesson of unit.lessons || []) {
        const allLinks = [...(lesson.links || []), ...(lesson.assessmentLinks || [])];
        const isLinkedHere = allLinks.some((l) => l.type === 'widget' && l.linkToBlockId === blockId);
        if (isLinkedHere) {
          return {
            unitTitle: unit.unitTitle,
            summaryOfTopic: unit.summaryOfTopic,
            lessonTitle: lesson.title,
            objectives: lesson.objectives,
            priorKnowledge: unit.priorKnowledge,
            coreVocabulary: unit.coreVocabulary,
            suggestedActivities: lesson.suggestedActivities,
            differentiationAndSupport: lesson.differentiationAndSupport,
            assessment: lesson.assessment,
            unitThemeTags: unit.themeTags,
            unitThemeTagNotes: unit.themeTagNotes,
            lessonThemeTags: lesson.themeTags,
            lessonThemeTagNotes: lesson.themeTagNotes,
          };
        }
      }
    }
  }
  return null;
}
