/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AiModalState {
  targetType: 'unit' | 'lesson';
  unitId: string;
  lessonId?: string;
  title: string;
  summaryOfTopic?: string;
  priorKnowledge?: string;
  coreVocabulary?: string;
  suggestedResources?: string;
  suggestedActivities?: string;
  differentiationSupport?: string;
}

export interface NormalizedLink {
  id: string;
  type: 'widget' | 'external';
  title: string;
  linkToBlockId?: string;
  externalUrl?: string;
}

export interface LinkingLessonInfo {
  unitId: string;
  lessonId: string;
  title: string;
  position?: { x: number; y: number };
  /** Which link bucket this picker is adding to — general resources, or assessment-specific links. Defaults to 'links' when omitted by older call sites. */
  field?: 'links' | 'assessmentLinks';
}
